import { useEffect, useState } from 'react'

/** Aviso cuando el dispositivo se queda sin conexión. La app se abre, pero no puede guardar ni chatear. */
export function OfflineBanner() {
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  if (online) return null
  return (
    <div className="offline-banner" role="status">
      Sin conexión: puedes ver la app, pero no guardar cambios ni chatear hasta que vuelva internet.
    </div>
  )
}
