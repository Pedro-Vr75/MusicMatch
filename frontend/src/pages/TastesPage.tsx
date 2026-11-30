import { useCallback, useEffect, useState } from 'react'
import { ErrorMessage } from '../components/ErrorMessage'
import { errorText } from '../services/errors'
import { PreferenceList } from '../components/PreferenceList'
import { SpotifyImportCard } from '../components/SpotifyImportCard'
import { api } from '../services/api'
import type { Preference } from '../types/api'

export function TastesPage() {
  const [items, setItems] = useState<Preference[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const res = await api.listPreferences()
    setItems(res.items)
  }, [])

  useEffect(() => {
    reload()
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false))
  }, [reload])

  /** Ejecuta una acción, muestra el error si falla y recarga la lista. */
  const run = async (action: () => Promise<unknown>) => {
    setError(null)
    try {
      await action()
      await reload()
    } catch (err) {
      setError(errorText(err))
      throw err
    }
  }
  // Los formularios no necesitan el error: ya se muestra arriba.
  const safe = (action: () => Promise<unknown>) => run(action).catch(() => {})

  if (loading) return <p className="muted">Cargando…</p>

  const artists = items.filter((i) => i.type === 'ARTIST')
  const tracks = items.filter((i) => i.type === 'TRACK')

  return (
    <section>
      <h1>Mis gustos</h1>
      <p className="muted">
        Esta lista es la que se usa para calcular el Match con tus amigos. Puedes cambiarla cuando quieras.
      </p>
      <ErrorMessage error={error} />
      <SpotifyImportCard />

      <div className="two-columns">
        <PreferenceList
          type="ARTIST"
          items={artists}
          onAdd={(name) => safe(() => api.addPreference({ type: 'ARTIST', name }))}
          onUpdate={(id, name) => safe(() => api.updatePreference(id, { name }))}
          onDelete={(id) => safe(() => api.deletePreference(id))}
        />
        <PreferenceList
          type="TRACK"
          items={tracks}
          onAdd={(name, artistName) => safe(() => api.addPreference({ type: 'TRACK', name, artistName }))}
          onUpdate={(id, name, artistName) => safe(() => api.updatePreference(id, { name, artistName }))}
          onDelete={(id) => safe(() => api.deletePreference(id))}
        />
      </div>
    </section>
  )
}
