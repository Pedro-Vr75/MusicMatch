// Error "esperado" que el manejador de errores convierte en una respuesta JSON:
// { "error": { "code": "...", "message": "..." } }
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

export const notFound = (message = 'No encontrado') => new AppError(404, 'NOT_FOUND', message)
export const forbidden = (message = 'No tienes permiso para esto') =>
  new AppError(403, 'FORBIDDEN', message)
export const unauthorized = (message = 'Necesitas iniciar sesión') =>
  new AppError(401, 'UNAUTHORIZED', message)
export const conflict = (message: string) => new AppError(409, 'CONFLICT', message)
export const badRequest = (message: string) => new AppError(400, 'BAD_REQUEST', message)
