import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { config } from '../src/config.js'
import { prisma } from '../src/lib/prisma.js'
import { setSpotifyFetch } from '../src/services/spotify.js'
import { app, resetDb, signUp } from './helpers.js'

beforeEach(() => {
  config.SPOTIFY_ENABLED = true
  config.SPOTIFY_CLIENT_ID = 'client-de-prueba'
  return resetDb()
})
afterEach(() => {
  config.SPOTIFY_ENABLED = false
  setSpotifyFetch((...args) => fetch(...args))
})

const track = (name: string, artist: string) => ({
  name,
  artists: [{ name: artist }],
  external_urls: { spotify: `https://open.spotify.com/track/${name}` },
})

/** Simula las respuestas de Spotify sin salir a internet. */
function fakeSpotify(opts: { id?: string; displayName?: string; status?: number } = {}) {
  const calls: string[] = []
  setSpotifyFetch(async (input) => {
    const url = String(input)
    calls.push(url)
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    if (url.includes('/api/token')) return json({ access_token: 'token', token_type: 'Bearer' })
    if (opts.status) return json({ error: { status: opts.status } }, opts.status)
    if (url.endsWith('/v1/me')) return json({ id: opts.id ?? 'spotify-ana', display_name: opts.displayName ?? 'Ána Pérez' })
    if (url.includes('/me/top/artists')) return json({ items: [{ name: 'Karol G' }, { name: 'Feid' }] })
    if (url.includes('/me/top/tracks')) return json({ items: [track('Provenza', 'Karol G')] })
    if (url.includes('/me/tracks')) return json({ items: [{ track: track('Tusa', 'Karol G') }, { track: track('Hawái', 'Maluma') }], next: null })
    if (url.includes('/me/player/recently-played')) return json({ items: [{ track: track('Provenza', 'Karol G') }] })
    return json({}, 404)
  })
  return calls
}

type Agent = ReturnType<typeof request.agent>

/** Recorre el flujo hasta Spotify y vuelve con el state correcto, como haría el navegador. */
async function loginWithSpotify(agent: Agent, returnTo = '/salas') {
  const start = await agent.get(`/api/spotify/login?returnTo=${returnTo}`)
  expect(start.status).toBe(302)
  const location = new URL(start.headers.location)
  return agent.get(`/api/spotify/callback?code=abc&state=${location.searchParams.get('state')}`)
}

describe('Entrar con Spotify', () => {
  it('desactivado: status dice false y las rutas no existen', async () => {
    config.SPOTIFY_ENABLED = false
    expect((await request(app).get('/api/spotify/status')).body).toEqual({ enabled: false })
    expect((await request(app).get('/api/spotify/login')).status).toBe(404)
  })

  it('redirige a Spotify con PKCE, state y solo los permisos necesarios', async () => {
    const res = await request(app).get('/api/spotify/login')
    const location = new URL(res.headers.location)
    expect(location.origin).toBe('https://accounts.spotify.com')
    expect(location.searchParams.get('scope')).toBe('user-top-read user-library-read user-read-recently-played')
    expect(location.searchParams.get('code_challenge_method')).toBe('S256')
    expect(location.searchParams.get('client_id')).toBe('client-de-prueba')
  })

  it('sin cuenta: crea el usuario, inicia sesión y guarda sus gustos de Spotify', async () => {
    const calls = fakeSpotify()
    const agent = request.agent(app)
    const cb = await loginWithSpotify(agent)

    expect(cb.status).toBe(302)
    expect(cb.headers.location).toMatch(/^\/salas\?spotify=welcome/)
    expect(calls.some((c) => c.includes('/me/tracks'))).toBe(true)
    expect(calls.some((c) => c.includes('/me/player/recently-played'))).toBe(true)

    const me = await agent.get('/api/users/me')
    expect(me.status).toBe(200)
    expect(me.body.user).toMatchObject({ username: 'ana_perez', email: null, hasPassword: false, spotifyLinked: true })

    const items = (await agent.get('/api/preferences')).body.items as { type: string; name: string; source: string }[]
    const names = (type: string) => items.filter((i) => i.type === type).map((i) => i.name).sort()
    // Artistas: más escuchados + artistas de sus canciones, sin repetir
    expect(names('ARTIST')).toEqual(['Feid', 'Karol G', 'Maluma'])
    // Canciones: top + favoritas + recientes, sin repetir
    expect(names('TRACK')).toEqual(['Hawái', 'Provenza', 'Tusa'])
    expect(items.every((i) => i.source === 'SPOTIFY')).toBe(true)
  })

  it('volver a entrar usa la misma cuenta y conserva lo añadido a mano', async () => {
    fakeSpotify()
    const first = request.agent(app)
    await loginWithSpotify(first)
    await first.post('/api/preferences').send({ type: 'ARTIST', name: 'Shakira' })

    const second = request.agent(app)
    const cb = await loginWithSpotify(second)
    expect(cb.headers.location).toMatch(/spotify=synced/)
    expect(await prisma.user.count()).toBe(1)
    const artists = (await second.get('/api/preferences')).body.items.filter((i: { type: string }) => i.type === 'ARTIST')
    expect(artists.map((i: { name: string }) => i.name)).toContain('Shakira')
    expect(artists).toHaveLength(4)
  })

  it('con sesión de correo: vincula Spotify a esa cuenta', async () => {
    fakeSpotify()
    const { agent, user } = await signUp('leo')
    const cb = await loginWithSpotify(agent, '/gustos')
    expect(cb.headers.location).toMatch(/^\/gustos\?spotify=synced/)
    const me = await agent.get('/api/users/me')
    expect(me.body.user).toMatchObject({ id: user.id, spotifyLinked: true, hasPassword: true })
  })

  it('no deja vincular un Spotify que ya usa otra cuenta', async () => {
    fakeSpotify()
    await loginWithSpotify(request.agent(app))
    const { agent } = await signUp('leo')
    const cb = await loginWithSpotify(agent, '/gustos')
    expect(cb.headers.location).toBe('/gustos?spotifyError=SPOTIFY_ALREADY_LINKED')
  })

  it('rechaza un state que no coincide', async () => {
    fakeSpotify()
    const agent = request.agent(app)
    await agent.get('/api/spotify/login')
    const cb = await agent.get('/api/spotify/callback?code=abc&state=otro')
    expect(cb.headers.location).toBe('/login?spotifyError=STATE')
  })

  it('si el usuario cancela en Spotify vuelve al login con un aviso', async () => {
    const agent = request.agent(app)
    await agent.get('/api/spotify/login')
    const cb = await agent.get('/api/spotify/callback?error=access_denied&state=x')
    expect(cb.headers.location).toBe('/login?spotifyError=CANCELLED')
  })

  it('cuenta fuera de User Management (403) da un error claro y no crea usuario', async () => {
    fakeSpotify({ status: 403 })
    const cb = await loginWithSpotify(request.agent(app))
    expect(cb.headers.location).toBe('/login?spotifyError=SPOTIFY_FORBIDDEN')
    expect(await prisma.user.count()).toBe(0)
  })

  it('una cuenta de Spotify no puede entrar con contraseña y se borra confirmando el nombre', async () => {
    fakeSpotify()
    const agent = request.agent(app)
    await loginWithSpotify(agent)
    expect((await agent.delete('/api/users/me').send({ confirmUsername: 'otro' })).status).toBe(400)
    expect((await agent.delete('/api/users/me').send({ confirmUsername: 'ana_perez' })).status).toBe(204)
    expect(await prisma.user.count()).toBe(0)
  })
})
