import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb, signUp } from './helpers.js'

beforeEach(resetDb)

async function createRoom(agent: Awaited<ReturnType<typeof signUp>>['agent']) {
  const res = await agent.post('/api/rooms').send({})
  expect(res.status).toBe(201)
  return res.body.room as { id: string; code: string; members: { username: string }[] }
}

describe('salas', () => {
  it('crea una sala con código de 8 caracteres y el anfitrión como miembro', async () => {
    const ana = await signUp('ana')
    const room = await createRoom(ana.agent)
    expect(room.code).toMatch(/^[A-Z0-9]{8}$/)
    expect(room.members.map((m) => m.username)).toEqual(['ana'])
  })

  it('otro usuario entra con el código (aunque lo escriba en minúsculas)', async () => {
    const ana = await signUp('ana')
    const leo = await signUp('leo')
    const room = await createRoom(ana.agent)

    const joined = await leo.agent.post('/api/rooms/join').send({ code: room.code.toLowerCase() })
    expect(joined.status).toBe(200)
    expect(joined.body.room.members).toHaveLength(2)

    // Entrar otra vez no duplica
    await leo.agent.post('/api/rooms/join').send({ code: room.code })
    expect((await ana.agent.get(`/api/rooms/${room.id}`)).body.room.members).toHaveLength(2)
  })

  it('los miembros muestran si declararon Spotify Premium', async () => {
    const ana = await signUp('ana')
    const leo = await signUp('leo')
    await ana.agent.patch('/api/users/me').send({ spotifyPremium: true })
    const room = await createRoom(ana.agent)
    await leo.agent.post('/api/rooms/join').send({ code: room.code })

    const res = await leo.agent.get(`/api/rooms/${room.id}`)
    const members = res.body.room.members as { username: string; spotifyPremium: boolean | null }[]
    expect(members.map((m) => [m.username, m.spotifyPremium])).toEqual([
      ['ana', true],
      ['leo', null],
    ])
  })

  it('código inexistente da 404 y mal formado da 400', async () => {
    const leo = await signUp('leo')
    expect((await leo.agent.post('/api/rooms/join').send({ code: 'ZZZZZZZZ' })).status).toBe(404)
    expect((await leo.agent.post('/api/rooms/join').send({ code: 'abc' })).status).toBe(400)
  })

  it('un no miembro no puede ver la sala, sus mensajes ni el Match', async () => {
    const ana = await signUp('ana')
    const eve = await signUp('eve')
    const room = await createRoom(ana.agent)
    expect((await eve.agent.get(`/api/rooms/${room.id}`)).status).toBe(404)
    expect((await eve.agent.get(`/api/rooms/${room.id}/messages`)).status).toBe(404)
    expect((await eve.agent.get(`/api/rooms/${room.id}/match`)).status).toBe(404)
  })

  it('solo el anfitrión cierra la sala y luego nadie más puede entrar', async () => {
    const ana = await signUp('ana')
    const leo = await signUp('leo')
    const eve = await signUp('eve')
    const room = await createRoom(ana.agent)
    await leo.agent.post('/api/rooms/join').send({ code: room.code })

    expect((await leo.agent.post(`/api/rooms/${room.id}/close`)).status).toBe(403)
    expect((await ana.agent.post(`/api/rooms/${room.id}/close`)).status).toBe(204)
    expect((await eve.agent.post('/api/rooms/join').send({ code: room.code })).status).toBe(410)
  })

  it('calcula el Match con los demás miembros', async () => {
    const ana = await signUp('ana')
    const leo = await signUp('leo')
    await ana.agent.post('/api/preferences').send({ type: 'ARTIST', name: 'Shakira' })
    await ana.agent.post('/api/preferences').send({ type: 'ARTIST', name: 'Juanes' })
    await leo.agent.post('/api/preferences').send({ type: 'ARTIST', name: 'shakira' })
    const room = await createRoom(ana.agent)
    await leo.agent.post('/api/rooms/join').send({ code: room.code })

    const res = await ana.agent.get(`/api/rooms/${room.id}/match`)
    expect(res.status).toBe(200)
    expect(res.body.matches).toHaveLength(1)
    expect(res.body.matches[0].user.username).toBe('leo')
    expect(res.body.matches[0].result.score).toBe(50)
    expect(res.body.matches[0].result.artists.shared).toEqual(['Shakira'])
  })

  it('lista mis salas', async () => {
    const ana = await signUp('ana')
    await createRoom(ana.agent)
    const res = await ana.agent.get('/api/rooms')
    expect(res.body.rooms).toHaveLength(1)
    expect(res.body.rooms[0].isHost).toBe(true)
  })
})
