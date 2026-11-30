import { useAuth } from '../hooks/auth-context'
import { useSpotifyEnabled } from '../hooks/useSpotifyEnabled'
import { SpotifyButton } from './SpotifyButton'

/** En "Mis gustos": vincular Spotify o volver a leer los datos. */
export function SpotifySyncCard() {
  const enabled = useSpotifyEnabled()
  const { user } = useAuth()
  if (!enabled || !user) return null

  const last = user.spotifySyncedAt ? new Date(user.spotifySyncedAt).toLocaleString() : null

  return (
    <section className="panel spotify-card">
      <div>
        <h2>{user.spotifyLinked ? 'Tus datos de Spotify' : 'Conecta tu Spotify'}</h2>
        <p className="muted small">
          {user.spotifyLinked
            ? `Leemos tus favoritas, lo más escuchado y lo último que oíste.${last ? ` Última actualización: ${last}.` : ''} Al actualizar se reemplaza lo que vino de Spotify; lo que añadiste a mano se queda.`
            : 'Conecta Spotify para llenar tu lista automáticamente con tus favoritas, lo más escuchado y lo último que oíste.'}
        </p>
      </div>
      <SpotifyButton returnTo="/gustos">{user.spotifyLinked ? 'Actualizar desde Spotify' : 'Conectar Spotify'}</SpotifyButton>
    </section>
  )
}
