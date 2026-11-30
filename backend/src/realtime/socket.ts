import type { Server as HttpServer } from 'node:http'
import { parseCookie } from 'cookie'
import { Server, type Socket } from 'socket.io'
import { z, ZodError } from 'zod'
import { config } from '../config.js'
import { AppError } from '../lib/errors.js'
import { isAllowedOrigin } from '../middleware/origin.js'
import { getSessionUser, SESSION_COOKIE, type PublicUser } from '../services/auth.js'
import { assertMember, castVote, createMessage, createSuggestion, shareJamLink } from '../services/rooms.js'
import { jamLinkSchema, messageSchema, suggestionSchema, voteSchema } from '../validators/rooms.js'
import { roomChannel, sessionChannel, setIO, userChannel } from './emitter.js'

type SocketData = { user: PublicUser; sessionId: string }
type Ack = (response: { ok: true; data?: unknown } | { ok: false; error: { code: string; message: string } }) => void

const MAX_EVENTS = 20 // eventos permitidos…
const WINDOW_MS = 10_000 // …cada 10 segundos por conexión

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server<Record<string, never>, Record<string, never>, Record<string, never>, SocketData>(httpServer, {
    cors: { origin: config.allowedOrigins, credentials: true },
    // Igual que en la API: solo aceptamos conexiones desde nuestro frontend.
    allowRequest: (req, callback) => {
      const origin = req.headers.origin
      callback(null, !origin || isAllowedOrigin(origin, req.headers.host))
    },
  })

  // Autenticación: usamos la misma cookie de sesión que la API REST.
  // Nunca nos fiamos de un userId que mande el cliente.
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookie(socket.request.headers.cookie ?? '')
      const token = cookies[SESSION_COOKIE]
      const found = token ? await getSessionUser(token) : null
      if (!found) return next(new Error('UNAUTHORIZED'))
      socket.data = { user: found.user, sessionId: found.sessionId }
      next()
    } catch (err) {
      next(err as Error)
    }
  })

  io.on('connection', (socket) => {
    const { user, sessionId } = socket.data
    void socket.join([sessionChannel(sessionId), userChannel(user.id)])

    // Límite de frecuencia sencillo por conexión.
    let windowStart = Date.now()
    let count = 0
    const allow = () => {
      const now = Date.now()
      if (now - windowStart > WINDOW_MS) {
        windowStart = now
        count = 0
      }
      return ++count <= MAX_EVENTS
    }

    /** Registra un evento: valida los datos, aplica el límite y responde por el "ack". */
    function on<T>(event: string, schema: z.ZodType<T>, handler: (input: T) => Promise<unknown>) {
      socket.on(event, async (payload: unknown, ack?: Ack) => {
        const reply: Ack = typeof ack === 'function' ? ack : () => {}
        if (!allow()) {
          return reply({ ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'Vas demasiado rápido' } })
        }
        try {
          const data = await handler(schema.parse(payload))
          reply({ ok: true, data })
        } catch (err) {
          reply({ ok: false, error: toClientError(err) })
        }
      })
    }

    on('room:join', z.object({ roomId: z.string().uuid() }), async ({ roomId }) => {
      await assertMember(roomId, user.id)
      await socket.join(roomChannel(roomId))
      await broadcastPresence(io, roomId)
    })

    on('room:leave', z.object({ roomId: z.string().uuid() }), async ({ roomId }) => {
      await socket.leave(roomChannel(roomId))
      await broadcastPresence(io, roomId)
    })

    on('message:send', messageSchema, async ({ roomId, content }) => {
      const message = await createMessage(roomId, user.id, content)
      io.to(roomChannel(roomId)).emit('message:new', message)
      return message
    })

    on('suggestion:create', suggestionSchema, async ({ roomId, ...input }) => {
      const suggestion = await createSuggestion(roomId, user.id, input)
      io.to(roomChannel(roomId)).emit('suggestion:new', suggestion)
      return suggestion
    })

    on('vote:cast', voteSchema, async ({ suggestionId, vote }) => {
      const result = await castVote(suggestionId, user.id, vote)
      io.to(roomChannel(result.roomId)).emit('vote:updated', result)
      return result
    })

    on('jam-link:share', jamLinkSchema, async ({ roomId, url, mode }) => {
      const jam = await shareJamLink(roomId, user.id, url, mode)
      io.to(roomChannel(roomId)).emit('jam-link:shared', { roomId, jam })
      return jam
    })

    // Al desconectarse, avisamos a las salas en las que estaba.
    socket.on('disconnecting', () => {
      const rooms = [...socket.rooms].filter((r) => r.startsWith('room:'))
      setImmediate(() => rooms.forEach((r) => void broadcastPresence(io, r.slice('room:'.length))))
    })
  })

  setIO(io)
  return io
}

/** Envía a la sala quién está conectado ahora mismo. */
async function broadcastPresence(io: Server, roomId: string) {
  const sockets = await io.in(roomChannel(roomId)).fetchSockets()
  const onlineUserIds = [...new Set(sockets.map((s) => (s.data as SocketData).user.id))]
  io.to(roomChannel(roomId)).emit('room:presence', { roomId, onlineUserIds })
}

function toClientError(err: unknown) {
  if (err instanceof AppError) return { code: err.code, message: err.message }
  if (err instanceof ZodError) return { code: 'VALIDATION_ERROR', message: err.issues[0]?.message ?? 'Datos no válidos' }
  console.error(err)
  return { code: 'INTERNAL', message: 'Error interno del servidor' }
}

export type { Socket }
