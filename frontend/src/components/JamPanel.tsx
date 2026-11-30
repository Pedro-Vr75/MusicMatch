import { useState, type FormEvent } from 'react'
import { errorText } from '../services/errors'
import type { JamLink, JamMode } from '../types/api'

const REQUIREMENTS: Record<JamMode, string> = {
  REMOTE: 'Cada uno en su casa: ambos participantes necesitan Spotify Premium para unirse a una Jam remota.',
  PRESENTIAL:
    'Juntos en el mismo sitio: el anfitrión necesita Premium. Los invitados con Spotify Free pueden unirse según las condiciones de Spotify.',
}

type Props = {
  jam: JamLink | null
  meId: string
  disabled: boolean
  onShare: (url: string, mode: JamMode) => Promise<unknown>
}

/**
 * Compartir una Jam de Spotify. MusicMatch no crea la Jam ni reproduce música:
 * el anfitrión la inicia en la app de Spotify, copia el enlace de invitación y lo pega aquí.
 */
export function JamPanel({ jam, meId, disabled, onShare }: Props) {
  const [mode, setMode] = useState<JamMode>('REMOTE')
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      await onShare(url, mode)
      setUrl('')
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <section className="panel">
      <h2>Escuchar juntos (Spotify Jam)</h2>

      {jam && (
        <div className="jam-current">
          <p>
            <strong>{jam.createdBy.id === meId ? 'Compartiste' : `${jam.createdBy.username} compartió`}</strong> una Jam{' '}
            {jam.mode === 'REMOTE' ? 'remota' : 'presencial'}.
          </p>
          <a className="button button--spotify" href={jam.url} target="_blank" rel="noopener noreferrer">
            Abrir en Spotify
          </a>
          <p className="muted small">{REQUIREMENTS[jam.mode]}</p>
        </div>
      )}

      <div className="segmented" role="radiogroup" aria-label="Modalidad">
        {(['REMOTE', 'PRESENTIAL'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            className={mode === m ? 'on' : ''}
            onClick={() => setMode(m)}
          >
            {m === 'REMOTE' ? 'Remota' : 'Presencial'}
          </button>
        ))}
      </div>
      <p className="notice small">{REQUIREMENTS[mode]}</p>

      <ol className="small steps">
        <li>Abre Spotify, pon una canción y toca el icono de dispositivos o el menú «⋯».</li>
        <li>Elige «Iniciar una Jam» y luego «Invitar» → «Copiar enlace».</li>
        <li>Pega el enlace aquí y compártelo con la sala.</li>
      </ol>
      <p className="muted small">Los nombres de los botones pueden variar según tu versión de Spotify.</p>

      <form onSubmit={submit} className="inline-form">
        <input
          type="url"
          aria-label="Enlace de invitación de la Jam"
          placeholder="https://spotify.link/…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>
          Compartir en la sala
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="muted small">La reproducción la gestiona Spotify. MusicMatch no reproduce audio.</p>
    </section>
  )
}
