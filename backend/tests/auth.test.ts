import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { app, resetDb, signUp } from './helpers.js'

beforeEach(resetDb)

describe('autenticación', () => {
  it('registra, devuelve el perfil y no expone el hash', async () => {
    const { agent, user } = await signUp('ana')
    expect(user.username).toBe('ana')
    expect(user).not.toHaveProperty('passwordHash')

    const me = await agent.get('/api/users/me')
    expect(me.status).toBe(200)
    expect(me.body.user.username).toBe('ana')
  })

  it('la cookie de sesión es HttpOnly', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'leo', email: 'leo@example.com', password: 'contraseña-segura' })
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/)
  })

  it('rechaza correo repetido', async () => {
    await signUp('ana')
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'otra', email: 'ana@example.com', password: 'contraseña-segura' })
    expect(res.status).toBe(409)
  })

  it('valida los campos', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'x', email: 'no-es-correo', password: '123' })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
  })

  it('login con contraseña incorrecta da 401', async () => {
    await signUp('ana')
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@example.com', password: 'mala' })
    expect(res.status).toBe(401)
  })

  it('logout invalida la sesión', async () => {
    const { agent } = await signUp('ana')
    expect((await agent.post('/api/auth/logout')).status).toBe(204)
    expect((await agent.get('/api/users/me')).status).toBe(401)
  })

  it('sin sesión no se puede ver el perfil', async () => {
    expect((await request(app).get('/api/users/me')).status).toBe(401)
  })

  it('bloquea peticiones que cambian datos desde otro origen', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://sitio-malicioso.example')
      .send({ email: 'ana@example.com', password: 'x' })
    expect(res.status).toBe(403)
  })

  it('eliminar la cuenta pide la contraseña y borra los datos', async () => {
    const { agent } = await signUp('ana')
    expect((await agent.delete('/api/users/me').send({ password: 'mala' })).status).toBe(401)
    expect((await agent.delete('/api/users/me').send({ password: 'contraseña-segura' })).status).toBe(204)
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@example.com', password: 'contraseña-segura' })
    expect(login.status).toBe(401)
  })
})

describe('Spotify Premium declarado', () => {
  it('empieza sin indicar y se puede marcar, desmarcar y dejar sin decir', async () => {
    const { agent, user } = await signUp('ana')
    expect(user.spotifyPremium).toBeNull()

    for (const value of [true, false, null]) {
      const res = await agent.patch('/api/users/me').send({ spotifyPremium: value })
      expect(res.status).toBe(200)
      expect(res.body.user.spotifyPremium).toBe(value)
    }
  })

  it('rechaza valores que no son sí, no o sin decir', async () => {
    const { agent } = await signUp('ana')
    const res = await agent.patch('/api/users/me').send({ spotifyPremium: 'premium' })
    expect(res.status).toBe(400)
  })

  it('cambiar el nombre no borra lo que marcó', async () => {
    const { agent } = await signUp('ana')
    await agent.patch('/api/users/me').send({ spotifyPremium: true })
    const res = await agent.patch('/api/users/me').send({ username: 'ana_2' })
    expect(res.body.user.spotifyPremium).toBe(true)
  })
})
