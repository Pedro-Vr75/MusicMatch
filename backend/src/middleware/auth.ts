import type { NextFunction, Request, RequestHandler, Response } from 'express'
import { unauthorized } from '../lib/errors.js'
import { getSessionUser, SESSION_COOKIE } from '../services/auth.js'

/** Lee la cookie de sesión (si hay) y deja el usuario en req.user. */
export const loadSession: RequestHandler = async (req, _res, next) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE]
  if (typeof token === 'string' && token.length > 0) {
    const found = await getSessionUser(token)
    if (found) {
      req.user = found.user
      req.sessionToken = token
      req.sessionId = found.sessionId
    }
  }
  next()
}

/** Corta la petición con 401 si no hay sesión. */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(unauthorized())
  next()
}

/** Para usar dentro de una ruta protegida: devuelve el usuario con su tipo correcto. */
export function currentUser(req: Request) {
  if (!req.user) throw unauthorized()
  return req.user
}
