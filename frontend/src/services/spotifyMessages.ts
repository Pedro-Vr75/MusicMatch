/** Textos para los avisos que llegan en la URL al volver de Spotify. */
const ERRORS: Record<string, string> = {
  CANCELLED: 'Cancelaste el acceso en Spotify.',
  STATE: 'La conexión con Spotify caducó o no es válida. Vuelve a intentarlo.',
  SPOTIFY_FORBIDDEN:
    'Spotify no permite esta cuenta todavía. El dueño de la app debe añadir tu correo de Spotify en "User Management" del panel de desarrolladores de Spotify (máximo 5 personas).',
  SPOTIFY_RATE_LIMIT: 'Spotify pide esperar un poco. Inténtalo en unos minutos.',
  SPOTIFY_ALREADY_LINKED: 'Ese Spotify ya está vinculado a otra cuenta de MusicMatch.',
  SPOTIFY_UNAVAILABLE: 'No se pudo contactar con Spotify. Revisa tu conexión e inténtalo de nuevo.',
}

export function spotifyErrorText(code: string | null) {
  if (!code) return null
  return ERRORS[code] ?? 'No se pudo conectar con Spotify. Inténtalo de nuevo.'
}

/** Mensaje de éxito: "Trajimos 40 artistas y 120 canciones de tu Spotify." */
export function spotifySuccessText(params: URLSearchParams) {
  const kind = params.get('spotify')
  if (!kind) return null
  const artists = params.get('artists') ?? '0'
  const tracks = params.get('tracks') ?? '0'
  const summary = `${artists} artistas y ${tracks} canciones`
  return kind === 'welcome'
    ? `¡Bienvenido! Leímos ${summary} de tu Spotify (favoritas, lo más escuchado y lo último que oíste). Ya puedes crear una sala o unirte con un código.`
    : `Listo: tus gustos se actualizaron con ${summary} de tu Spotify.`
}
