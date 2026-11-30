# Cómo funciona MusicMatch (explicado fácil)

Esta guía cuenta qué hace cada parte del proyecto y por qué la necesitamos. Si quieres el detalle técnico, mira los demás archivos de [`docs/`](./), sobre todo [`03_arquitectura.md`](03_arquitectura.md) (flujos paso a paso) y [`06_spotify_y_jam.md`](06_spotify_y_jam.md) (qué se lee de Spotify).

## La idea en una frase

Entras con tu cuenta de Spotify, la app aprende qué música escuchas, creas una sala con un amigo y la app os dice cuánto se parecen vuestros gustos (el **Match**). Dentro de la sala podéis chatear, proponer canciones, votarlas y compartir una Jam de Spotify.

## El recorrido de un usuario

1. **Entrar con Spotify.** Pulsas el botón, Spotify te pregunta si das permiso y vuelves a MusicMatch. Si no tenías cuenta, se crea sola con tu nombre de Spotify.
2. **Leer tus gustos.** En ese momento la app pide a Spotify tus artistas y canciones más escuchados, lo último que reprodujiste y tus canciones con **Me gusta**. Todo eso se guarda como "tus gustos". También puedes añadir o borrar cosas a mano en **Mis gustos**.
3. **Crear o unirte a una sala.** Uno crea la sala y recibe un código de 8 letras. El otro escribe ese código y entra.
4. **Ver el Match.** La sala compara los gustos de sus miembros y muestra un porcentaje. Solo se calcula dentro de una sala, así nadie ve tus gustos sin que lo invites.
5. **Hablar y votar.** Chat, canciones propuestas y votos aparecen al instante en la pantalla de todos.
6. **Jam (opcional).** El anfitrión abre una Jam en la app de Spotify, pega el enlace en la sala y los demás pulsan **Abrir en Spotify**.

## Las piezas y para qué sirven

Piensa en un restaurante: el **frontend** es el comedor (lo que ves), el **backend** es la cocina (donde se decide y se prepara todo) y la **base de datos** es la despensa (donde se guarda todo).

### Frontend: lo que ves (`frontend/`)

Es la página web que se abre en el navegador o se instala en el móvil. Muestra botones, listas y la sala, y le pide cosas al backend.

- **Por qué lo necesitamos:** sin él no habría pantalla. No guarda datos importantes ni toma decisiones: solo muestra y pregunta.
- Las pantallas están en [`frontend/src/pages/`](../frontend/src/pages/) (inicio, login, Mis gustos, salas, una sala, perfil).
- Las piezas reutilizables (chat, panel del Match, panel de la Jam…) están en [`frontend/src/components/`](../frontend/src/components/).
- La forma de hablar con el backend está en [`frontend/src/services/api.ts`](../frontend/src/services/api.ts) (peticiones normales) y [`frontend/src/services/socket.ts`](../frontend/src/services/socket.ts) (tiempo real).

### Backend: la cocina (`backend/`)

Es un programa que corre en un servidor. Recibe las peticiones del frontend, comprueba que tienes permiso, aplica las reglas y lee o guarda en la base de datos.

- **Por qué lo necesitamos:** el navegador de cada usuario no es de fiar (cualquiera puede trucarlo). Las reglas importantes, como "solo los miembros de la sala pueden leer su chat", tienen que vivir en un sitio que controlamos nosotros.
- [`routes/`](../backend/src/routes/): las "puertas" de la API. Cada archivo atiende un tema: entrar y salir ([`auth.ts`](../backend/src/routes/auth.ts)), Spotify ([`spotify.ts`](../backend/src/routes/spotify.ts)), gustos ([`preferences.ts`](../backend/src/routes/preferences.ts)), salas ([`rooms.ts`](../backend/src/routes/rooms.ts)), tu perfil ([`users.ts`](../backend/src/routes/users.ts)).
- [`services/`](../backend/src/services/): las reglas de verdad. Por ejemplo [`match.ts`](../backend/src/services/match.ts) calcula el Match y [`spotify.ts`](../backend/src/services/spotify.ts) habla con Spotify.
- [`validators/`](../backend/src/validators/): revisan que lo que llega tenga sentido (por ejemplo, que un mensaje no esté vacío ni sea enorme) antes de tocar nada.
- [`middleware/`](../backend/src/middleware/): controles que pasan todas las peticiones, como comprobar tu sesión o bloquear peticiones de otras webs.
- [`realtime/`](../backend/src/realtime/): el chat y los votos en directo (ver abajo).

### Base de datos: la despensa (PostgreSQL)

Guarda todo lo que tiene que durar aunque se apague el servidor: usuarios, sesiones, gustos, salas, miembros, mensajes, canciones propuestas, votos y enlaces de Jam.

- **Por qué la necesitamos:** el backend olvida todo al reiniciarse. La base de datos no.
- Qué se guarda y cómo se relaciona está escrito en un solo archivo: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma).
- Cada cambio a ese archivo genera una "migración" en [`backend/prisma/migrations/`](../backend/prisma/migrations/), que es la receta para actualizar las tablas en cualquier computadora sin perder datos.

### Tiempo real: chat, propuestas y votos

Normalmente el navegador pregunta y el servidor responde. Pero en un chat el servidor tiene que **avisar** a los demás en cuanto alguien escribe, sin esperar a que pregunten. Para eso usamos una conexión que se queda abierta (Socket.IO).

- Cuando escribes un mensaje, propones una canción o votas, el backend comprueba que eres de la sala, lo guarda en la base de datos y lo reenvía al momento a todos los que están dentro.
- También muestra quién está conectado.
- Para evitar abusos, cada conexión puede mandar como mucho 20 acciones cada 10 segundos.
- El código está en [`backend/src/realtime/socket.ts`](../backend/src/realtime/socket.ts) (servidor) y [`frontend/src/hooks/useRoom.ts`](../frontend/src/hooks/useRoom.ts) (navegador).

### El Match

Es una fórmula nuestra, no de Spotify. Mira cuántos artistas y canciones tenéis en común comparado con todos los que tenéis entre los dos. Los artistas pesan un 60 % y las canciones un 40 %. Antes de comparar, quita mayúsculas, acentos y espacios de más para que "Beyoncé" y "beyonce" cuenten como lo mismo.

Código: [`backend/src/services/match.ts`](../backend/src/services/match.ts). Explicación paso a paso: [`docs/ejemplos/match-algoritmo-pseudocodigo.md`](ejemplos/match-algoritmo-pseudocodigo.md).

### La sesión: cómo sabe la app que eres tú

Al entrar, el backend te da una "llave" secreta que el navegador guarda en una cookie que el código de la página no puede leer. En cada petición el navegador la manda sola y el backend sabe quién eres. En la base de datos solo guardamos una "huella" de la llave (un hash) de la que no se puede sacar la llave original, así que aunque alguien viera la base de datos no podría usarla.

## Herramientas externas y por qué cada una

| Herramienta | Qué hace | Por qué la usamos |
| --- | --- | --- |
| **Spotify Web API** | Nos da tus artistas, canciones, escuchas recientes y Me gusta, y nos dice quién eres. | Es la fuente de tus gustos y la forma principal de entrar. Usamos el método PKCE, que no necesita guardar ninguna contraseña secreta de la app. El token de Spotify se usa al momento y no se guarda. |
| **React + Vite** | React construye las pantallas; Vite las sirve rápido mientras programamos y las empaqueta para publicarlas. | Es la forma más común de hacer webs modernas y hay mucha ayuda en internet. |
| **TypeScript** | JavaScript con "tipos": avisa de errores antes de ejecutar. | Atrapa fallos tontos (como un nombre mal escrito) en el editor en vez de en producción. |
| **Node.js + Express** | Node ejecuta JavaScript en el servidor; Express organiza las rutas de la API. | Así frontend y backend usan el mismo lenguaje. |
| **Socket.IO** | Conexión abierta entre navegador y servidor. | Para que el chat y los votos lleguen al instante. |
| **PostgreSQL** | Base de datos. | Fiable, gratuita y la ofrecen casi todos los servicios de hosting. |
| **Prisma** | Traductor entre el código y la base de datos. | Escribimos el modelo una vez y nos da código seguro para leer y guardar, más las migraciones. |
| **Zod** | Revisa la forma de los datos que llegan. | Rechaza datos raros o maliciosos antes de que hagan daño. También revisa la configuración (`.env`) al arrancar. |
| **Argon2** | Cifra contraseñas. | Para quien entra con correo: nunca guardamos la contraseña tal cual. |
| **Helmet y express-rate-limit** | Cabeceras de seguridad y límite de intentos. | Protegen contra ataques comunes y contra quien intenta adivinar contraseñas a lo bruto. |
| **vite-plugin-pwa** | Convierte la web en una app instalable (PWA). | Para tenerla en el móvil como una app más, sin pasar por las tiendas. |
| **Docker** | Arranca PostgreSQL con un comando ([`docker-compose.yml`](../docker-compose.yml)). | Evita instalar y configurar PostgreSQL a mano en cada computadora. |
| **Vitest + Supertest** | Pruebas automáticas del backend ([`backend/tests/`](../backend/tests/)). | Comprueban que nada se rompe cuando cambiamos algo. |
| **GitHub Actions** | Ejecuta tipos, pruebas y compilación en cada cambio ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)). | Si algo falla, lo vemos antes de fusionar. |

## Lo que MusicMatch **no** hace

- No reproduce música ni controla Spotify. La Jam la crea cada uno en la app oficial de Spotify; nosotros solo compartimos el enlace.
- No muestra tus gustos a desconocidos: solo a quien está en tu sala.
- En modo desarrollo de Spotify solo pueden entrar con Spotify hasta 5 personas apuntadas en el panel de la app. Los demás pueden usar correo y contraseña.
- Si Spotify dice que no (por ejemplo, porque esa persona no está apuntada en la app), la app lo avisa y ofrece entrar con correo.
- Ojo: las reglas de Spotify limitan crear métricas a partir de lo que escucha cada usuario, y el Match hace justo eso. Por eso la app se queda en modo desarrollo, para uso entre amigos, hasta revisar esas reglas. Más detalle en [`12_decisiones_y_riesgos.md`](12_decisiones_y_riesgos.md).

## Cómo se arranca

Los pasos están en el [`README.md`](../README.md#arrancar-en-local). En resumen: abrir Docker Desktop, `npm run db:up` y `npm run dev`, y abrir **http://127.0.0.1:5173**.
