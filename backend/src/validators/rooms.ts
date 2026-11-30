import { z } from 'zod'

export const createRoomSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
})

export const joinRoomSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/, 'El código tiene 8 letras o números'),
})

export const roomIdSchema = z.object({ id: z.string().uuid('Sala no válida') })

export const messageSchema = z.object({
  roomId: z.string().uuid(),
  content: z.string().trim().min(1, 'El mensaje está vacío').max(1000, 'Máximo 1000 caracteres'),
})

const httpsUrl = z
  .string()
  .trim()
  .url('Enlace no válido')
  .max(500)
  .refine((u) => u.startsWith('https://'), 'El enlace debe empezar por https://')

export const suggestionSchema = z.object({
  roomId: z.string().uuid(),
  title: z.string().trim().min(1, 'Escribe el título').max(200),
  artist: z.string().trim().min(1, 'Escribe el artista').max(120),
  externalUrl: httpsUrl.optional().nullable(),
})

export const voteSchema = z.object({
  suggestionId: z.string().uuid(),
  /** true = votar, false = quitar mi voto */
  vote: z.boolean(),
})

export const messagesQuerySchema = z.object({
  before: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

// Dominios donde Spotify genera los enlaces de invitación a una Jam.
export const JAM_HOSTS = ['open.spotify.com', 'spotify.link', 'spotify.app.link']

export const jamLinkSchema = z.object({
  roomId: z.string().uuid(),
  mode: z.enum(['PRESENTIAL', 'REMOTE']),
  url: z
    .string()
    .trim()
    .max(500)
    .url('Enlace no válido')
    .refine((value) => {
      const u = new URL(value)
      return u.protocol === 'https:' && JAM_HOSTS.includes(u.hostname)
    }, 'Pega el enlace de invitación que te da Spotify (open.spotify.com o spotify.link)'),
})
