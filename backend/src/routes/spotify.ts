import { Router, type Response } from 'express'
import { z } from 'zod'
import { config } from '../config.js'
import { AppError, notFound } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { currentUser, requireAuth } from '../middleware/auth.js'
import { createAuthRequest, exchangeCode, fetchTopItems, TIME_RANGES, type ImportItem } from '../services/spotify.js'

export const spotifyRouter = Router()

const STATE_COOKIE = 'mm_spotify_auth'
const IMPORT_TTL_MS = 30 * 60 * 1000
const IMPORT_PAGE = '/gustos/importar'

const stateCookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  // "lax" deja que la cookie viaje cuando Spotify redirige de vuelta (navegación GET).
  sameSite: 'lax' as const,
  path: '/api/spotify',
  maxAge: 10 * 60 * 1000,
})

// ¿Está activada la integración? El frontend lo usa para mostrar o no el botón.
spotifyRouter.get('/status', (_req, res) => {
  res.json({ enabled: config.SPOTIFY_ENABLED })
})

// A partir de aquí, si Spotify está apagado, las rutas no existen.
spotifyRouter.use((_req, _res, next) => {
  if (!config.SPOTIFY_ENABLED) return next(notFound('La integración con Spotify está desactivada'))
  next()
})

// 1) El navegador llega aquí al pulsar "Importar desde Spotify" y lo mandamos a Spotify.
spotifyRouter.get('/auth', requireAuth, (req, res) => {
  const { range } = z.object({ range: z.enum(TIME_RANGES).default('medium_term') }).parse(req.query)
  const { url, cookie } = createAuthRequest(range)
  res.cookie(STATE_COOKIE, JSON.stringify(cookie), stateCookieOptions())
  res.redirect(url)
})

// 2) Spotify devuelve al usuario aquí con ?code=…&state=… (o ?error=access_denied).
spotifyRouter.get('/callback', async (req, res) => {
  const back = (error?: string) => {
    res.clearCookie(STATE_COOKIE, { ...stateCookieOptions(), maxAge: undefined })
    res.redirect(error ? `${IMPORT_PAGE}?error=${encodeURIComponent(error)}` : IMPORT_PAGE)
  }

  if (!req.user) return back('SESSION')
  const query = z
    .object({ code: z.string().optional(), state: z.string().optional(), error: z.string().optional() })
    .parse(req.query)
  if (query.error) return back(query.error === 'access_denied' ? 'CANCELLED' : 'SPOTIFY_ERROR')

  const saved = parseStateCookie(req.cookies?.[STATE_COOKIE])
  if (!saved || !query.state || !query.code || saved.state !== query.state) return back('STATE')

  try {
    const token = await exchangeCode(query.code, saved.codeVerifier)
    const items = await fetchTopItems(token, saved.timeRange)
    // El token no se guarda: ya no lo necesitamos.
    const data = { timeRange: saved.timeRange, items, expiresAt: new Date(Date.now() + IMPORT_TTL_MS) }
    await prisma.spotifyImport.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, ...data },
      update: { ...data, createdAt: new Date() },
    })
    back()
  } catch (err) {
    back(err instanceof AppError ? err.code : 'SPOTIFY_ERROR')
  }
})

// 3) El frontend pide el borrador para que el usuario lo revise.
spotifyRouter.get('/import', requireAuth, async (req, res) => {
  const draft = await prisma.spotifyImport.findUnique({ where: { userId: currentUser(req).id } })
  if (!draft || draft.expiresAt < new Date()) throw notFound('No hay ninguna importación pendiente')
  res.json({ timeRange: draft.timeRange, items: draft.items as ImportItem[], createdAt: draft.createdAt })
})

// 4) Al confirmar o cancelar, se borra el borrador.
spotifyRouter.delete('/import', requireAuth, async (req, res: Response) => {
  await prisma.spotifyImport.deleteMany({ where: { userId: currentUser(req).id } })
  res.status(204).end()
})

const stateCookieSchema = z.object({
  state: z.string(),
  codeVerifier: z.string(),
  timeRange: z.enum(TIME_RANGES),
})

function parseStateCookie(raw: unknown) {
  if (typeof raw !== 'string') return null
  try {
    return stateCookieSchema.parse(JSON.parse(raw))
  } catch {
    return null
  }
}
