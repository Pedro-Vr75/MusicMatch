import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

describe('GET /api/health', () => {
  it('responde 200 con status ok', async () => {
    const res = await request(createApp()).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', app: 'MusicMatch API' })
  })

  it('devuelve 404 en JSON para rutas /api desconocidas', async () => {
    const res = await request(createApp()).get('/api/no-existe')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Ruta no encontrada' })
  })
})
