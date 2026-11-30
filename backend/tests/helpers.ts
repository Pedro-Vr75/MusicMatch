import request from 'supertest'
import { createApp } from '../src/app.js'
import { prisma } from '../src/lib/prisma.js'

export const app = createApp()

/** Vacía todas las tablas entre pruebas. */
export async function resetDb() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  if (tables.length === 0) return
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(', ')
  await prisma.$executeRawUnsafe(`TRUNCATE ${list} CASCADE`)
}

let counter = 0

/** Registra un usuario nuevo y devuelve un "navegador" (agent) que guarda su cookie. */
export async function signUp(name = `user${++counter}`) {
  const agent = request.agent(app)
  const res = await agent
    .post('/api/auth/register')
    .send({ username: name, email: `${name}@example.com`, password: 'contraseña-segura' })
  if (res.status !== 201) throw new Error(`No se pudo registrar ${name}: ${JSON.stringify(res.body)}`)
  return { agent, user: res.body.user as { id: string; username: string } }
}
