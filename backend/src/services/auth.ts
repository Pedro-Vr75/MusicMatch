import { createHash, randomBytes } from 'node:crypto'
import argon2 from 'argon2'
import { config } from '../config.js'
import { prisma } from '../lib/prisma.js'

export const SESSION_COOKIE = 'mm_session'

/** Datos del usuario que se pueden enviar al frontend (nunca el hash de la contraseña). */
export type PublicUser = {
  id: string
  username: string
  email: string | null
  createdAt: Date
  hasPassword: boolean
  spotifyLinked: boolean
  spotifySyncedAt: Date | null
  spotifyPremium: boolean | null
}

type UserRow = {
  id: string
  username: string
  email: string | null
  createdAt: Date
  passwordHash: string | null
  spotifyId: string | null
  spotifySyncedAt: Date | null
  spotifyPremium: boolean | null
}

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    createdAt: u.createdAt,
    hasPassword: u.passwordHash !== null,
    spotifyLinked: u.spotifyId !== null,
    spotifySyncedAt: u.spotifySyncedAt,
    spotifyPremium: u.spotifyPremium,
  }
}

export const hashPassword = (password: string) => argon2.hash(password, { type: argon2.argon2id })

export const verifyPassword = (hash: string, password: string) => argon2.verify(hash, password)

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

/** Crea una sesión y devuelve el token que irá en la cookie. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + config.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)
  await prisma.session.create({ data: { id: sha256(token), userId, expiresAt } })
  return { token, expiresAt }
}

/** Busca el usuario de una sesión válida. Devuelve null si no existe o caducó. */
export async function getSessionUser(token: string) {
  const session = await prisma.session.findUnique({
    where: { id: sha256(token) },
    include: { user: true },
  })
  if (!session) return null
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
    return null
  }
  return { sessionId: session.id, user: toPublicUser(session.user) }
}

export async function deleteSession(token: string) {
  await prisma.session.deleteMany({ where: { id: sha256(token) } })
}

export function sessionCookieOptions(expiresAt?: Date) {
  return {
    httpOnly: true, // JavaScript del navegador no puede leerla
    secure: config.isProduction, // solo por HTTPS en producción
    sameSite: 'lax' as const, // no se envía en peticiones POST desde otros sitios
    path: '/',
    ...(expiresAt ? { expires: expiresAt } : {}),
  }
}
