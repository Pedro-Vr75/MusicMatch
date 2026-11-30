import { existsSync } from 'node:fs'
import { defineConfig, env } from 'prisma/config'

// Prisma no lee .env por sí solo: lo cargamos si existe.
if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
})
