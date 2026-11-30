/**
 * Integración opcional con Spotify (Web API oficial).
 *
 * Qué hace: con el permiso del usuario (scope "user-top-read") lee sus artistas y
 * canciones más escuchados y los deja como BORRADOR. El usuario los revisa, quita o
 * añade lo que quiera y confirma. El Match usa solo la lista confirmada.
 *
 * Qué NO hace: no guarda tokens de Spotify (se usan una vez y se descartan),
 * no reproduce audio y no crea ni controla Jams.
 *
 * Desde febrero de 2026, una app en modo desarrollo necesita que el dueño tenga
 * Premium y admite como máximo 5 usuarios añadidos en "User Management".
 */
import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { config } from '../config.js'
import { AppError } from '../lib/errors.js'

export const SPOTIFY_SCOPES = ['user-top-read']
export const TIME_RANGES = ['short_term', 'medium_term', 'long_term'] as const
export type TimeRange = (typeof TIME_RANGES)[number]
export const IMPORT_LIMIT = 20

const AUTHORIZE_URL = 'https://accounts.spotify.com/authorize'
const TOKEN_URL = 'https://accounts.spotify.com/api/token'
const API_URL = 'https://api.spotify.com/v1'

export type ImportItem =
  | { type: 'ARTIST'; name: string; externalUrl: string | null }
  | { type: 'TRACK'; name: string; artistName: string; externalUrl: string | null }

// Permite cambiar fetch en las pruebas para simular a Spotify.
let fetchImpl: typeof fetch = (...args) => fetch(...args)
export function setSpotifyFetch(f: typeof fetch) {
  fetchImpl = f
}

/** Datos para proteger el inicio de sesión: "state" contra CSRF y PKCE. */
export function createAuthRequest(timeRange: TimeRange) {
  const state = randomBytes(16).toString('base64url')
  const codeVerifier = randomBytes(48).toString('base64url')
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url')

  const url = new URL(AUTHORIZE_URL)
  url.search = new URLSearchParams({
    client_id: config.SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: config.SPOTIFY_REDIRECT_URI,
    scope: SPOTIFY_SCOPES.join(' '),
    state,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    show_dialog: 'false',
  }).toString()

  return { url: url.toString(), cookie: { state, codeVerifier, timeRange } }
}

const tokenSchema = z.object({ access_token: z.string(), token_type: z.string() })

/**
 * Cambia el "code" que devuelve Spotify por un access token.
 * Usamos el flujo "Authorization Code con PKCE": no hace falta Client Secret,
 * así que no hay ningún secreto de Spotify que guardar.
 */
export async function exchangeCode(code: string, codeVerifier: string) {
  const res = await spotifyFetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: config.SPOTIFY_REDIRECT_URI,
      client_id: config.SPOTIFY_CLIENT_ID,
      code_verifier: codeVerifier,
    }),
  })
  return tokenSchema.parse(await res.json()).access_token
}

const artistSchema = z.object({
  name: z.string(),
  external_urls: z.object({ spotify: z.string().optional() }).partial().optional(),
})
const trackSchema = z.object({
  name: z.string(),
  artists: z.array(z.object({ name: z.string() })).min(1),
  external_urls: z.object({ spotify: z.string().optional() }).partial().optional(),
})
const page = <T extends z.ZodTypeAny>(item: T) => z.object({ items: z.array(item) })

/** Lee los artistas y canciones más escuchados del usuario. */
export async function fetchTopItems(accessToken: string, timeRange: TimeRange): Promise<ImportItem[]> {
  const headers = { Authorization: `Bearer ${accessToken}` }
  const query = `?limit=${IMPORT_LIMIT}&time_range=${timeRange}`

  const [artistsRes, tracksRes] = await Promise.all([
    spotifyFetch(`${API_URL}/me/top/artists${query}`, { headers }),
    spotifyFetch(`${API_URL}/me/top/tracks${query}`, { headers }),
  ])
  const artists = page(artistSchema).parse(await artistsRes.json()).items
  const tracks = page(trackSchema).parse(await tracksRes.json()).items

  return [
    ...artists.map((a) => ({
      type: 'ARTIST' as const,
      name: a.name.slice(0, 120),
      externalUrl: a.external_urls?.spotify ?? null,
    })),
    ...tracks.map((t) => ({
      type: 'TRACK' as const,
      name: t.name.slice(0, 200),
      artistName: t.artists[0].name.slice(0, 120),
      externalUrl: t.external_urls?.spotify ?? null,
    })),
  ]
}

/** fetch con tiempo límite y errores de Spotify traducidos a mensajes claros. */
async function spotifyFetch(url: string, init: RequestInit) {
  let res: Response
  try {
    res = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(10_000) })
  } catch {
    throw new AppError(502, 'SPOTIFY_UNAVAILABLE', 'No se pudo contactar con Spotify')
  }
  if (res.ok) return res

  if (res.status === 401 || res.status === 400) {
    throw new AppError(502, 'SPOTIFY_AUTH', 'Spotify rechazó la autorización. Inténtalo de nuevo.')
  }
  if (res.status === 403) {
    // En modo desarrollo, Spotify responde 403 si la cuenta no está en "User Management".
    throw new AppError(
      403,
      'SPOTIFY_FORBIDDEN',
      'Spotify no permite esta cuenta en la app. El dueño de la app debe añadirla en User Management.',
    )
  }
  if (res.status === 429) {
    const wait = res.headers.get('retry-after')
    throw new AppError(429, 'SPOTIFY_RATE_LIMIT', `Spotify pide esperar${wait ? ` ${wait} s` : ''} antes de reintentar.`)
  }
  throw new AppError(502, 'SPOTIFY_ERROR', `Spotify respondió con un error (${res.status})`)
}
