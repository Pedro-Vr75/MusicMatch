import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { notFound } from './lib/errors.js'
import { loadSession } from './middleware/auth.js'
import { errorHandler } from './middleware/errors.js'
import { checkOrigin } from './middleware/origin.js'
import { authRouter } from './routes/auth.js'
import { healthRouter } from './routes/health.js'
import { preferencesRouter } from './routes/preferences.js'
import { roomsRouter } from './routes/rooms.js'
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

  // Cualquier ruta /api que no exista devuelve 404 en JSON.
  app.use('/api', (_req, _res, next) => next(notFound('Ruta no encontrada')))

  app.use(errorHandler)
  return app
}
