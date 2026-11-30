import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../services/api'
import { errorText } from '../services/errors'
import type { MemberMatch } from '../types/api'

/** Muestra el Match con cada uno de los demás miembros de la sala. */
export function MatchPanel({ roomId, memberCount }: { roomId: string; memberCount: number }) {
  const [matches, setMatches] = useState<MemberMatch[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Se recalcula cuando entra alguien nuevo.
  useEffect(() => {
    api
      .roomMatch(roomId)
      .then((r) => setMatches(r.matches))
      .catch((err) => setError(errorText(err)))
  }, [roomId, memberCount])

  return (
    <section className="panel">
      <h2>Match</h2>
      {error && <p className="error">{error}</p>}
      {matches === null ? (
        <p className="muted">Calculando…</p>
      ) : matches.length === 0 ? (
        <p className="muted">Comparte el código de la sala para que entre tu amigo.</p>
      ) : (
        matches.map(({ user, result }) => (
          <div key={user.id} className="match">
            <div className="match-score">
              <span className="match-number">{result.score === null ? '—' : `${Math.round(result.score)}%`}</span>
              <span>con {user.username}</span>
            </div>
            {result.score !== null && (
              <div className="meter" aria-hidden="true">
                <div style={{ width: `${result.score}%` }} />
              </div>
            )}
            <SharedList title="Artistas en común" items={result.artists.shared} />
            <SharedList title="Canciones en común" items={result.tracks.shared} />
            <p className="muted small">
              {result.method} Es una estimación de MusicMatch, no una métrica de Spotify.{' '}
              <Link to="/gustos">Editar mis gustos</Link>
            </p>
          </div>
        ))
      )}
    </section>
  )
}

function SharedList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <p className="small">
      <strong>{title}:</strong> {items.join(', ')}
    </p>
  )
}
