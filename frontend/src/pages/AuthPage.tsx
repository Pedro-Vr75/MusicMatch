import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { errorText } from '../services/errors'
import { useAuth } from '../hooks/auth-context'
import { api } from '../services/api'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const isRegister = mode === 'register'
  const goTo = (location.state as { from?: string } | null)?.from ?? (isRegister ? '/gustos' : '/')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const { user } = isRegister
        ? await api.register({ username, email, password })
        : await api.login({ email, password })
      setUser(user)
      navigate(goTo, { replace: true })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="narrow">
      <h1>{isRegister ? 'Crear cuenta' : 'Entrar'}</h1>
      <form onSubmit={onSubmit} className="form">
        {isRegister && (
          <label>
            Nombre de usuario
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9_]+"
              title="Letras, números o guion bajo"
            />
          </label>
        )}
        <label>
          Correo
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={isRegister ? 8 : 1}
          />
        </label>
        <ErrorMessage error={error} />
        <button type="submit" disabled={busy}>
          {busy ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Entrar'}
        </button>
      </form>
      <p className="muted">
        {isRegister ? (
          <>
            ¿Ya tienes cuenta? <Link to="/login">Entra</Link>
          </>
        ) : (
          <>
            ¿No tienes cuenta? <Link to="/registro">Créala</Link>
          </>
        )}
      </p>
    </section>
  )
}
