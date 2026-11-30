import { useEffect, useState } from 'react'
import { api } from '../services/api'
import type { TimeRange } from '../types/api'

const RANGES: { value: TimeRange; label: string }[] = [
  { value: 'short_term', label: 'Últimas 4 semanas' },
  { value: 'medium_term', label: 'Últimos 6 meses' },
  { value: 'long_term', label: 'Último año' },
]

/** Botón para importar favoritos de Spotify. Solo aparece si la integración está activada. */
export function SpotifyImportCard() {
  const [enabled, setEnabled] = useState(false)
  const [range, setRange] = useState<TimeRange>('medium_term')

  useEffect(() => {
    api
      .spotifyStatus()
      .then((s) => setEnabled(s.enabled))
      .catch(() => setEnabled(false))
  }, [])

  if (!enabled) return null

  return (
    <section className="panel spotify-card">
      <div>
        <h2>Importar desde Spotify</h2>
        <p className="muted small">
          Traemos tus 20 artistas y 20 canciones más escuchados. Antes de guardar nada podrás quitar o editar lo que
          quieras. No guardamos tu acceso a Spotify.
        </p>
      </div>
      <div className="inline-form">
        <select aria-label="Periodo" value={range} onChange={(e) => setRange(e.target.value as TimeRange)}>
          {RANGES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        {/* Navegación completa: el navegador va a Spotify y vuelve a /gustos/importar */}
        <a className="button button--spotify" href={api.spotifyAuthUrl(range)}>
          Conectar con Spotify
        </a>
      </div>
    </section>
  )
}
