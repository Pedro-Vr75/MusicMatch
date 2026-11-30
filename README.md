# MusicMatch

PWA para comparar gustos musicales entre amigos, crear salas privadas con chat, sugerencias y votos, y compartir enlaces oficiales de Spotify Jam.

La documentación completa del proyecto (alcance, arquitectura, modelo de datos, plan) está en [`docs/`](docs/). Empieza por [`docs/01_resumen_y_alcance.md`](docs/01_resumen_y_alcance.md).

## Estructura

```text
musicmatch/
├── frontend/          React + TypeScript + Vite (lo que ve el usuario)
├── backend/           Node.js + Express + TypeScript (API, reglas y datos)
│   ├── src/
│   │   ├── routes/    Rutas HTTP (una por recurso)
│   │   ├── app.ts     Crea la app Express (se usa en pruebas)
│   │   ├── config.ts  Variables de entorno validadas con Zod
│   │   └── server.ts  Arranca el servidor
│   └── tests/         Pruebas con Vitest + Supertest
├── docs/              Documentación del proyecto
├── docker-compose.yml PostgreSQL para desarrollo
└── package.json       Scripts para todo el monorepo
```

En desarrollo, Vite reenvía todo lo que empieza por `/api` al backend (puerto 3000), así el navegador solo habla con `http://localhost:5173`.

## Requisitos

- [Node.js](https://nodejs.org/) 22 o superior (`node --version`)
- Git y VS Code
- Para la base de datos (a partir del paso 2): [Docker Desktop](https://www.docker.com/products/docker-desktop/) **o** PostgreSQL instalado en tu máquina

## Arrancar en local

```bash
git clone https://github.com/Pedro-Vr75/MusicMatch.git
cd MusicMatch
npm install                         # instala frontend y backend a la vez
cp backend/.env.example backend/.env   # en PowerShell: Copy-Item backend/.env.example backend/.env
npm run dev                         # arranca backend y frontend juntos
```

Abre http://localhost:5173. Si todo va bien verás **"Backend conectado"**. También puedes abrir http://localhost:3000/api/health directamente.

## Scripts

| Comando             | Qué hace                                               |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Backend (3000) y frontend (5173) con recarga automática |
| `npm test`          | Pruebas del backend                                    |
| `npm run typecheck` | Comprueba tipos de TypeScript en los dos proyectos     |
| `npm run build`     | Compila backend y frontend para producción             |
| `npm run db:up`     | Arranca PostgreSQL con Docker                          |
| `npm run db:down`   | Para PostgreSQL                                        |

## Cómo trabajamos

- `main` siempre funciona. Nadie sube directo a `main`.
- Cada tarea va en una rama `feature/...`, `fix/...` o `docs/...` y entra por Pull Request.
- El compañero revisa el PR antes de fusionarlo.
- Nunca subir `.env`, contraseñas ni tokens.

Más detalle en [`docs/08_git_github_equipo.md`](docs/08_git_github_equipo.md).

## Hoja de ruta

1. **Base del proyecto** — estructura, `/api/health`, plantillas. ✅
2. **Producto base** — PostgreSQL + Prisma, registro y login, lista editable de canciones y artistas, Match con pruebas.
3. **Salas en tiempo real** — código de sala, chat, sugerencias y votos con Socket.IO.
4. **Spotify, Jam y publicación** — login con Spotify, importar favoritas a la lista editable, enlace de Jam, PWA y despliegue.
