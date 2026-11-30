import type { RequestHandler } from 'express'
import { config } from '../config.js'
import { forbidden } from '../lib/errors.js'

/**
 * ¿Viene la petición de nuestro propio frontend? Vale si el Origin es la misma
 * dirección que el servidor (producción) o uno de FRONTEND_ORIGIN (desarrollo).
 */
export function isAllowedOrigin(origin: string, host: string | undefined) {
  if (config.allowedOrigins.includes(origin)) return true
  try {
    return host !== undefined && new URL(origin).host === host
  } catch {
    return false
  }
}

/**
 * Protección CSRF sencilla: si una petición que cambia datos trae cabecera Origin,
 * tiene que venir de nuestro frontend. Los navegadores siempre envían Origin en
 * peticiones POST/PUT/PATCH/DELETE de otro sitio, así que otra web no puede usar
 * la cookie del usuario para actuar en su nombre.
 */
export const checkOrigin: RequestHandler = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  if (origin && !isAllowedOrigin(origin, req.get('host'))) {
    return next(forbidden('Origen no permitido'))
  }
  next()
}
