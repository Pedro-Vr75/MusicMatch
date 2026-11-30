import { existsSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

// Las pruebas usan una base de datos aparte (musicmatch_test) para no tocar tus datos.
if (existsSync('.env')) process.loadEnvFile('.env')
const devUrl = process.env.DATABASE_URL ?? 'postgresql://musicmatch:musicmatch@localhost:5432/musicmatch'
const testUrl = process.env.TEST_DATABASE_URL ?? devUrl.replace(/\/([^/?]+)(\?|$)/, '/$1_test$2')

process.env.DATABASE_URL = testUrl
process.env.NODE_ENV = 'test'

export default defineConfig({
  test: {
    env: { DATABASE_URL: testUrl, NODE_ENV: 'test', SPOTIFY_ENABLED: 'false' },
    globalSetup: './tests/global-setup.ts',
    // Los archivos comparten la base de datos de pruebas: mejor uno detrás de otro.
    fileParallelism: false,
  },
})
