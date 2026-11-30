import { Router } from 'express'
import { AppError, conflict } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { currentUser, requireAuth } from '../middleware/auth.js'
import { SESSION_COOKIE, sessionCookieOptions, toPublicUser, verifyPassword } from '../services/auth.js'
import { deleteMeSchema, updateMeSchema } from '../validators/auth.js'
import { disconnectUser } from '../realtime/emitter.js'

export const usersRouter = Router()
usersRouter.use(requireAuth)

usersRouter.get('/me', (req, res) => {
  res.json({ user: currentUser(req) })
})

usersRouter.patch('/me', async (req, res) => {
  const me = currentUser(req)
  const input = updateMeSchema.parse(req.body)
  if (input.username && input.username !== me.username) {
    const taken = await prisma.user.findUnique({ where: { username: input.username } })
    if (taken) throw conflict('Ese nombre de usuario ya existe')
  }
  const user = await prisma.user.update({ where: { id: me.id }, data: input })
  res.json({ user: toPublicUser(user) })
})

// Eliminar la cuenta borra también sesiones y preferencias (onDelete: Cascade).
usersRouter.delete('/me', async (req, res) => {
  const me = currentUser(req)
  const { password, confirmUsername } = deleteMeSchema.parse(req.body ?? {})
  const user = await prisma.user.findUniqueOrThrow({ where: { id: me.id } })
  if (user.passwordHash) {
    if (!password || !(await verifyPassword(user.passwordHash, password))) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Contraseña incorrecta')
    }
  } else if (confirmUsername?.trim().toLowerCase() !== user.username) {
    throw new AppError(400, 'CONFIRMATION_REQUIRED', 'Escribe tu nombre de usuario para confirmar')
  }
  await prisma.user.delete({ where: { id: me.id } })
  disconnectUser(me.id)
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions())
  res.status(204).end()
})
