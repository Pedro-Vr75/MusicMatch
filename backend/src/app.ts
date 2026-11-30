import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { config } from './config.js'
import { notFound } from './lib/errors.js'
import { loadSession } from './middleware/auth.js'
import { errorHandler } from './middleware/errors.js'
import { checkOrigin } from './middleware/origin.js'
import { authRouter } from './routes/auth.js'
import { healthRouter } from './routes/health.js'
import { preferencesRouter } from './routes/preferences.js'
import { roomsRouter } from './routes/rooms.js'
import { spotifyRouter } from './routes/spotify.js'
import { usersRouter } from './routes/users.js'

// Crea la aplicación Express sin ponerla a escuchar.
// Separarlo de server.ts permite probarla con Supertest sin abrir un puerto.
export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1) // detrás del proxy de Vite o del hosting, para leer bien la IP
  app.use(helmet())
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  app.use('/api', checkOrigin, loadSession)

  app.use('/api/health', healthRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/users', usersRouter)
  app.use('/api/preferences', preferencesRouter)
  app.use('/api/rooms', roomsRouter)
  app.use('/api/spotify', spotifyRouter)

  // Cualquier ruta /api que no exista devuelve 404 en JSON.
  app.use('/api', (_req, _res, next) => next(notFound('Ruta no encontrada')))

  // En producción el mismo servidor entrega el frontend ya compilado (frontend/dist).
  // Así frontend y API comparten dirección y la cookie de sesión funciona sin CORS.
  const staticDir = resolve(import.meta.dirname, '../../frontend/dist')
  if (config.isProduction && existsSync(staticDir)) {
    app.use(express.static(staticDir))
    // Cualquier otra ruta (p. ej. /salas/123) la resuelve React Router.
    app.get(/^(?!\/api|\/socket\.io).*/, (_req, res) => res.sendFile(join(staticDir, 'index.html')))
  }

  app.use(errorHandler)
  return app
}
