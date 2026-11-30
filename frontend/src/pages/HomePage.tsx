import { Link } from 'react-router'
import { SpotifyButton } from '../components/SpotifyButton'
import { useAuth } from '../hooks/auth-context'
import { useSpotifyEnabled } from '../hooks/useSpotifyEnabled'

export function HomePage() {
  const { user } = useAuth()
  const spotifyEnabled = useSpotifyEnabled()

  if (!user) {
    return (
      <section className="hero">
        <h1>¿Cuánto se parecen vuestros gustos musicales?</h1>
        <p>
          Entra con Spotify, crea una sala o únete con un código y descubre qué porcentaje de Match musical tenéis según
          vuestras canciones favoritas y lo que más escucháis. En la sala podéis chatear, proponer canciones y compartir
          una Jam de Spotify.
        </p>
        <div className="actions">
          {spotifyEnabled ? (
            <>
              <SpotifyButton />
              <Link className="button button--secondary" to="/login">
                Entrar con correo
              </Link>
            </>
          ) : (
            <>
              <Link className="button" to="/registro">
                Crear cuenta
              </Link>
              <Link className="button button--secondary" to="/login">
                Ya tengo cuenta
              </Link>
            </>
          )}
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
