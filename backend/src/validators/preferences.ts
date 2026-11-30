import { z } from 'zod'

const optionalUrl = z
  .string()
  .trim()
  .url('Enlace no válido')
  .max(500)
  .refine((u) => u.startsWith('https://'), 'El enlace debe empezar por https://')
  .optional()
  .nullable()

export const MAX_PER_TYPE = 50

const artist = z.object({
  type: z.literal('ARTIST'),
  name: z.string().trim().min(1, 'Escribe un nombre').max(120),
  externalUrl: optionalUrl,
})

const track = z.object({
  type: z.literal('TRACK'),
  name: z.string().trim().min(1, 'Escribe un título').max(200),
  artistName: z.string().trim().min(1, 'Escribe el artista').max(120),
  externalUrl: optionalUrl,
})

export const createPreferenceSchema = z.discriminatedUnion('type', [artist, track])
export type CreatePreferenceInput = z.infer<typeof createPreferenceSchema>

export const updatePreferenceSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  artistName: z.string().trim().min(1).max(120).optional(),
  externalUrl: optionalUrl,
})

/** Reemplazar la lista completa (lo usa la importación desde Spotify al confirmar). */
export const replacePreferencesSchema = z.object({
  items: z.array(createPreferenceSchema).max(MAX_PER_TYPE * 2),
})

export const importPreferencesSchema = z.object({
  mode: z.enum(['merge', 'replace']),
  items: z.array(createPreferenceSchema).max(MAX_PER_TYPE * 2),
})
