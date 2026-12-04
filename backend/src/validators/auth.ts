import { z } from 'zod'

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, 'Usa de 3 a 30 letras, números o guion bajo')

export const registerSchema = z.object({
  username: usernameSchema,
  email: z.string().trim().toLowerCase().email('Correo no válido').max(254),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(128),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo no válido'),
  password: z.string().min(1).max(128),
})

export const updateMeSchema = z.object({
  username: usernameSchema.optional(),
  // true = tiene Premium, false = Free, null = prefiere no decirlo.
  spotifyPremium: z.boolean().nullable().optional(),
})

// Con contraseña se confirma con ella; las cuentas de Spotify confirman escribiendo su nombre de usuario.
export const deleteMeSchema = z.object({
  password: z.string().min(1).max(128).optional(),
  confirmUsername: z.string().max(60).optional(),
})
