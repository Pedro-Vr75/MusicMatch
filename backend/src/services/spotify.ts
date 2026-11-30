/**
 * Entrar con Spotify (Web API oficial, flujo Authorization Code con PKCE).
 *
 * Al iniciar sesión leemos, con permiso del usuario:
 *   - sus artistas y canciones más escuchados   (scope user-top-read)
 *   - sus canciones guardadas con "Me gusta"     (scope user-library-read)
 *   - lo último que ha escuchado                 (scope user-read-recently-played)
 * y lo guardamos como su lista de gustos (editable). El Match de las salas usa esa lista.
 *
 * No guardamos tokens de Spotify: se usan durante el inicio de sesión y se descartan.
 * Para actualizar los datos, el usuario vuelve a pulsar "Entrar/Actualizar con Spotify".
 *
 * Desde febrero de 2026, una app en modo desarrollo necesita que el dueño tenga
 * Premium y admite como máximo 5 usuarios añadidos en "User Management".
 */
import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { config } from '../config.js'
import { AppError } from '../lib/errors.js'

export const SPOTIFY_SCOPES = ['user-top-read', 'user-library-read', 'user-read-recently-played']

const AUTHORIZE_URL = 'https://accounts.spotify.com/authorize'
const TOKEN_URL = 'https://accounts.spotify.com/api/token'
const API_URL = 'https://api.spotify.com/v1'

/** Cuántas canciones guardadas leemos como máximo (páginas de 50). */
export const LIKED_TRACKS_LIMIT = 200

export type SpotifyItem =
  | { type: 'ARTIST'; name: string; externalUrl: string | null }
  | { type: 'TRACK'; name: string; artistName: string; externalUrl: string | null }

export type SpotifyProfile = { id: string; displayName: string | null }

// Permite cambiar fetch en las pruebas para simular a Spotify.
let fetchImpl: typeof fetch = (...args) => fetch(...args)
export function setSpotifyFetch(f: typeof fetch) {
  fetchImpl = f
}

/** Datos para proteger el inicio de sesión: "state" contra CSRF y PKCE. */
export function createAuthRequest(returnTo: string) {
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
  }).toString()

  return { url: url.toString(), cookie: { state, codeVerifier, returnTo } }
}

const tokenSchema = z.object({ access_token: z.string(), token_type: z.string() })

/**
 * Cambia el "code" que devuelve Spotify por un access token.
 * Con PKCE no hace falta Client Secret, así que no hay ningún secreto de Spotify que guardar.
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

// ---------- Esquemas de lo que devuelve Spotify (solo los campos que usamos) ----------

const urls = z.object({ spotify: z.string().optional() }).partial().optional()
const artistSchema = z.object({ name: z.string(), external_urls: urls })
const trackSchema = z.object({
  name: z.string(),
  artists: z.array(z.object({ name: z.string(), external_urls: urls })).min(1),
  external_urls: urls,
})
const profileSchema = z.object({ id: z.string(), display_name: z.string().nullable().optional() })
const topArtistsSchema = z.object({ items: z.array(artistSchema) })
const topTracksSchema = z.object({ items: z.array(trackSchema) })
const savedTracksSchema = z.object({
  items: z.array(z.object({ track: trackSchema.nullable() })),
  next: z.string().nullable().optional(),
})
const recentSchema = z.object({ items: z.array(z.object({ track: trackSchema.nullable() })) })

/** Lee el perfil y los gustos del usuario en Spotify. */
export async function fetchSpotifyData(accessToken: string) {
  const get = async <T>(path: string, schema: z.ZodType<T>) => {
    const res = await spotifyFetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${accessToken}` } })
    return schema.parse(await res.json())
  }

  const [profile, topArtistsMid, topArtistsLong, topTracks, recent] = await Promise.all([
    get('/me', profileSchema),
    get('/me/top/artists?limit=50&time_range=medium_term', topArtistsSchema),
    get('/me/top/artists?limit=50&time_range=long_term', topArtistsSchema),
    get('/me/top/tracks?limit=50&time_range=medium_term', topTracksSchema),
    get('/me/player/recently-played?limit=50', recentSchema),
  ])

  // Canciones con "Me gusta", de 50 en 50.
  const liked: z.infer<typeof trackSchema>[] = []
  for (let offset = 0; offset < LIKED_TRACKS_LIMIT; offset += 50) {
    const page = await get(`/me/tracks?limit=50&offset=${offset}`, savedTracksSchema)
    page.items.forEach((i) => i.track && liked.push(i.track))
    if (!page.next || page.items.length < 50) break
  }

  const tracks = [...topTracks.items, ...liked, ...recent.items.flatMap((i) => (i.track ? [i.track] : []))]

  // Artistas: primero los más escuchados y después los de tus canciones (favoritas, top y recientes).
  const artists = [
    ...topArtistsMid.items,
    ...topArtistsLong.items,
    ...tracks.map((t) => t.artists[0]),
  ]

  const items: SpotifyItem[] = [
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

  return {
    profile: { id: profile.id, displayName: profile.display_name ?? null } satisfies SpotifyProfile,
    items,
    counts: { topArtists: topArtistsMid.items.length, topTracks: topTracks.items.length, liked: liked.length, recent: recent.items.length },
  }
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
