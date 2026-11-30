import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { Notice } from '../components/Notice'
import { SpotifyButton } from '../components/SpotifyButton'
import { errorText } from '../services/errors'
import { spotifyErrorText } from '../services/spotifyMessages'
import { useAuth } from '../hooks/auth-context'
import { useSpotifyEnabled } from '../hooks/useSpotifyEnabled'
import { api } from '../services/api'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const spotifyEnabled = useSpotifyEnabled()
  const [showEmail, setShowEmail] = useState(false)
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
      <Notice kind="error">{spotifyErrorText(params.get('spotifyError'))}</Notice>

      {spotifyEnabled && (
        <div className="spotify-login">
          <p className="muted">
            Entra con tu cuenta de Spotify y leeremos automáticamente tus canciones favoritas, lo que más escuchas y lo
            último que oíste para calcular el Match.
          </p>
          <SpotifyButton />
          {!showEmail && (
            <button type="button" className="link-button" onClick={() => setShowEmail(true)}>
              {isRegister ? 'Prefiero crear la cuenta con correo' : 'Entrar con correo y contraseña'}
            </button>
          )}
        </div>
      )}

      {(spotifyEnabled === false || showEmail) && (
      <>
      {spotifyEnabled && <p className="divider"><span>o con correo</span></p>}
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
      </>
      )}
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
