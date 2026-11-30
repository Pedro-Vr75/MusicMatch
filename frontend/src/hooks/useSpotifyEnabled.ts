import { useEffect, useState } from 'react'
import { api } from '../services/api'

/** ¿Está activado "Entrar con Spotify" en el backend? (null mientras se consulta) */
export function useSpotifyEnabled() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  useEffect(() => {
    api
      .spotifyStatus()
      .then((s) => setEnabled(s.enabled))
      .catch(() => setEnabled(false))
  }, [])
  return enabled
}
