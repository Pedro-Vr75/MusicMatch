import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../lib/errors.js'
import { Prisma } from '../generated/prisma/client.js'

// Convierte cualquier error en una respuesta JSON con el mismo formato.
// Nunca enviamos detalles internos (trazas, SQL) al cliente.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } })
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Revisa los campos enviados.',
        fields: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    })
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(409).json({ error: { code: 'CONFLICT', message: 'Ya existe.' } })
  }
  // JSON mal formado en el cuerpo de la petición
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'BAD_JSON', message: 'JSON no válido.' } })
  }

  console.error(err)
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Error interno del servidor' } })
}
