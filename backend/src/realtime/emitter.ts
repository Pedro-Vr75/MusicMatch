import type { Server } from 'socket.io'

// Guarda el servidor Socket.IO para que las rutas REST también puedan avisar
// a la sala en tiempo real (por ejemplo, cuando alguien entra con el código).
// En las pruebas de la API no hay servidor y estas funciones no hacen nada.
let io: Server | null = null

export function setIO(server: Server | null) {
  io = server
}

export const roomChannel = (roomId: string) => `room:${roomId}`
export const sessionChannel = (sessionId: string) => `session:${sessionId}`
export const userChannel = (userId: string) => `user:${userId}`

export function emitToRoom(roomId: string, event: string, payload: unknown) {
  io?.to(roomChannel(roomId)).emit(event, payload)
}

/** Desconecta los sockets de una sesión (al cerrar sesión). */
export function disconnectSession(sessionId: string) {
  io?.in(sessionChannel(sessionId)).disconnectSockets(true)
}

/** Desconecta todos los sockets de un usuario (al eliminar la cuenta). */
export function disconnectUser(userId: string) {
  io?.in(userChannel(userId)).disconnectSockets(true)
}
