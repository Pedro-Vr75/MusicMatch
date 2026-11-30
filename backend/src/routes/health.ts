import { Router } from 'express'

export const healthRouter = Router()

// GET /api/health -> sirve para comprobar que el backend está vivo.
healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok', app: 'MusicMatch API' })
})
