import { Link } from 'react-router'
import { useAuth } from '../hooks/auth-context'

export function HomePage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <section className="hero">
        <h1>¿Cuánto se parecen vuestros gustos musicales?</h1>
        <p>
          Elige tus artistas y canciones favoritos, compáralos con un amigo y abrid una sala para
          chatear, proponer canciones y compartir una Jam de Spotify.
        </p>
        <p className="muted">No necesitas Spotify para usar MusicMatch.</p>
        <div className="actions">
          <Link className="button" to="/registro">
            Crear cuenta
          </Link>
          <Link className="button button--secondary" to="/login">
            Ya tengo cuenta
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h1>Hola, {user.username}</h1>
      <div className="cards">
        <Link className="card" to="/salas">
          <h2>Salas</h2>
          <p>Crea una sala o entra con un código para hacer Match, chatear y votar canciones.</p>
        </Link>
        <Link className="card" to="/gustos">
          <h2>Mis gustos</h2>
          <p>Añade o edita tus artistas y canciones favoritos.</p>
        </Link>
      </div>
    </section>
  )
}
