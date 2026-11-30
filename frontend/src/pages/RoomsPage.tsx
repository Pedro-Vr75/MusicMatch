import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { Notice } from '../components/Notice'
import { api } from '../services/api'
import { errorText } from '../services/errors'
import { spotifyErrorText, spotifySuccessText } from '../services/spotifyMessages'
import type { RoomSummary } from '../types/api'

export function RoomsPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [rooms, setRooms] = useState<RoomSummary[] | null>(null)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .listRooms()
      .then((r) => setRooms(r.rooms))
      .catch((err) => setError(errorText(err)))
  }, [])

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const { room } = await api.createRoom(name.trim() || undefined)
      navigate(`/salas/${room.id}`)
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function onJoin(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const { room } = await api.joinRoom(code)
      navigate(`/salas/${room.id}`)
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <section>
      <h1>Salas</h1>
      <Notice kind="success">{spotifySuccessText(params)}</Notice>
      <Notice kind="error">{spotifyErrorText(params.get('spotifyError'))}</Notice>
      <ErrorMessage error={error} />

      <div className="two-columns">
        <form onSubmit={onJoin} className="panel form">
          <h2>Unirme con un código</h2>
          <label>
            Código de 8 caracteres
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="K7M2QX9P"
              maxLength={8}
              minLength={8}
              required
              autoCapitalize="characters"
              autoComplete="off"
              className="code-input"
            />
          </label>
          <button type="submit">Entrar</button>
        </form>

        <form onSubmit={onCreate} className="panel form">
          <h2>Crear una sala</h2>
          <label>
            Nombre (opcional)
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Viernes de reguetón" />
          </label>
          <button type="submit">Crear sala</button>
        </form>
      </div>

      <h2 className="section-title">Mis salas</h2>
      {rooms === null ? (
        <p className="muted">Cargando…</p>
      ) : rooms.length === 0 ? (
        <p className="muted">Aún no estás en ninguna sala.</p>
      ) : (
        <ul className="room-list">
          {rooms.map((r) => (
            <li key={r.id}>
              <Link to={`/salas/${r.id}`}>{r.name}</Link>
              <span className="muted">
                {r.memberCount} {r.memberCount === 1 ? 'persona' : 'personas'}
                {r.isHost && ' · anfitrión'}
                {!r.active && ' · cerrada'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
