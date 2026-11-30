import { createServer, type Server as HttpServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { io as connect, type Socket } from 'socket.io-client'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createSocketServer } from '../src/realtime/socket.js'
import { setIO } from '../src/realtime/emitter.js'
import { app, resetDb } from './helpers.js'

let httpServer: HttpServer
let url: string
const sockets: Socket[] = []

beforeAll(async () => {
  httpServer = createServer(app)
  createSocketServer(httpServer)
  await new Promise<void>((resolve) => httpServer.listen(0, resolve))
  url = `http://127.0.0.1:${(httpServer.address() as AddressInfo).port}`
})

afterAll(async () => {
  setIO(null)
  await new Promise((resolve) => httpServer.close(resolve))
})

beforeEach(resetDb)
afterEach(() => {
  sockets.splice(0).forEach((s) => s.disconnect())
})

async function user(name: string) {
  const agent = request.agent(httpServer)
  const res = await agent
    .post('/api/auth/register')
    .send({ username: name, email: `${name}@example.com`, password: 'contraseña-segura' })
  const cookie = (res.headers['set-cookie'] as unknown as string[])[0].split(';')[0]
  return { agent, cookie, id: res.body.user.id as string }
}

function socketFor(cookie?: string) {
  const s = connect(url, { transports: ['websocket'], extraHeaders: cookie ? { cookie } : {}, forceNew: true })
  sockets.push(s)
  return s
}

const emit = <T = unknown>(s: Socket, event: string, payload: unknown) =>
  s.emitWithAck(event, payload) as Promise<{ ok: boolean; data?: T; error?: { code: string } }>

const next = <T = unknown>(s: Socket, event: string) => new Promise<T>((resolve) => s.once(event, resolve))

async function roomWithTwo() {
  const ana = await user('ana')
  const leo = await user('leo')
  const room = (await ana.agent.post('/api/rooms').send({})).body.room
  await leo.agent.post('/api/rooms/join').send({ code: room.code })
  const sa = socketFor(ana.cookie)
  const sl = socketFor(leo.cookie)
  expect((await emit(sa, 'room:join', { roomId: room.id })).ok).toBe(true)
  expect((await emit(sl, 'room:join', { roomId: room.id })).ok).toBe(true)
  return { ana, leo, room, sa, sl }
}

describe('tiempo real', () => {
  it('rechaza conexiones sin sesión', async () => {
    const s = socketFor()
    const err = await new Promise<Error>((resolve) => s.once('connect_error', resolve))
    expect(err.message).toBe('UNAUTHORIZED')
  })

  it('un mensaje llega a los dos navegadores', async () => {
    const { room, sa, sl } = await roomWithTwo()
    const received = next<{ content: string; user: { username: string } }>(sl, 'message:new')
    const res = await emit(sa, 'message:send', { roomId: room.id, content: 'hola!' })
    expect(res.ok).toBe(true)
    const msg = await received
    expect(msg.content).toBe('hola!')
    expect(msg.user.username).toBe('ana')
  })

  it('rechaza mensajes vacíos o demasiado largos', async () => {
    const { room, sa } = await roomWithTwo()
    expect((await emit(sa, 'message:send', { roomId: room.id, content: '   ' })).error?.code).toBe('VALIDATION_ERROR')
    expect((await emit(sa, 'message:send', { roomId: room.id, content: 'x'.repeat(1001) })).ok).toBe(false)
  })

  it('un no miembro no puede unirse ni escribir en la sala', async () => {
    const { room } = await roomWithTwo()
    const eve = await user('eve')
    const se = socketFor(eve.cookie)
    expect((await emit(se, 'room:join', { roomId: room.id })).error?.code).toBe('NOT_FOUND')
    expect((await emit(se, 'message:send', { roomId: room.id, content: 'hola' })).error?.code).toBe('NOT_FOUND')
  })

  it('sugerencias y votos: votar dos veces no cuenta doble', async () => {
    const { room, sa, sl, leo } = await roomWithTwo()
    const created = await emit<{ id: string }>(sa, 'suggestion:create', {
      roomId: room.id,
      title: 'Provenza',
      artist: 'Karol G',
    })
    expect(created.ok).toBe(true)
    const id = created.data!.id

    await emit(sl, 'vote:cast', { suggestionId: id, vote: true })
    const updated = await emit<{ voterIds: string[] }>(sl, 'vote:cast', { suggestionId: id, vote: true })
    expect(updated.data!.voterIds).toEqual([leo.id])

    const removed = await emit<{ voterIds: string[] }>(sl, 'vote:cast', { suggestionId: id, vote: false })
    expect(removed.data!.voterIds).toEqual([])
  })

  it('cerrar sesión desconecta el socket', async () => {
    const { ana, sa } = await roomWithTwo()
    const disconnected = next(sa, 'disconnect')
    await ana.agent.post('/api/auth/logout')
    await disconnected
    expect(sa.connected).toBe(false)
  })

  it('limita la frecuencia de eventos', async () => {
    const { room, sa } = await roomWithTwo()
    const results = await Promise.all(
      Array.from({ length: 25 }, (_, i) => emit(sa, 'message:send', { roomId: room.id, content: `m${i}` })),
    )
    expect(results.some((r) => r.error?.code === 'TOO_MANY_REQUESTS')).toBe(true)
  })
})

describe('Jam', () => {
  it('comparte un enlace oficial de Spotify con la sala', async () => {
    const { room, sa, sl } = await roomWithTwo()
    const received = next<{ jam: { url: string; mode: string } }>(sl, 'jam-link:shared')
    const res = await emit(sa, 'jam-link:share', {
      roomId: room.id,
      mode: 'REMOTE',
      url: 'https://open.spotify.com/socialsession/abc123',
    })
    expect(res.ok).toBe(true)
    expect((await received).jam.mode).toBe('REMOTE')
  })

  it('rechaza enlaces que no son de Spotify', async () => {
    const { room, sa } = await roomWithTwo()
    for (const url of ['https://evil.example/jam', 'http://open.spotify.com/x', 'javascript:alert(1)']) {
      const res = await emit(sa, 'jam-link:share', { roomId: room.id, mode: 'REMOTE', url })
      expect(res.error?.code).toBe('VALIDATION_ERROR')
    }
  })

  it('la sala devuelve el último enlace compartido', async () => {
    const { ana, room, sa } = await roomWithTwo()
    await emit(sa, 'jam-link:share', { roomId: room.id, mode: 'PRESENTIAL', url: 'https://spotify.link/abc' })
    const details = await ana.agent.get(`/api/rooms/${room.id}`)
    expect(details.body.room.jam.url).toBe('https://spotify.link/abc')
  })
})
