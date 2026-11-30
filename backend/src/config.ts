import { z } from 'zod'

// Lee y valida las variables de entorno una sola vez al arrancar.
// Si falta algo o tiene un formato incorrecto, el servidor no arranca y dice por qué.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  // Interruptor de la integración con Spotify. Apagado por defecto:
  // la app tiene que funcionar entera sin Spotify.
  SPOTIFY_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
})

export const config = envSchema.parse(process.env)
export type Config = typeof config
