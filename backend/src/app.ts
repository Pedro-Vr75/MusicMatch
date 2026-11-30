import express, { type ErrorRequestHandler } from 'express'
import { healthRouter } from './routes/health.js'

// Crea la aplicación Express sin ponerla a escuchar.
// Separarlo de server.ts permite probarla con Supertest sin abrir un puerto.
export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRouter)

  // Cualquier ruta /api que no exista devuelve 404 en JSON.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' })
  })

  // Manejador de errores: nunca enviamos detalles internos al cliente.
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
  app.use(errorHandler)

  return app
}
