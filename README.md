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

Abre **http://127.0.0.1:5173** (usa `127.0.0.1`, no `localhost`: Spotify solo acepta esa dirección en local y la sesión se guarda por dirección). Pulsa **Entrar con Spotify** (ver abajo cómo configurarlo) o crea una cuenta con correo.

Si no usas Docker, instala PostgreSQL, crea un usuario `musicmatch` (contraseña `musicmatch`, con permiso para crear bases de datos) y una base `musicmatch`, o cambia `DATABASE_URL` en `backend/.env`.

## Scripts

| Comando             | Qué hace                                               |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Backend (3000) y frontend (5173) con recarga automática |
| `npm test`          | Pruebas del backend                                    |
| `npm run typecheck` | Comprueba tipos de TypeScript en los dos proyectos     |
| `npm run build`     | Compila backend y frontend para producción             |
| `npm start`         | Aplica migraciones y arranca en modo producción (después de `build`) |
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

## Entrar con Spotify

Es la forma principal de usar MusicMatch: pulsas **Entrar con Spotify**, aceptas, y la app ya sabe qué escuchas. Si no tienes cuenta se crea sola con tu nombre de Spotify. El correo y la contraseña siguen disponibles como alternativa (por ejemplo, para quien no esté en la lista de usuarios de la app de Spotify).

Configuración (una vez):

1. Entra en [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) con una cuenta **Premium** y crea una app (marca **Web API**).
2. Redirect URI: `http://127.0.0.1:5173/api/spotify/callback` (exactamente así, con `127.0.0.1`).
3. En **User Management** añade el nombre y el correo de Spotify de cada persona que vaya a entrar. En modo desarrollo el máximo es 5.
4. En `backend/.env` pon `SPOTIFY_ENABLED=true` y `SPOTIFY_CLIENT_ID=<tu Client ID>`. No hace falta Client Secret (usamos PKCE).
5. Reinicia `npm run dev`.

Qué lee MusicMatch (permisos `user-top-read`, `user-library-read` y `user-read-recently-played`):

- Tus 50 artistas más escuchados (últimos 6 meses y de siempre).
- Tus 50 canciones más escuchadas, tus últimas 50 reproducidas y hasta 200 canciones con **Me gusta**.
- Los artistas de esas canciones también cuentan como artistas.

Todo eso se guarda como tus gustos de origen Spotify y es lo que usa el Match de la sala. Cada vez que entras con Spotify (o pulsas **Actualizar desde Spotify** en **Mis gustos**) se reemplazan por los datos nuevos; lo que añadiste a mano se conserva. Puedes borrar cualquier elemento. El token de Spotify se usa en ese momento y no se guarda.

## Spotify Jam

MusicMatch no crea ni controla Jams ni reproduce música. El anfitrión inicia la Jam en la app de Spotify, copia el enlace de invitación y lo pega en la sala; el resto lo abre con **Abrir en Spotify**. Solo se aceptan enlaces de `open.spotify.com`, `spotify.link` y `spotify.app.link`.

- **Remota** (cada uno en su casa): ambos necesitan Premium.
- **Presencial** (en el mismo sitio): el anfitrión necesita Premium; los invitados Free pueden unirse según las condiciones de Spotify.

## PWA

La app se puede instalar en el móvil y en la computadora (manifest + service worker con `vite-plugin-pwa`). Sin conexión se abre y muestra un aviso, pero no guarda cambios ni chatea. El service worker solo guarda en caché los archivos de la app, nunca respuestas de la API. Para probar la instalación en local: `npm run build` y luego `NODE_ENV=production npm start`.

## Publicar

Ver [`docs/14_despliegue.md`](docs/14_despliegue.md).

## El Match

Es una métrica propia de MusicMatch, no de Spotify. Compara los gustos de cada uno (lo leído de Spotify más lo añadido a mano) con la similitud de Jaccard (elementos en común ÷ elementos distintos entre los dos) y combina artistas (60 %) y canciones (40 %). Se calcula entre los miembros de una sala, así nadie puede ver tus gustos sin que le hayas invitado. Los nombres se comparan sin mayúsculas, espacios extra ni acentos. El código está en `backend/src/services/match.ts`.

## Hoja de ruta

1. **Base del proyecto** — estructura, `/api/health`, plantillas. ✅
2. **Producto base** — PostgreSQL + Prisma, registro y login, lista editable de canciones y artistas, algoritmo de Match con pruebas. ✅
3. **Salas en tiempo real** — código de sala, Match entre miembros, chat, sugerencias y votos con Socket.IO. ✅
4. **Spotify, Jam y publicación** — entrar con Spotify y leer sus escuchas y Me gusta para el Match, compartir enlace de Jam, PWA instalable y guía de despliegue. ✅
