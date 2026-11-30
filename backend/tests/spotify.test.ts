import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { config } from '../src/config.js'
import { setSpotifyFetch } from '../src/services/spotify.js'
import { app, resetDb, signUp } from './helpers.js'

beforeEach(resetDb)
afterEach(() => {
  config.SPOTIFY_ENABLED = false
  setSpotifyFetch((...args) => fetch(...args))
})

function enableSpotify() {
  config.SPOTIFY_ENABLED = true
  config.SPOTIFY_CLIENT_ID = 'client-de-prueba'
}

/** Simula las respuestas de Spotify sin salir a internet. */
function fakeSpotify(overrides: { topStatus?: number } = {}) {
  const calls: string[] = []
  setSpotifyFetch(async (input) => {
    const url = String(input)
    calls.push(url)
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    if (url.includes('/api/token')) return json({ access_token: 'token', token_type: 'Bearer', expires_in: 3600 })
    if (overrides.topStatus) return json({ error: { status: overrides.topStatus } }, overrides.topStatus)
    if (url.includes('/me/top/artists'))
      return json({ items: [{ name: 'Karol G', external_urls: { spotify: 'https://open.spotify.com/artist/1' } }] })
    if (url.includes('/me/top/tracks'))
      return json({
        items: [{ name: 'Provenza', artists: [{ name: 'Karol G' }], external_urls: { spotify: 'https://open.spotify.com/track/2' } }],
      })
    return json({}, 404)
  })
  return calls
}

/** Recorre el flujo hasta Spotify y devuelve la cookie y el state que Spotify nos devolvería. */
async function startAuth(agent: Awaited<ReturnType<typeof signUp>>['agent']) {
  const res = await agent.get('/api/spotify/auth?range=short_term')
  expect(res.status).toBe(302)
  const location = new URL(res.headers.location)
  return { location, state: location.searchParams.get('state')! }
}

describe('Spotify', () => {
  it('desactivado: status dice false y las rutas no existen', async () => {
    const { agent } = await signUp('ana')
    expect((await request(app).get('/api/spotify/status')).body).toEqual({ enabled: false })
    expect((await agent.get('/api/spotify/auth')).status).toBe(404)
  })

  it('redirige a Spotify con PKCE, state y solo el permiso user-top-read', async () => {
    enableSpotify()
    const { agent } = await signUp('ana')
    const { location } = await startAuth(agent)
    expect(location.origin).toBe('https://accounts.spotify.com')
    expect(location.searchParams.get('scope')).toBe('user-top-read')
    expect(location.searchParams.get('code_challenge_method')).toBe('S256')
    expect(location.searchParams.get('client_id')).toBe('client-de-prueba')
  })

  it('callback correcto: crea un borrador editable y no guarda tokens', async () => {
    enableSpotify()
    const calls = fakeSpotify()
    const { agent } = await signUp('ana')
    const { state } = await startAuth(agent)

    const cb = await agent.get(`/api/spotify/callback?code=abc&state=${state}`)
    expect(cb.status).toBe(302)
    expect(cb.headers.location).toBe('/gustos/importar')
    expect(calls.some((c) => c.includes('time_range=short_term'))).toBe(true)

    const draft = await agent.get('/api/spotify/import')
    expect(draft.status).toBe(200)
    expect(draft.body.items).toEqual([
      { type: 'ARTIST', name: 'Karol G', externalUrl: 'https://open.spotify.com/artist/1' },
      { type: 'TRACK', name: 'Provenza', artistName: 'Karol G', externalUrl: 'https://open.spotify.com/track/2' },
    ])
    expect(JSON.stringify(draft.body)).not.toContain('token')

    // Los gustos no cambian hasta que el usuario confirma
    expect((await agent.get('/api/preferences')).body.items).toHaveLength(0)

    expect((await agent.delete('/api/spotify/import')).status).toBe(204)
    expect((await agent.get('/api/spotify/import')).status).toBe(404)
  })

  it('rechaza un state que no coincide', async () => {
    enableSpotify()
    fakeSpotify()
    const { agent } = await signUp('ana')
    await startAuth(agent)
    const cb = await agent.get('/api/spotify/callback?code=abc&state=otro')
    expect(cb.headers.location).toBe('/gustos/importar?error=STATE')
  })

  it('si el usuario cancela en Spotify vuelve con un aviso', async () => {
    enableSpotify()
    const { agent } = await signUp('ana')
    await startAuth(agent)
    const cb = await agent.get('/api/spotify/callback?error=access_denied&state=x')
    expect(cb.headers.location).toBe('/gustos/importar?error=CANCELLED')
  })

  it('cuenta no añadida en User Management (403) da un error claro', async () => {
    enableSpotify()
    fakeSpotify({ topStatus: 403 })
    const { agent } = await signUp('ana')
    const { state } = await startAuth(agent)
    const cb = await agent.get(`/api/spotify/callback?code=abc&state=${state}`)
    expect(cb.headers.location).toBe('/gustos/importar?error=SPOTIFY_FORBIDDEN')
  })
})
