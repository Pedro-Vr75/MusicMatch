import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { errorText } from '../services/errors'
import { useAuth } from '../hooks/auth-context'
import { api } from '../services/api'

export function ProfilePage() {
  const { user, setUser, logout } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState(user?.username ?? '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)

  if (!user) return null

  async function onSave(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    try {
      const res = await api.updateMe({ username })
      setUser(res.user)
      setSaved(true)
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function onDelete(e: FormEvent) {
    e.preventDefault()
    setDeleteError(null)
    try {
      await api.deleteMe(user!.hasPassword ? { password: deleteConfirm } : { confirmUsername: deleteConfirm })
      setUser(null)
      navigate('/', { replace: true })
    } catch (err) {
      setDeleteError(errorText(err))
    }
  }

  return (
    <section className="narrow">
      <h1>Mi perfil</h1>
      <p className="muted">
        {user.email ?? 'Cuenta creada con Spotify'}
        {user.spotifyLinked && user.email && ' · Spotify vinculado'}
      </p>

      <form onSubmit={onSave} className="form">
        <label>
          Nombre de usuario
          <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={30} />
        </label>
        <ErrorMessage error={error} />
        {saved && <p className="success">Guardado</p>}
        <button type="submit">Guardar</button>
      </form>

      <button
        type="button"
        className="button--secondary"
        onClick={async () => {
          await logout()
          navigate('/', { replace: true })
        }}
      >
        Cerrar sesión
      </button>

      <details className="danger-zone">
        <summary>Eliminar mi cuenta</summary>
        <p>Se borrarán tu cuenta, tus gustos y tus sesiones. No se puede deshacer. Tu cuenta de Spotify no se toca.</p>
        <form onSubmit={onDelete} className="form">
          <label>
            {user.hasPassword ? 'Escribe tu contraseña para confirmar' : `Escribe tu nombre de usuario (${user.username}) para confirmar`}
            <input
              type={user.hasPassword ? 'password' : 'text'}
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              autoComplete={user.hasPassword ? 'current-password' : 'off'}
              required
            />
          </label>
          <ErrorMessage error={deleteError} />
          <button type="submit" className="button--danger">
            Eliminar definitivamente
          </button>
        </form>
      </details>
    </section>
  )
}
