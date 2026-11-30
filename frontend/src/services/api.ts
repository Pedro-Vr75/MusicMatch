export type HealthResponse = {
  status: 'ok'
  app: string
}

/** Pregunta al backend si está vivo. Lanza un error si no responde bien. */
export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch('/api/health')
  if (!res.ok) {
    throw new Error(`El backend respondió ${res.status}`)
  }
  return res.json() as Promise<HealthResponse>
}
