# Herramientas del MVP: qué son, por qué las usamos y dónde están

Este documento explica cada herramienta que necesita MusicMatch para funcionar, **por qué** la elegimos y **en qué archivos exactos** del repositorio se usa. Al final están los pasos para arrancar el MVP en Windows.

## Resumen rápido

| Herramienta | ¿Hay que instalarla tú? | Para qué sirve en una frase |
| --- | --- | --- |
| Git | Sí | Descargar el código y trabajar en equipo |
| Node.js + npm | Sí | Ejecutar el backend, las herramientas y descargar librerías |
| PostgreSQL | Sí (con Docker **o** instalado a mano) | Guardar usuarios, gustos, salas, mensajes y votos |
| Docker Desktop | Opcional | Arrancar PostgreSQL con un solo comando |
| React, Vite, Express, Socket.IO, Prisma, Zod, Argon2, Vitest, Supertest… | No: las instala `npm install` | Ver cada sección abajo |
| Cuenta de Spotify Premium + app en Spotify Developer | Opcional | Importar tus canciones y artistas favoritos |

> Regla general: solo instalas a mano **Git, Node.js y PostgreSQL** (o Docker). Todo lo demás son librerías que aparecen en los `package.json` y se descargan con `npm install`.

---

## 1. Herramientas que instalas en tu PC

### Node.js (y npm)

- **Qué es:** el programa que ejecuta JavaScript/TypeScript fuera del navegador. Trae `npm`, el gestor que descarga librerías.
- **Por qué lo necesitamos:** el backend es un servidor Node. Además, Vite, Prisma, Vitest y TypeScript son herramientas que corren sobre Node.
- **Dónde se ve:**
  - [`.nvmrc`](../.nvmrc): versión recomendada (22). La 24 también sirve.
  - [`package.json`](../package.json) (raíz): `"engines": { "node": ">=22" }` y los scripts del monorepo (`dev`, `test`, `build`, `db:*`). Usa **npm workspaces** (`frontend` y `backend`), por eso un solo `npm install` instala los dos.
  - [`backend/package.json`](../backend/package.json): `node --env-file-if-exists=.env dist/server.js` usa una función de Node 22+ para leer `backend/.env` sin librerías extra.
  - [`backend/src/server.ts`](../backend/src/server.ts): el punto de arranque del servidor.
  - [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): GitHub instala Node con la versión de `.nvmrc`.

### PostgreSQL

- **Qué es:** una base de datos relacional (tablas con filas y relaciones).
- **Por qué la necesitamos:** los datos tienen relaciones claras (un usuario tiene gustos; una sala tiene miembros, mensajes y sugerencias; una sugerencia tiene votos) y necesitamos reglas como "un voto por persona y sugerencia". PostgreSQL lo garantiza con claves únicas y foráneas.
- **Dónde se ve:**
  - [`backend/.env.example`](../backend/.env.example): `DATABASE_URL`, la dirección de la base de datos.
  - [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma): `provider = "postgresql"` y las 10 tablas (`User`, `Session`, `MusicPreference`, `Room`, `RoomMember`, `Message`, `SongSuggestion`, `SongVote`, `SpotifyImport`, `JamLink`).
  - [`backend/prisma/migrations/`](../backend/prisma/migrations/): el SQL que crea esas tablas.
  - [`backend/vitest.config.ts`](../backend/vitest.config.ts): las pruebas usan otra base, `musicmatch_test`, para no borrar tus datos.
  - [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): GitHub levanta un PostgreSQL 17 para pasar las pruebas.

### Docker Desktop (opcional)

- **Qué es:** un programa que ejecuta "contenedores", es decir, programas ya configurados sin instalarlos en tu sistema.
- **Por qué lo usamos:** para tener PostgreSQL 17 con usuario, contraseña y base ya creados con un solo comando, igual en los dos PCs del equipo. **No es obligatorio**: puedes instalar PostgreSQL directamente.
- **Dónde se ve:**
  - [`docker-compose.yml`](../docker-compose.yml): define el servicio `db` (imagen `postgres:17`, usuario/contraseña/base `musicmatch`, puerto 5432).
  - [`package.json`](../package.json): scripts `db:up` (`docker compose up -d db`) y `db:down`.
  - La app en sí **no** se ejecuta en Docker; solo la base de datos.

### Git

- **Qué es:** control de versiones.
- **Por qué:** para clonar el repo, crear ramas `feature/*` y abrir Pull Requests.
- **Dónde se ve:** [`.gitignore`](../.gitignore) (evita subir `node_modules` y `.env`), [`.github/`](../.github/) (plantillas de PR e issues, CI) y [`docs/08_git_github_equipo.md`](08_git_github_equipo.md).

---

## 2. Frontend (lo que ve el usuario) — carpeta `frontend/`

### React

- **Qué es:** librería para construir interfaces con componentes.
- **Por qué:** la app tiene muchas piezas que cambian en vivo (chat, votos, % de Match). Con componentes cada pieza se escribe una vez y se actualiza sola cuando cambian los datos.
- **Dónde se usa:**
  - [`frontend/src/main.tsx`](../frontend/src/main.tsx): monta la app en la página.
  - [`frontend/src/App.tsx`](../frontend/src/App.tsx): define las rutas de la app.
  - [`frontend/src/pages/`](../frontend/src/pages/): una pantalla por archivo (`AuthPage`, `HomePage`, `TastesPage`, `RoomsPage`, `RoomPage`, `ImportPage`, `ProfilePage`, `NotFoundPage`).
  - [`frontend/src/components/`](../frontend/src/components/): piezas reutilizables (`Chat`, `Suggestions`, `MatchPanel`, `JamPanel`, `PreferenceList`, `SpotifyImportCard`, `OfflineBanner`…).
  - [`frontend/src/hooks/`](../frontend/src/hooks/): lógica compartida (`useRoom.ts` para la sala, `auth-context.ts` para la sesión).
- **Librería relacionada — React Router:** cambia de pantalla según la URL (`/rooms/:id`, `/tastes`…). Se usa en `App.tsx`, `components/Layout.tsx`, `components/RequireAuth.tsx` (bloquea pantallas si no has iniciado sesión) y en las páginas.

### Vite

- **Qué es:** el servidor de desarrollo y empaquetador del frontend.
- **Por qué:** recarga la página al instante al guardar, compila TypeScript/React y genera los archivos finales para producción.
- **Dónde se usa:**
  - [`frontend/vite.config.ts`](../frontend/vite.config.ts): configuración. Lo más importante:
    - `server.host: '127.0.0.1'`: Spotify solo acepta esa dirección como redirect en local.
    - `server.proxy`: reenvía `/api` y `/socket.io` al backend (puerto 3000). Así el navegador ve un solo origen y las cookies de sesión funcionan sin CORS.
  - [`frontend/index.html`](../frontend/index.html): la página base que Vite rellena.
  - [`frontend/package.json`](../frontend/package.json): scripts `dev` (`vite`) y `build` (`tsc -b && vite build`).
- **Plugin relacionado — vite-plugin-pwa:** convierte la web en una **PWA instalable** en el móvil (genera `manifest` y service worker). Configurado en `VitePWA({...})` dentro de `vite.config.ts`; los iconos están en [`frontend/public/icons/`](../frontend/public/icons/). Solo guarda en caché los archivos de la app, nunca respuestas de la API.

### TypeScript

- **Qué es:** JavaScript con tipos.
- **Por qué:** detecta errores antes de ejecutar (por ejemplo, un campo mal escrito) y ayuda al autocompletado en VS Code. Se usa en frontend y backend.
- **Dónde:** todos los archivos `.ts`/`.tsx`, [`frontend/tsconfig*.json`](../frontend/), [`backend/tsconfig.json`](../backend/tsconfig.json), y [`frontend/src/types/api.ts`](../frontend/src/types/api.ts) (forma de las respuestas de la API).

---

## 3. Backend (API, reglas y datos) — carpeta `backend/`

### Express

- **Qué es:** framework para crear servidores HTTP en Node.
- **Por qué:** es la API que usa el frontend: registro, login, gustos, salas, Match, Spotify. Es sencillo y muy documentado, ideal para aprender.
- **Dónde se usa:**
  - [`backend/src/app.ts`](../backend/src/app.ts): crea la app, añade la seguridad y monta las rutas. Se exporta para que las pruebas la usen sin abrir un puerto.
  - [`backend/src/server.ts`](../backend/src/server.ts): arranca el servidor HTTP y conecta Socket.IO.
  - [`backend/src/routes/`](../backend/src/routes/), una ruta por recurso:
    - `health.ts` → `GET /api/health`
    - `auth.ts` → `POST /api/auth/register`, `/login`, `/logout`
    - `users.ts` → `GET/PATCH/DELETE /api/users/me`
    - `preferences.ts` → listar, añadir, reemplazar, importar, editar y borrar gustos
    - `rooms.ts` → crear sala, unirse por código, ver sala, cerrarla, mensajes, sugerencias y `GET /:id/match`
    - `spotify.ts` → `status`, `auth`, `callback`, `import`
  - [`backend/src/middleware/`](../backend/src/middleware/): `auth.ts` (lee la cookie de sesión), `origin.ts` (bloquea peticiones de otros sitios), `errors.ts` (respuestas de error uniformes).
- **Librerías relacionadas:**
  - **helmet**: cabeceras de seguridad HTTP → `app.use(helmet())` en `src/app.ts`.
  - **cookie-parser / cookie**: leer y escribir la cookie de sesión → `src/app.ts`, `middleware/auth.ts`, `routes/auth.ts`, `realtime/socket.ts`.
  - **express-rate-limit**: limita intentos para frenar ataques de fuerza bruta → `routes/auth.ts` (login/registro) y `routes/rooms.ts` (unirse por código).

### Socket.IO

- **Qué es:** comunicación en tiempo real entre navegador y servidor (sobre WebSocket).
- **Por qué:** en una sala, cuando tu amigo escribe un mensaje, sugiere una canción o vota, lo tienes que ver **al momento** sin recargar. Con HTTP normal tendrías que preguntar cada pocos segundos.
- **Dónde se usa:**
  - [`backend/src/realtime/socket.ts`](../backend/src/realtime/socket.ts): servidor. Comprueba la sesión al conectar, aplica un límite de eventos y valida cada evento con Zod. Eventos: `room:join`, `room:leave`, `message:send`, `suggestion:create`, `vote:cast`, `jam-link:share`.
  - [`backend/src/realtime/emitter.ts`](../backend/src/realtime/emitter.ts): permite enviar avisos a la sala desde cualquier parte del backend.
  - [`frontend/src/services/socket.ts`](../frontend/src/services/socket.ts): cliente (`socket.io-client`), se conecta con la cookie de sesión.
  - [`frontend/src/hooks/useRoom.ts`](../frontend/src/hooks/useRoom.ts): escucha los eventos de la sala y actualiza la pantalla.
  - [`frontend/vite.config.ts`](../frontend/vite.config.ts): proxy de `/socket.io` con `ws: true`.
  - [`backend/tests/realtime.test.ts`](../backend/tests/realtime.test.ts): pruebas del tiempo real.

### Prisma

- **Qué es:** un ORM: te deja leer y escribir en PostgreSQL con código TypeScript tipado en vez de escribir SQL a mano, y gestiona las migraciones.
- **Por qué:** el modelo de datos queda en un solo archivo legible, los cambios de tablas quedan versionados como migraciones y TypeScript avisa si consultas un campo que no existe.
- **Dónde se usa:**
  - [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma): el modelo de datos (las tablas).
  - [`backend/prisma/migrations/`](../backend/prisma/migrations/): `init` (usuarios, sesiones, gustos), `salas` (salas, mensajes, sugerencias, votos) y `spotify_y_jam`.
  - [`backend/prisma.config.ts`](../backend/prisma.config.ts): dónde está el esquema y de dónde sale `DATABASE_URL`.
  - [`backend/src/lib/prisma.ts`](../backend/src/lib/prisma.ts): crea el cliente de Prisma (con `@prisma/adapter-pg`, el conector a PostgreSQL) que usa todo el backend.
  - Servicios que consultan la base: [`services/auth.ts`](../backend/src/services/auth.ts), [`services/preferences.ts`](../backend/src/services/preferences.ts), [`services/rooms.ts`](../backend/src/services/rooms.ts), y las rutas `users.ts`, `auth.ts`, `spotify.ts`.
  - [`backend/package.json`](../backend/package.json): `db:migrate` (`prisma migrate dev`), `db:deploy` (`prisma migrate deploy`) y `postinstall` (`prisma generate`, se ejecuta solo al hacer `npm install`).
  - [`backend/tests/global-setup.ts`](../backend/tests/global-setup.ts): aplica las migraciones a la base de pruebas antes de los tests.
  - `npm run db:studio` (raíz) abre Prisma Studio, una web para ver y editar los datos.

### Zod

- **Qué es:** librería para validar datos con esquemas.
- **Por qué:** **nunca** hay que fiarse de lo que llega del navegador. Zod comprueba que un email es un email, que un texto no es demasiado largo, que un id es un UUID… y si no, la API responde con un error claro. También valida las variables de entorno al arrancar.
- **Dónde se usa:**
  - [`backend/src/config.ts`](../backend/src/config.ts): valida `backend/.env` (si falta `DATABASE_URL` o activas Spotify sin `SPOTIFY_CLIENT_ID`, el servidor no arranca y dice por qué).
  - [`backend/src/validators/`](../backend/src/validators/): `auth.ts`, `preferences.ts`, `rooms.ts` (lo que acepta cada ruta).
  - [`backend/src/realtime/socket.ts`](../backend/src/realtime/socket.ts): valida cada evento de Socket.IO.
  - [`backend/src/services/spotify.ts`](../backend/src/services/spotify.ts) y [`routes/spotify.ts`](../backend/src/routes/spotify.ts): validan lo que devuelve Spotify.
  - [`backend/src/middleware/errors.ts`](../backend/src/middleware/errors.ts): convierte un error de Zod en una respuesta 400 legible.

### Argon2

- **Qué es:** un algoritmo para guardar contraseñas de forma segura (hash).
- **Por qué:** nunca se guarda la contraseña tal cual. Argon2id es la opción recomendada hoy: es lento a propósito para que robar la base de datos no permita adivinar contraseñas fácilmente.
- **Dónde se usa:** solo en [`backend/src/services/auth.ts`](../backend/src/services/auth.ts): `hashPassword()` (al registrarse) y `verifyPassword()` (al iniciar sesión). En Windows se instala con binarios ya compilados; no necesitas Visual Studio.

### tsx

- **Qué es:** ejecuta TypeScript directamente y reinicia el servidor al guardar.
- **Dónde:** script `dev` de [`backend/package.json`](../backend/package.json) (`tsx watch ... src/server.ts`). En producción se compila con `tsc` y se ejecuta `dist/server.js`.

---

## 4. Pruebas

### Vitest

- **Qué es:** el ejecutor de pruebas (lanza los tests y dice cuáles pasan).
- **Por qué:** comprueba que el login, el Match, las salas y Spotify siguen funcionando cada vez que alguien cambia algo. Es rápido y entiende TypeScript sin configuración extra.
- **Dónde se usa:**
  - [`backend/vitest.config.ts`](../backend/vitest.config.ts): usa la base `musicmatch_test`, apaga Spotify en pruebas y ejecuta los archivos uno detrás de otro.
  - [`backend/tests/`](../backend/tests/): `health`, `auth`, `preferences`, `match` (algoritmo del %), `rooms`, `realtime`, `spotify` (con Spotify simulado, no llama a internet).
  - `npm test` (raíz) y el paso `npm test` de [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).

### Supertest

- **Qué es:** librería para hacer peticiones HTTP a la app Express dentro de una prueba, sin abrir el navegador.
- **Por qué:** prueba la API de verdad (rutas, cookies, errores) igual que la usaría el frontend.
- **Dónde se usa:** [`backend/tests/helpers.ts`](../backend/tests/helpers.ts) (crea usuarios y sesiones de prueba) y los tests `auth`, `health`, `spotify` y `realtime`. Importa la app desde `src/app.ts`.

> **Importante:** las pruebas necesitan PostgreSQL en marcha. La base `musicmatch_test` se crea sola, por eso el usuario `musicmatch` debe tener permiso para crear bases de datos.

---

## 5. Servicios externos

### Spotify Web API (opcional)

- **Qué es:** la API oficial de Spotify.
- **Por qué:** para **pre-rellenar** tu lista de gustos con tus canciones y artistas más escuchados. Después tú confirmas o editas la lista, y el Match usa solo esa lista confirmada. La app funciona entera **sin** Spotify (`SPOTIFY_ENABLED=false` por defecto). No reproducimos música ni usamos APIs no oficiales de Jam: el Jam es solo un enlace oficial que se comparte en la sala.
- **Cómo funciona:** login con el flujo **PKCE** (no hace falta Client Secret), permiso `user-top-read`, y lectura de `GET /me/top/artists` y `/me/top/tracks` (máx. 20 de cada).
- **Dónde se usa:**
  - [`backend/src/services/spotify.ts`](../backend/src/services/spotify.ts): `createAuthRequest()`, `exchangeCode()` y `fetchTopItems()` (llaman a `accounts.spotify.com` y `api.spotify.com`).
  - [`backend/src/routes/spotify.ts`](../backend/src/routes/spotify.ts): `/api/spotify/status`, `/auth`, `/callback`, `/import`.
  - [`backend/src/config.ts`](../backend/src/config.ts) y [`backend/.env.example`](../backend/.env.example): `SPOTIFY_ENABLED`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_REDIRECT_URI`.
  - [`backend/src/app.ts`](../backend/src/app.ts): monta las rutas en `/api/spotify`.
  - [`frontend/src/components/SpotifyImportCard.tsx`](../frontend/src/components/SpotifyImportCard.tsx) y [`frontend/src/pages/ImportPage.tsx`](../frontend/src/pages/ImportPage.tsx): pantalla de importación.
  - Detalles y límites: [`docs/06_spotify_y_jam.md`](06_spotify_y_jam.md).
- **Qué necesitas:** una app en el [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) (el dueño necesita Premium), con redirect `http://127.0.0.1:5173/api/spotify/callback`, y añadir el correo de Spotify de cada persona en "User Management" (máx. 5 en modo desarrollo).

---

## 6. Herramientas de apoyo (no hace falta entenderlas para arrancar)

| Herramienta | Para qué | Dónde |
| --- | --- | --- |
| concurrently | Arranca backend y frontend en una sola terminal | Script `dev` de [`package.json`](../package.json) |
| oxlint | Revisa el estilo y errores comunes del frontend | [`frontend/.oxlintrc.json`](../frontend/.oxlintrc.json), script `lint` |
| GitHub Actions | Pasa tipos, pruebas y build en cada PR | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) |
| Extensiones de VS Code recomendadas | Prisma, oxlint y Vitest dentro del editor | [`.vscode/extensions.json`](../.vscode/extensions.json) |

---

## 7. Cómo arrancar el MVP en Windows

Usa **PowerShell** desde la carpeta del proyecto (por ejemplo `C:\Users\<tu usuario>\Documents\Proyectos\MusicMatch`).

### Paso 1. Comprueba Git y Node

```powershell
git --version
node --version   # debe ser 22 o superior
npm --version
```

Si falta Node, instala la versión LTS desde <https://nodejs.org/> y abre una terminal nueva.

### Paso 2. Instala PostgreSQL (elige UNA opción)

**Opción A: Docker Desktop (la más sencilla)**

1. Instala [Docker Desktop](https://www.docker.com/products/docker-desktop/) (te pedirá activar WSL 2; acepta y reinicia si hace falta).
2. Abre Docker Desktop y espera a que diga que está en marcha.
3. En la carpeta del proyecto:

   ```powershell
   npm run db:up
   ```

   Esto crea el usuario, la contraseña y la base `musicmatch` automáticamente.

**Opción B: PostgreSQL instalado en Windows (sin Docker)**

1. Descarga el instalador de PostgreSQL 17 desde <https://www.postgresql.org/download/windows/> y deja el puerto `5432`. Apunta la contraseña que pongas al usuario `postgres`.
2. Abre **SQL Shell (psql)** desde el menú Inicio, entra con el usuario `postgres` y ejecuta:

   ```sql
   CREATE ROLE musicmatch WITH LOGIN PASSWORD 'musicmatch' CREATEDB;
   CREATE DATABASE musicmatch OWNER musicmatch;
   ```

   `CREATEDB` es necesario para que las pruebas puedan crear `musicmatch_test`.

### Paso 3. Instala las dependencias

```powershell
npm install
```

Instala frontend y backend a la vez y genera el cliente de Prisma.

### Paso 4. Crea el archivo de configuración

```powershell
Copy-Item backend/.env.example backend/.env
```

Con los valores por defecto ya funciona con cualquiera de las dos opciones del paso 2. Spotify queda apagado.

### Paso 5. Crea las tablas

```powershell
npm run db:migrate
```

### Paso 6. Arranca la app

```powershell
npm run dev
```

Abre **<http://127.0.0.1:5173>** (usa `127.0.0.1`, no `localhost`). Crea una cuenta, añade tus gustos y crea una sala. Para probar el Match y el chat entre dos personas, abre una segunda cuenta en una ventana de incógnito o en otro navegador y únete con el código de la sala.

### Paso 7 (opcional). Comprueba que todo está bien

```powershell
npm test
npm run typecheck
```

### Paso 8 (opcional). Activa Spotify

1. Crea la app en el Spotify Developer Dashboard (ver sección 5).
2. En `backend/.env` pon `SPOTIFY_ENABLED=true` y tu `SPOTIFY_CLIENT_ID`.
3. Reinicia `npm run dev` y entra en la pantalla de importación.

### Problemas comunes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `Can't reach database server at localhost:5432` | PostgreSQL no está arrancado | Abre Docker Desktop y `npm run db:up`, o arranca el servicio "postgresql-x64-17" en Servicios de Windows |
| `npm run db:up` dice que no encuentra `docker` | Docker no instalado o no abierto | Usa la opción B, o abre Docker Desktop |
| Las pruebas fallan con "permission denied to create database" | Al usuario `musicmatch` le falta `CREATEDB` | En psql: `ALTER ROLE musicmatch CREATEDB;` |
| Inicias sesión pero parece que no se guarda | Abriste `localhost` en vez de `127.0.0.1` | Usa siempre <http://127.0.0.1:5173> |
| El puerto 5432 está ocupado | Ya tienes otro PostgreSQL | Para uno de los dos, o cambia el puerto en `docker-compose.yml` y en `DATABASE_URL` |
