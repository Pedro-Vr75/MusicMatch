import { randomInt } from 'node:crypto'
import { AppError, badRequest, forbidden, notFound } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { computeMatch } from './match.js'
import { matchItemsFor } from './preferences.js'

export const MAX_MEMBERS = 8
export const ROOM_TTL_DAYS = 7

// Sin 0/O ni 1/I/L para que el código no se confunda al dictarlo.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 8

/** Código aleatorio con crypto (no Math.random, que es predecible). */
export function generateRoomCode() {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return code
}

const userSummary = { select: { id: true, username: true } } as const

function isActive(room: { status: string; expiresAt: Date }) {
  return room.status === 'OPEN' && room.expiresAt > new Date()
}

export async function createRoom(hostId: string, hostName: string, name?: string) {
  const expiresAt = new Date(Date.now() + ROOM_TTL_DAYS * 24 * 60 * 60 * 1000)
  // Reintenta si por casualidad el código ya existe (muy improbable: 31^8 combinaciones).
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode()
    const exists = await prisma.room.findUnique({ where: { code }, select: { id: true } })
    if (exists) continue
    return prisma.room.create({
      data: {
        code,
        name: name ?? `Sala de ${hostName}`,
        hostId,
        expiresAt,
        members: { create: { userId: hostId } },
      },
    })
  }
  throw new AppError(500, 'INTERNAL', 'No se pudo generar un código de sala')
}

export async function joinRoomByCode(userId: string, code: string) {
  const room = await prisma.room.findUnique({
    where: { code },
    include: { _count: { select: { members: true } } },
  })
  if (!room) throw notFound('No existe ninguna sala con ese código')
  if (!isActive(room)) throw new AppError(410, 'ROOM_CLOSED', 'Esta sala está cerrada o caducó')

  const already = await prisma.roomMember.findUnique({ where: { roomId_userId: { roomId: room.id, userId } } })
  if (already) return { room, joined: false }

  if (room._count.members >= MAX_MEMBERS) throw badRequest(`La sala está llena (máximo ${MAX_MEMBERS})`)
  await prisma.roomMember.create({ data: { roomId: room.id, userId } })
  return { room, joined: true }
}

/**
 * Comprueba que el usuario es miembro de la sala. Si no lo es responde 404 (no 403)
 * para no revelar que la sala existe.
 */
export async function assertMember(roomId: string, userId: string) {
  const member = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId } },
    include: { room: true },
  })
  if (!member) throw notFound('Sala no encontrada')
  return member.room
}

/** Como assertMember, pero además exige que la sala siga abierta (para escribir). */
export async function assertActiveMember(roomId: string, userId: string) {
  const room = await assertMember(roomId, userId)
  if (!isActive(room)) throw new AppError(410, 'ROOM_CLOSED', 'Esta sala está cerrada')
  return room
}

export async function listMyRooms(userId: string) {
  const rooms = await prisma.room.findMany({
    where: { members: { some: { userId } } },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return rooms.map((r) => ({
    id: r.id,
    code: r.code,
    name: r.name,
    isHost: r.hostId === userId,
    active: isActive(r),
    memberCount: r._count.members,
    createdAt: r.createdAt,
  }))
}

export async function getRoomDetails(roomId: string, userId: string) {
  await assertMember(roomId, userId)
  const room = await prisma.room.findUniqueOrThrow({
    where: { id: roomId },
    include: {
      members: {
        include: { user: { select: { id: true, username: true, spotifyPremium: true } } },
        orderBy: { joinedAt: 'asc' },
      },
      jamLinks: { include: { createdBy: userSummary }, orderBy: { createdAt: 'desc' }, take: 1 },
    },
  })
  return {
    id: room.id,
    code: room.code,
    name: room.name,
    hostId: room.hostId,
    active: isActive(room),
    expiresAt: room.expiresAt,
    members: room.members.map((m) => ({ ...m.user, joinedAt: m.joinedAt })),
    jam: room.jamLinks[0] ? formatJam(room.jamLinks[0]) : null,
  }
}

type JamRow = { id: string; url: string; mode: string; createdAt: Date; createdBy: { id: string; username: string } }
const formatJam = (j: JamRow) => ({ id: j.id, url: j.url, mode: j.mode, createdAt: j.createdAt, createdBy: j.createdBy })

/** Guarda el enlace de Jam que alguien pegó. MusicMatch no crea la Jam: la crea Spotify. */
export async function shareJamLink(roomId: string, userId: string, url: string, mode: 'PRESENTIAL' | 'REMOTE') {
  await assertActiveMember(roomId, userId)
  const jam = await prisma.jamLink.create({
    data: { roomId, createdById: userId, url, mode },
    include: { createdBy: userSummary },
  })
  return formatJam(jam)
}

export async function closeRoom(roomId: string, userId: string) {
  const room = await assertMember(roomId, userId)
  if (room.hostId !== userId) throw forbidden('Solo el anfitrión puede cerrar la sala')
  await prisma.room.update({ where: { id: roomId }, data: { status: 'CLOSED' } })
}

export async function listMessages(roomId: string, userId: string, opts: { before?: string; limit: number }) {
  await assertMember(roomId, userId)
  const rows = await prisma.message.findMany({
    where: { roomId, ...(opts.before ? { createdAt: { lt: new Date(opts.before) } } : {}) },
    include: { user: userSummary },
    orderBy: { createdAt: 'desc' },
    take: opts.limit,
  })
  return rows.reverse().map(formatMessage)
}

type MessageRow = { id: string; content: string; createdAt: Date; user: { id: string; username: string } }
const formatMessage = (m: MessageRow) => ({ id: m.id, content: m.content, createdAt: m.createdAt, user: m.user })

export async function createMessage(roomId: string, userId: string, content: string) {
  await assertActiveMember(roomId, userId)
  const m = await prisma.message.create({ data: { roomId, userId, content }, include: { user: userSummary } })
  return formatMessage(m)
}

type SuggestionRow = {
  id: string
  title: string
  artist: string
  externalUrl: string | null
  createdAt: Date
  user: { id: string; username: string }
  votes: { userId: string }[]
}
const formatSuggestion = (s: SuggestionRow) => ({
  id: s.id,
  title: s.title,
  artist: s.artist,
  externalUrl: s.externalUrl,
  createdAt: s.createdAt,
  user: s.user,
  voterIds: s.votes.map((v) => v.userId),
})

const suggestionInclude = { user: userSummary, votes: { select: { userId: true } } } as const

export async function listSuggestions(roomId: string, userId: string) {
  await assertMember(roomId, userId)
  const rows = await prisma.songSuggestion.findMany({
    where: { roomId },
    include: suggestionInclude,
    orderBy: { createdAt: 'asc' },
  })
  return rows.map(formatSuggestion)
}

export async function createSuggestion(
  roomId: string,
  userId: string,
  input: { title: string; artist: string; externalUrl?: string | null },
) {
  await assertActiveMember(roomId, userId)
  const count = await prisma.songSuggestion.count({ where: { roomId } })
  if (count >= 200) throw badRequest('Esta sala ya tiene demasiadas sugerencias')
  const s = await prisma.songSuggestion.create({
    data: { roomId, userId, title: input.title, artist: input.artist, externalUrl: input.externalUrl ?? null },
    include: suggestionInclude,
  })
  return formatSuggestion(s)
}

/** Vota o quita el voto. Votar dos veces no suma dos: la clave (sugerencia, usuario) es única. */
export async function castVote(suggestionId: string, userId: string, vote: boolean) {
  const suggestion = await prisma.songSuggestion.findUnique({ where: { id: suggestionId }, select: { roomId: true } })
  if (!suggestion) throw notFound('Sugerencia no encontrada')
  await assertActiveMember(suggestion.roomId, userId)

  const key = { suggestionId_userId: { suggestionId, userId } }
  if (vote) {
    await prisma.songVote.upsert({ where: key, create: { suggestionId, userId }, update: {} })
  } else {
    await prisma.songVote.deleteMany({ where: { suggestionId, userId } })
  }
  const votes = await prisma.songVote.findMany({ where: { suggestionId }, select: { userId: true } })
  return { roomId: suggestion.roomId, suggestionId, voterIds: votes.map((v) => v.userId) }
}

/** Match entre el usuario y cada uno de los demás miembros de la sala. */
export async function roomMatches(roomId: string, userId: string) {
  await assertMember(roomId, userId)
  const members = await prisma.roomMember.findMany({
    where: { roomId, userId: { not: userId } },
    include: { user: userSummary },
    orderBy: { joinedAt: 'asc' },
  })
  const mine = await matchItemsFor(userId)
  return Promise.all(
    members.map(async (m) => ({ user: m.user, result: computeMatch(mine, await matchItemsFor(m.userId)) })),
  )
}
