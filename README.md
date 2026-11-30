# MusicMatch

PWA para comparar gustos musicales entre amigos, crear salas privadas con chat, sugerencias y votos, y compartir enlaces oficiales de Spotify Jam.

La documentación completa del proyecto (alcance, arquitectura, modelo de datos, plan) está en [`docs/`](docs/). Empieza por [`docs/01_resumen_y_alcance.md`](docs/01_resumen_y_alcance.md).

## Estructura

```text
musicmatch/
├── frontend/          React + TypeScript + Vite (lo que ve el usuario)
├── backend/           Node.js + Express + TypeScript (API, reglas y datos)
│   ├── prisma/        Modelo de datos (schema.prisma) y migraciones
│   ├── src/
│   │   ├── routes/    Rutas HTTP (una por recurso)
│   │   ├── services/  Reglas de negocio (Match, sesiones, gustos…)
│   │   ├── validators/ Esquemas Zod de lo que acepta cada ruta
│   │   ├── middleware/ Sesión, protección de origen, errores
│   │   ├── realtime/  Socket.IO: chat, sugerencias, votos y presencia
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
npm install                            # instala frontend y backend a la vez
cp backend/.env.example backend/.env   # en PowerShell: Copy-Item backend/.env.example backend/.env
npm run db:up                          # arranca PostgreSQL con Docker
npm run db:migrate                     # crea las tablas
npm run dev                            # arranca backend y frontend juntos
```

Abre **http://127.0.0.1:5173** (usa `127.0.0.1`, no `localhost`: Spotify solo acepta esa dirección en local y la sesión se guarda por dirección). Crea una cuenta y añade tus gustos.

Si no usas Docker, instala PostgreSQL, crea un usuario `musicmatch` (contraseña `musicmatch`, con permiso para crear bases de datos) y una base `musicmatch`, o cambia `DATABASE_URL` en `backend/.env`.

## Scripts

| Comando             | Qué hace                                               |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Backend (3000) y frontend (5173) con recarga automática |
| `npm test`          | Pruebas del backend                                    |
| `npm run typecheck` | Comprueba tipos de TypeScript en los dos proyectos     |
| `npm run build`     | Compila backend y frontend para producción             |
| `npm run db:up`     | Arranca PostgreSQL con Docker                          |
| `npm run db:down`   | Para PostgreSQL                                        |
| `npm run db:migrate` | Aplica cambios del modelo de datos (`backend/prisma/schema.prisma`) |
| `npm run db:studio` | Abre Prisma Studio para ver los datos en el navegador  |

Las pruebas (`npm test`) necesitan PostgreSQL arrancado: usan una base aparte, `musicmatch_test`, que se crea sola.

## Cómo trabajamos

- `main` siempre funciona. Nadie sube directo a `main`.
- Cada tarea va en una rama `feature/...`, `fix/...` o `docs/...` y entra por Pull Request.
- El compañero revisa el PR antes de fusionarlo.
- Nunca subir `.env`, contraseñas ni tokens.

Más detalle en [`docs/08_git_github_equipo.md`](docs/08_git_github_equipo.md).

## Cómo funciona la sesión

Al registrarse o entrar, el backend crea un token aleatorio, guarda su hash en la tabla `Session` y envía el token en una cookie `HttpOnly` (JavaScript no puede leerla). Las contraseñas se guardan con Argon2id. Las peticiones que cambian datos desde otro sitio web se rechazan comprobando la cabecera `Origin`.

## Salas y tiempo real

Cualquiera crea una sala y recibe un código de 8 caracteres (aleatorio con `crypto`, sin letras confusas como O/0 o I/1). El amigo entra con ese código. Las salas caducan a los 7 días y el anfitrión puede cerrarlas.

El chat, las canciones propuestas, los votos y quién está conectado van por **Socket.IO** sobre el mismo puerto que la API. El socket se autentica con la misma cookie de sesión, y en cada evento el backend comprueba que eres miembro de la sala; nunca se fía de un `userId` que mande el navegador. Cada conexión puede enviar como máximo 20 eventos cada 10 segundos. Al cerrar sesión se cortan sus sockets.

Para probarlo en local abre dos navegadores distintos (o uno normal y otro en incógnito), crea una cuenta en cada uno y entra a la misma sala.

## El Match

Es una métrica propia de MusicMatch, no de Spotify. Compara las listas que cada uno eligió con la similitud de Jaccard (elementos en común ÷ elementos distintos entre los dos) y combina artistas (60 %) y canciones (40 %). Se calcula entre los miembros de una sala, así nadie puede ver tus gustos sin que le hayas invitado. Los nombres se comparan sin mayúsculas, espacios extra ni acentos. El código está en `backend/src/services/match.ts`.

## Hoja de ruta

1. **Base del proyecto** — estructura, `/api/health`, plantillas. ✅
2. **Producto base** — PostgreSQL + Prisma, registro y login, lista editable de canciones y artistas, algoritmo de Match con pruebas. ✅
3. **Salas en tiempo real** — código de sala, Match entre miembros, chat, sugerencias y votos con Socket.IO. ✅
4. **Spotify, Jam y publicación** — login con Spotify, importar favoritas a la lista editable, enlace de Jam, PWA y despliegue.
