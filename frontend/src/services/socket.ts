import { io, type Socket } from 'socket.io-client'

/** Respuesta del servidor a cada evento (el "ack" de Socket.IO). */
export type Ack<T = unknown> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } }

let socket: Socket | null = null

/**
 * Conexión única de Socket.IO. Va al mismo origen (Vite la reenvía al backend)
 * y el navegador envía la cookie de sesión automáticamente.
 */
export function getSocket() {
  if (!socket) {
    socket = io({ withCredentials: true, autoConnect: false })
  }
  if (!socket.connected) socket.connect()
  return socket
}

export function closeSocket() {
  socket?.disconnect()
  socket = null
}

/** Emite un evento y espera la respuesta. Lanza un Error con el mensaje del servidor si falla. */
export async function emitAck<T = unknown>(event: string, payload: unknown): Promise<T> {
  const res = (await getSocket().timeout(8000).emitWithAck(event, payload)) as Ack<T>
  if (!res.ok) throw new Error(res.error.message)
  return res.data
}
