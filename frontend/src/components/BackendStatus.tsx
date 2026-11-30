import { useEffect, useState } from 'react'
import { getHealth, type HealthResponse } from '../services/api'

type State =
  | { kind: 'loading' }
  | { kind: 'ok'; data: HealthResponse }
  | { kind: 'error'; message: string }

export function BackendStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    getHealth()
      .then((data) => setState({ kind: 'ok', data }))
      .catch((err: unknown) =>
        setState({ kind: 'error', message: err instanceof Error ? err.message : String(err) }),
      )
  }, [])

  if (state.kind === 'loading') {
    return <p className="status">Comprobando el backend…</p>
  }
  if (state.kind === 'error') {
    return (
      <p className="status status--error">
        Backend no disponible ({state.message})
      </p>
    )
  }
  return (
    <p className="status status--ok">Backend conectado: {state.data.app}</p>
  )
}
