import { z } from 'zod'

// Lee y valida las variables de entorno una sola vez al arrancar.
// Si falta algo o tiene un formato incorrecto, el servidor no arranca y dice por qué.
const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.string().url(),
    // Orígenes (URL del frontend) que pueden hacer peticiones con cookies. Separados por comas.
    FRONTEND_ORIGIN: z.string().default('http://127.0.0.1:5173,http://localhost:5173'),
    SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),

    // Integración opcional con Spotify. Apagada por defecto:
    // la app tiene que funcionar entera sin Spotify.
    SPOTIFY_ENABLED: z
      .enum(['true', 'false'])
      .default('false')
      .transform((v) => v === 'true'),
    SPOTIFY_CLIENT_ID: z.string().default(''),
    SPOTIFY_REDIRECT_URI: z.string().url().default('http://127.0.0.1:5173/api/spotify/callback'),
  })
  .superRefine((env, ctx) => {
    if (env.SPOTIFY_ENABLED && !env.SPOTIFY_CLIENT_ID) {
      ctx.addIssue({
        code: 'custom',
        message: 'Con SPOTIFY_ENABLED=true hay que rellenar SPOTIFY_CLIENT_ID',
        path: ['SPOTIFY_CLIENT_ID'],
      })
    }
  })

const parsed = envSchema.parse(process.env)

export const config = {
  ...parsed,
  isProduction: parsed.NODE_ENV === 'production',
  isTest: parsed.NODE_ENV === 'test',
  allowedOrigins: parsed.FRONTEND_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
}
export type Config = typeof config
