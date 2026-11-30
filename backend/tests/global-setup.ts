import { execSync } from 'node:child_process'

// Antes de todas las pruebas: aplica las migraciones a la base de datos de pruebas
// (la crea si no existe). Cada archivo de pruebas vacía las tablas con resetDb().
export default function setup() {
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env })
}
