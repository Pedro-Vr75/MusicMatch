import { useState } from 'react'
import { useParams } from 'react-router'
import { Chat } from '../components/Chat'
import { ErrorMessage } from '../components/ErrorMessage'
import { JamPanel } from '../components/JamPanel'
import { MatchPanel } from '../components/MatchPanel'
import { Suggestions } from '../components/Suggestions'
import { useAuth } from '../hooks/auth-context'
import { useRoom } from '../hooks/useRoom'
import { api } from '../services/api'
import { errorText } from '../services/errors'

export function RoomPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const {
    room,
    setRoom,
    messages,
    suggestions,
    onlineIds,
    connected,
    error,
    loading,
    sendMessage,
    suggest,
    vote,
    shareJam,
  } = useRoom(id)
  const [copied, setCopied] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  if (loading) return <p className="muted">Cargando sala…</p>
  if (!room || !user) return <ErrorMessage error={error ?? 'Sala no encontrada'} />

  const isHost = room.hostId === user.id
  const disabled = !room.active

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(room!.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* el navegador no deja copiar: el código sigue visible */
    }
  }

  async function close() {
    setActionError(null)
    try {
      await api.closeRoom(room!.id)
      setRoom({ ...room!, active: false })
    } catch (err) {
      setActionError(errorText(err))
    }
  }

  return (
    <section>
      <div className="room-header">
        <div>
          <h1>{room.name}</h1>
          <p className="muted">
            Código:{' '}
            <button type="button" className="code-chip" onClick={copyCode} title="Copiar código">
              {room.code}
            </button>{' '}
            {copied && <span className="success">¡Copiado!</span>}
            {!connected && <span className="error"> · Reconectando…</span>}
            {!room.active && <span className="error"> · Sala cerrada</span>}
          </p>
        </div>
        {isHost && room.active && (
          <button type="button" className="button--secondary" onClick={close}>
            Cerrar sala
          </button>
        )}
      </div>
      <ErrorMessage error={error ?? actionError} />

      <ul className="members" aria-label="Participantes">
        {room.members.map((m) => (
          <li key={m.id}>
            <span className={onlineIds.includes(m.id) ? 'dot dot--on' : 'dot'} aria-hidden="true" />
            {m.id === user.id ? `${m.username} (tú)` : m.username}
            {m.id === room.hostId && <span className="muted small"> · anfitrión</span>}
            {m.spotifyPremium && <span className="badge">Premium</span>}
            <span className="sr-only">{onlineIds.includes(m.id) ? ' conectado' : ' desconectado'}</span>
          </li>
        ))}
      </ul>

      <div className="room-grid">
        <div className="room-col">
          <MatchPanel roomId={room.id} memberCount={room.members.length} />
          <Suggestions suggestions={suggestions} meId={user.id} disabled={disabled} onSuggest={suggest} onVote={vote} />
        </div>
        <div className="room-col">
          <Chat messages={messages} meId={user.id} disabled={disabled} onSend={sendMessage} />
          <JamPanel jam={room.jam} meId={user.id} members={room.members} disabled={disabled} onShare={shareJam} />
        </div>
      </div>
    </section>
  )
}
