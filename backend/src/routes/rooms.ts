import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { config } from '../config.js'
import { currentUser, requireAuth } from '../middleware/auth.js'
import { emitToRoom } from '../realtime/emitter.js'
import {
  closeRoom,
  createRoom,
  getRoomDetails,
  joinRoomByCode,
  listMessages,
  listMyRooms,
  listSuggestions,
  roomMatches,
} from '../services/rooms.js'
import { createRoomSchema, joinRoomSchema, messagesQuerySchema, roomIdSchema } from '../validators/rooms.js'

export const roomsRouter = Router()
roomsRouter.use(requireAuth)

// Limita crear salas y probar códigos: frena a quien intente adivinar códigos.
const roomLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => config.isTest,
  handler: (_req, res) =>
    res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiados intentos. Prueba en unos minutos.' } }),
})

roomsRouter.get('/', async (req, res) => {
  res.json({ rooms: await listMyRooms(currentUser(req).id) })
})

roomsRouter.post('/', roomLimiter, async (req, res) => {
  const me = currentUser(req)
  const { name } = createRoomSchema.parse(req.body ?? {})
  const room = await createRoom(me.id, me.username, name)
  res.status(201).json({ room: await getRoomDetails(room.id, me.id) })
})

roomsRouter.post('/join', roomLimiter, async (req, res) => {
  const me = currentUser(req)
  const { code } = joinRoomSchema.parse(req.body)
  const { room, joined } = await joinRoomByCode(me.id, code)
  const details = await getRoomDetails(room.id, me.id)
  if (joined) emitToRoom(room.id, 'room:members-updated', { members: details.members })
  res.json({ room: details })
})

roomsRouter.get('/:id', async (req, res) => {
  const { id } = roomIdSchema.parse(req.params)
  res.json({ room: await getRoomDetails(id, currentUser(req).id) })
})

roomsRouter.post('/:id/close', async (req, res) => {
  const { id } = roomIdSchema.parse(req.params)
  await closeRoom(id, currentUser(req).id)
  emitToRoom(id, 'room:closed', { roomId: id })
  res.status(204).end()
})

roomsRouter.get('/:id/messages', async (req, res) => {
  const { id } = roomIdSchema.parse(req.params)
  const query = messagesQuerySchema.parse(req.query)
  res.json({ messages: await listMessages(id, currentUser(req).id, query) })
})

roomsRouter.get('/:id/suggestions', async (req, res) => {
  const { id } = roomIdSchema.parse(req.params)
  res.json({ suggestions: await listSuggestions(id, currentUser(req).id) })
})

roomsRouter.get('/:id/match', async (req, res) => {
  const { id } = roomIdSchema.parse(req.params)
  res.json({ matches: await roomMatches(id, currentUser(req).id) })
})
