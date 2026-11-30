import { api } from '../services/api'

/** Botón verde de Spotify. Es un enlace normal: el navegador va a Spotify y vuelve. */
export function SpotifyButton({
  returnTo = '/salas',
  children = 'Entrar con Spotify',
}: {
  returnTo?: '/salas' | '/gustos'
  children?: string
}) {
  return (
    <a className="button button--spotify button--big" href={api.spotifyLoginUrl(returnTo)}>
      <SpotifyLogo /> {children}
    </a>
  )
}

function SpotifyLogo() {
  return (
    <svg className="spotify-logo" viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path
        d="M6.5 9.3c3.6-1 7.9-.7 11 1.1M7 12.4c3-.8 6.4-.5 9 1M7.6 15.3c2.4-.6 5-.4 7.1.8"
        stroke="#1db954"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
