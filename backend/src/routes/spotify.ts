import { randomInt } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { config } from '../config.js'
import { AppError, notFound } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '../services/auth.js'
import { syncSpotifyPreferences } from '../services/preferences.js'
import { createAuthRequest, exchangeCode, fetchSpotifyData, type SpotifyProfile } from '../services/spotify.js'

export const spotifyRouter = Router()

const STATE_COOKIE = 'mm_spotify_auth'
// Solo se puede volver a páginas de la propia app.
const RETURN_PAGES = ['/salas', '/gustos'] as const

const stateCookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  // "lax" deja que la cookie viaje cuando Spotify redirige de vuelta (navegación GET).
  sameSite: 'lax' as const,
  path: '/api/spotify',
  maxAge: 10 * 60 * 1000,
})

// ¿Está activada la integración? El frontend lo usa para mostrar el botón "Entrar con Spotify".
spotifyRouter.get('/status', (_req, res) => {
  res.json({ enabled: config.SPOTIFY_ENABLED })
})

// Si Spotify está apagado, el resto de rutas no existe.
spotifyRouter.use((_req, _res, next) => {
  if (!config.SPOTIFY_ENABLED) return next(notFound('La integración con Spotify está desactivada'))
  next()
})

// 1) "Entrar con Spotify" (o "Actualizar desde Spotify"): mandamos al usuario a Spotify.
spotifyRouter.get('/login', (req, res) => {
  const { returnTo } = z.object({ returnTo: z.enum(RETURN_PAGES).default('/salas') }).parse(req.query)
  const { url, cookie } = createAuthRequest(returnTo)
  res.cookie(STATE_COOKIE, JSON.stringify(cookie), stateCookieOptions())
  res.redirect(url)
})

// 2) Spotify devuelve al usuario aquí con ?code=…&state=… (o ?error=access_denied).
spotifyRouter.get('/callback', async (req, res) => {
  const saved = parseStateCookie(req.cookies?.[STATE_COOKIE])
  res.clearCookie(STATE_COOKIE, { ...stateCookieOptions(), maxAge: undefined })

  // Si ya había sesión volvemos a la página de origen; si no, al login.
  const fail = (code: string) =>
    res.redirect(req.user && saved ? `${saved.returnTo}?spotifyError=${code}` : `/login?spotifyError=${code}`)

  const query = z
    .object({ code: z.string().optional(), state: z.string().optional(), error: z.string().optional() })
    .parse(req.query)
  if (query.error) return fail(query.error === 'access_denied' ? 'CANCELLED' : 'SPOTIFY_ERROR')
  if (!saved || !query.state || !query.code || saved.state !== query.state) return fail('STATE')

  try {
    const token = await exchangeCode(query.code, saved.codeVerifier)
    const data = await fetchSpotifyData(token) // el token no se guarda
    const { userId, created } = await findOrCreateUser(data.profile, req.user?.id)
    const synced = await syncSpotifyPreferences(userId, data.items)

    if (!req.user || req.user.id !== userId) {
      const { token: sessionToken, expiresAt } = await createSession(userId)
      res.cookie(SESSION_COOKIE, sessionToken, sessionCookieOptions(expiresAt))
    }
    const params = new URLSearchParams({
      spotify: created ? 'welcome' : 'synced',
      artists: String(synced.artists),
      tracks: String(synced.tracks),
    })
    res.redirect(`${saved.returnTo}?${params}`)
  } catch (err) {
    fail(err instanceof AppError ? err.code : 'SPOTIFY_ERROR')
  }
})

/**
 * - Con sesión iniciada: vincula Spotify a la cuenta actual.
 * - Sin sesión: entra en la cuenta vinculada a ese Spotify, o crea una nueva.
 */
async function findOrCreateUser(profile: SpotifyProfile, currentUserId?: string) {
  const linked = await prisma.user.findUnique({ where: { spotifyId: profile.id } })

  if (currentUserId) {
    if (linked && linked.id !== currentUserId) {
      throw new AppError(409, 'SPOTIFY_ALREADY_LINKED', 'Ese Spotify ya está vinculado a otra cuenta')
    }
    await prisma.user.update({ where: { id: currentUserId }, data: { spotifyId: profile.id } })
    return { userId: currentUserId, created: false }
  }

  if (linked) return { userId: linked.id, created: false }

  const user = await prisma.user.create({
    data: { spotifyId: profile.id, username: await uniqueUsername(profile.displayName ?? profile.id) },
  })
  return { userId: user.id, created: true }
}

/** Convierte el nombre de Spotify en un nombre de usuario válido y libre: "Pedro Vargas" -> "pedro_vargas". */
async function uniqueUsername(source: string) {
  let base = source
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24)
  if (base.length < 3) base = `fan_${base}`.slice(0, 24)

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = attempt === 0 ? base : `${base}_${randomInt(100, 10000)}`
    const taken = await prisma.user.findUnique({ where: { username: candidate }, select: { id: true } })
    if (!taken) return candidate
  }
  throw new AppError(500, 'INTERNAL', 'No se pudo crear un nombre de usuario')
}

const stateCookieSchema = z.object({
  state: z.string(),
  codeVerifier: z.string(),
  returnTo: z.enum(RETURN_PAGES),
})

function parseStateCookie(raw: unknown) {
  if (typeof raw !== 'string') return null
  try {
    return stateCookieSchema.parse(JSON.parse(raw))
  } catch {
    return null
  }
}
