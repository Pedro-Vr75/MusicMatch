import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { config } from '../config.js'
import { AppError, conflict } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import {
  createSession,
  deleteSession,
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
  toPublicUser,
  verifyPassword,
} from '../services/auth.js'
import { loginSchema, registerSchema } from '../validators/auth.js'
import { disconnectSession } from '../realtime/emitter.js'

export const authRouter = Router()

// Máximo 20 intentos cada 15 minutos por IP para frenar ataques de fuerza bruta.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => config.isTest,
  handler: (_req, res) =>
    res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiados intentos. Prueba en unos minutos.' } }),
})

authRouter.post('/register', authLimiter, async (req, res) => {
  const input = registerSchema.parse(req.body)

  const taken = await prisma.user.findFirst({
    where: { OR: [{ email: input.email }, { username: input.username }] },
    select: { email: true },
  })
  if (taken) {
    throw conflict(taken.email === input.email ? 'Ese correo ya está registrado' : 'Ese nombre de usuario ya existe')
  }

  const user = await prisma.user.create({
    data: { username: input.username, email: input.email, passwordHash: await hashPassword(input.password) },
  })
  const { token, expiresAt } = await createSession(user.id)
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions(expiresAt))
  res.status(201).json({ user: toPublicUser(user) })
})

authRouter.post('/login', authLimiter, async (req, res) => {
  const input = loginSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { email: input.email } })

  // Mismo mensaje si el correo no existe o la contraseña es incorrecta,
  // para no revelar qué correos están registrados.
  if (!user?.passwordHash || !(await verifyPassword(user.passwordHash, input.password))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos')
  }

  const { token, expiresAt } = await createSession(user.id)
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions(expiresAt))
  res.json({ user: toPublicUser(user) })
})

authRouter.post('/logout', async (req, res) => {
  if (req.sessionToken) await deleteSession(req.sessionToken)
  if (req.sessionId) disconnectSession(req.sessionId) // corta también el tiempo real
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions())
  res.status(204).end()
})
