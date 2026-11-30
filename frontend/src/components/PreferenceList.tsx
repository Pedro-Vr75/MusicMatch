import { useState, type FormEvent } from 'react'
import type { Preference, PreferenceType } from '../types/api'

type Props = {
  type: PreferenceType
  items: Preference[]
  onAdd: (name: string, artistName: string) => Promise<void>
  onUpdate: (id: string, name: string, artistName: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

/** Lista editable de artistas o de canciones. */
export function PreferenceList({ type, items, onAdd, onUpdate, onDelete }: Props) {
  const isTrack = type === 'TRACK'
  const [name, setName] = useState('')
  const [artistName, setArtistName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  async function submitNew(e: FormEvent) {
    e.preventDefault()
    await onAdd(name, artistName)
    setName('')
    setArtistName('')
  }

  return (
    <section className="pref-section">
      <h2>
        {isTrack ? 'Canciones' : 'Artistas'} <span className="muted">({items.length})</span>
      </h2>

      <form onSubmit={submitNew} className="inline-form">
        <input
          aria-label={isTrack ? 'Título de la canción' : 'Nombre del artista'}
          placeholder={isTrack ? 'Título' : 'Artista'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={isTrack ? 200 : 120}
        />
        {isTrack && (
          <input
            aria-label="Artista de la canción"
            placeholder="Artista"
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            required
            maxLength={120}
          />
        )}
        <button type="submit">Añadir</button>
      </form>

      {items.length === 0 ? (
        <p className="muted">Todavía no hay nada aquí.</p>
      ) : (
        <ul className="pref-list">
          {items.map((item) =>
            editingId === item.id ? (
              <EditRow
                key={item.id}
                item={item}
                onCancel={() => setEditingId(null)}
                onSave={async (n, a) => {
                  await onUpdate(item.id, n, a)
                  setEditingId(null)
                }}
              />
            ) : (
              <li key={item.id}>
                <span>
                  {item.name}
                  {item.artistName && <span className="muted"> — {item.artistName}</span>}
                  {item.source === 'SPOTIFY' && <span className="badge">Spotify</span>}
                </span>
                <span className="row-actions">
                  <button type="button" className="link-button" onClick={() => setEditingId(item.id)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="link-button link-button--danger"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Quitar ${item.name}`}
                  >
                    Quitar
                  </button>
                </span>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}

function EditRow({
  item,
  onSave,
  onCancel,
}: {
  item: Preference
  onSave: (name: string, artistName: string) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(item.name)
  const [artistName, setArtistName] = useState(item.artistName ?? '')
  return (
    <li>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault()
          void onSave(name, artistName)
        }}
      >
        <input aria-label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
        {item.type === 'TRACK' && (
          <input aria-label="Artista" value={artistName} onChange={(e) => setArtistName(e.target.value)} required />
        )}
        <button type="submit">Guardar</button>
        <button type="button" className="button--secondary" onClick={onCancel}>
          Cancelar
        </button>
      </form>
    </li>
  )
}
