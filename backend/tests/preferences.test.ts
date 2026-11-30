import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb, signUp } from './helpers.js'

beforeEach(resetDb)

describe('preferencias', () => {
  it('añade, edita, lista y borra', async () => {
    const { agent } = await signUp('ana')

    const created = await agent
      .post('/api/preferences')
      .send({ type: 'TRACK', name: 'Yellow', artistName: 'Coldplay' })
    expect(created.status).toBe(201)
    const id = created.body.item.id

    const edited = await agent.patch(`/api/preferences/${id}`).send({ name: 'Fix You' })
    expect(edited.body.item.name).toBe('Fix You')

    const list = await agent.get('/api/preferences')
    expect(list.body.items).toHaveLength(1)

    expect((await agent.delete(`/api/preferences/${id}`)).status).toBe(204)
    expect((await agent.get('/api/preferences')).body.items).toHaveLength(0)
  })

  it('una canción necesita artista', async () => {
    const { agent } = await signUp('ana')
    const res = await agent.post('/api/preferences').send({ type: 'TRACK', name: 'Yellow' })
    expect(res.status).toBe(400)
  })

  it('no permite duplicados aunque cambien mayúsculas o acentos', async () => {
    const { agent } = await signUp('ana')
    await agent.post('/api/preferences').send({ type: 'ARTIST', name: 'Café Tacvba' })
    const dup = await agent.post('/api/preferences').send({ type: 'ARTIST', name: ' cafe  TACVBA ' })
    expect(dup.status).toBe(409)
  })

  it('un usuario no puede borrar ni editar preferencias de otro', async () => {
    const ana = await signUp('ana')
    const leo = await signUp('leo')
    const created = await ana.agent.post('/api/preferences').send({ type: 'ARTIST', name: 'Shakira' })
    const id = created.body.item.id

    expect((await leo.agent.delete(`/api/preferences/${id}`)).status).toBe(404)
    expect((await leo.agent.patch(`/api/preferences/${id}`).send({ name: 'x' })).status).toBe(404)
    expect((await ana.agent.get('/api/preferences')).body.items).toHaveLength(1)
  })

  it('reemplaza la lista completa y quita repetidos', async () => {
    const { agent } = await signUp('ana')
    await agent.post('/api/preferences').send({ type: 'ARTIST', name: 'Viejo' })
    const res = await agent.put('/api/preferences?source=SPOTIFY').send({
      items: [
        { type: 'ARTIST', name: 'Karol G' },
        { type: 'ARTIST', name: 'karol g' },
        { type: 'TRACK', name: 'Provenza', artistName: 'Karol G' },
      ],
    })
    expect(res.status).toBe(200)
    expect(res.body.items).toHaveLength(2)
    expect(res.body.items.every((i: { source: string }) => i.source === 'SPOTIFY')).toBe(true)
  })
})

