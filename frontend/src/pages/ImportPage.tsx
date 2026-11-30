import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { api } from '../services/api'
import { errorText } from '../services/errors'
import type { ImportItem, NewPreference } from '../types/api'

const ERRORS: Record<string, string> = {
  CANCELLED: 'Cancelaste el acceso en Spotify. No se importó nada.',
  STATE: 'La conexión con Spotify caducó o no es válida. Vuelve a intentarlo.',
  SESSION: 'Tu sesión de MusicMatch se cerró. Entra de nuevo y repite la importación.',
  SPOTIFY_FORBIDDEN:
    'Spotify no permite esta cuenta en la app. El dueño de la app debe añadir tu correo de Spotify en "User Management" del panel de desarrolladores.',
  SPOTIFY_RATE_LIMIT: 'Spotify pide esperar un poco. Inténtalo en unos minutos.',
}

type Row = ImportItem & { key: number; selected: boolean }

export function ImportPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const errorCode = params.get('error')
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<string | null>(
    errorCode ? (ERRORS[errorCode] ?? 'No se pudo importar desde Spotify. Inténtalo de nuevo.') : null,
  )
  const [mode, setMode] = useState<'merge' | 'replace'>('merge')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (errorCode) return
    api
      .spotifyImport()
      .then((d) => setRows(d.items.map((item, key) => ({ ...item, key, selected: true }))))
      .catch((err) => setError(errorText(err)))
  }, [errorCode])

  const update = (key: number, patch: Partial<Row>) =>
    setRows((prev) => prev?.map((r) => (r.key === key ? ({ ...r, ...patch } as Row) : r)) ?? null)

  async function confirm() {
    if (!rows) return
    setSaving(true)
    setError(null)
    const items: NewPreference[] = rows
      .filter((r) => r.selected && r.name.trim())
      .map((r) =>
        r.type === 'TRACK'
          ? { type: 'TRACK', name: r.name, artistName: r.artistName, externalUrl: r.externalUrl }
          : { type: 'ARTIST', name: r.name, externalUrl: r.externalUrl },
      )
    try {
      await api.importPreferences(items, mode)
      await api.discardSpotifyImport()
      navigate('/gustos')
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  async function cancel() {
    await api.discardSpotifyImport().catch(() => {})
    navigate('/gustos')
  }

  if (error && !rows) {
    return (
      <section className="narrow">
        <h1>Importar desde Spotify</h1>
        <ErrorMessage error={error} />
        <p>
          <Link to="/gustos">Volver a mis gustos</Link>
        </p>
      </section>
    )
  }
  if (!rows) return <p className="muted">Cargando lo que trajimos de Spotify…</p>

  const selectedCount = rows.filter((r) => r.selected).length
  const section = (type: 'ARTIST' | 'TRACK') => rows.filter((r) => r.type === type)

  return (
    <section>
      <h1>Revisa tu importación</h1>
      <p className="muted">
        Esto es lo que más escuchas en Spotify. Desmarca lo que no quieras y corrige los nombres si hace falta. Nada se
        guarda hasta que pulses <strong>Guardar</strong>.
      </p>
      <ErrorMessage error={error} />

      <div className="two-columns">
        {(['ARTIST', 'TRACK'] as const).map((type) => (
          <section key={type} className="pref-section">
            <h2>{type === 'ARTIST' ? 'Artistas' : 'Canciones'}</h2>
            {section(type).length === 0 && <p className="muted">Spotify no devolvió nada.</p>}
            <ul className="pref-list">
              {section(type).map((r) => (
                <li key={r.key} className={r.selected ? '' : 'deselected'}>
                  <input
                    type="checkbox"
                    checked={r.selected}
                    onChange={(e) => update(r.key, { selected: e.target.checked })}
                    aria-label={`Incluir ${r.name}`}
                  />
                  <input
                    className="grow"
                    aria-label="Nombre"
                    value={r.name}
                    onChange={(e) => update(r.key, { name: e.target.value })}
                    disabled={!r.selected}
                  />
                  {r.type === 'TRACK' && (
                    <input
                      className="grow"
                      aria-label="Artista"
                      value={r.artistName}
                      onChange={(e) => update(r.key, { artistName: e.target.value })}
                      disabled={!r.selected}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <fieldset className="panel mode-picker">
        <legend>¿Qué hago con tu lista actual?</legend>
        <label>
          <input type="radio" name="mode" checked={mode === 'merge'} onChange={() => setMode('merge')} /> Añadir lo
          seleccionado a mi lista
        </label>
        <label>
          <input type="radio" name="mode" checked={mode === 'replace'} onChange={() => setMode('replace')} />{' '}
          Reemplazar mi lista por lo seleccionado
        </label>
      </fieldset>

      <div className="actions">
        <button type="button" onClick={confirm} disabled={saving || selectedCount === 0}>
          {saving ? 'Guardando…' : `Guardar ${selectedCount} elementos`}
        </button>
        <button type="button" className="button--secondary" onClick={cancel}>
          Descartar
        </button>
      </div>
    </section>
  )
}
