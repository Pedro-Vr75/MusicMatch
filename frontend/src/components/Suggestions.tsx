import { useState, type FormEvent } from 'react'
import { errorText } from '../services/errors'
import type { Suggestion } from '../types/api'

type Props = {
  suggestions: Suggestion[]
  meId: string
  disabled: boolean
  onSuggest: (input: { title: string; artist: string; externalUrl?: string }) => Promise<unknown>
  onVote: (suggestionId: string, vote: boolean) => Promise<unknown>
}

export function Suggestions({ suggestions, meId, disabled, onSuggest, onVote }: Props) {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [link, setLink] = useState('')
  const [error, setError] = useState<string | null>(null)

  const sorted = [...suggestions].sort(
    (a, b) => b.voterIds.length - a.voterIds.length || a.createdAt.localeCompare(b.createdAt),
  )

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      await onSuggest({ title, artist, externalUrl: link.trim() || undefined })
      setTitle('')
      setArtist('')
      setLink('')
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function toggle(s: Suggestion) {
    setError(null)
    try {
      await onVote(s.id, !s.voterIds.includes(meId))
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <section className="panel">
      <h2>Canciones propuestas</h2>
      <form onSubmit={submit} className="inline-form">
        <input aria-label="Título" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} disabled={disabled} />
        <input aria-label="Artista" placeholder="Artista" value={artist} onChange={(e) => setArtist(e.target.value)} required maxLength={120} disabled={disabled} />
        <input
          aria-label="Enlace (opcional)"
          placeholder="Enlace https:// (opcional)"
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>
          Proponer
        </button>
      </form>
      {error && <p className="error">{error}</p>}

      {sorted.length === 0 ? (
        <p className="muted">Nadie ha propuesto nada todavía.</p>
      ) : (
        <ul className="pref-list">
          {sorted.map((s) => {
            const voted = s.voterIds.includes(meId)
            return (
              <li key={s.id}>
                <span>
                  {s.externalUrl ? (
                    <a href={s.externalUrl} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                  ) : (
                    s.title
                  )}
                  <span className="muted"> — {s.artist}</span>
                  <span className="muted small"> · propuesta por {s.user.id === meId ? 'ti' : s.user.username}</span>
                </span>
                <button
                  type="button"
                  className={voted ? 'vote vote--on' : 'vote'}
                  onClick={() => toggle(s)}
                  disabled={disabled}
                  aria-pressed={voted}
                  aria-label={`${voted ? 'Quitar voto a' : 'Votar'} ${s.title}`}
                >
                  ▲ {s.voterIds.length}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
