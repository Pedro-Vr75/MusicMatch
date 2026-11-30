import type { RequestHandler } from 'express'
import { config } from '../config.js'
import { forbidden } from '../lib/errors.js'

/**
 * Protección CSRF sencilla: si una petición que cambia datos trae cabecera Origin,
 * tiene que venir de nuestro frontend. Los navegadores siempre envían Origin en
 * peticiones POST/PUT/PATCH/DELETE de otro sitio, así que otra web no puede usar
 * la cookie del usuario para actuar en su nombre.
 */
export const checkOrigin: RequestHandler = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  if (origin && !config.allowedOrigins.includes(origin)) {
    return next(forbidden('Origen no permitido'))
  }
  next()
}
