# 14. Cómo publicar MusicMatch

En producción **un solo servidor Node** sirve la API, Socket.IO y el frontend ya compilado. Así todo vive en la misma dirección (`https://tu-app...`) y la cookie de sesión funciona sin configurar CORS.

Necesitas:
- Un servicio que ejecute Node 22 (por ejemplo [Render](https://render.com), [Railway](https://railway.com) o [Fly.io](https://fly.io)).
- Una base de datos PostgreSQL gestionada (la del mismo proveedor, [Neon](https://neon.tech) o [Supabase](https://supabase.com)).

Los planes gratuitos cambian a menudo (suspensión por inactividad, caducidad de la base de datos, límites). **Revisa las condiciones actuales antes de elegir** y no guardes datos importantes sin copias de seguridad.

## Pasos (ejemplo con Render)

1. Crea una base de datos PostgreSQL y copia su **connection string**.
2. Crea un **Web Service** conectado a este repositorio de GitHub.
   - Runtime: Node
   - Build command: `npm ci && npm run build`
   - Start command: `npm start` (aplica las migraciones y arranca el servidor)
3. Variables de entorno del servicio:

   | Variable | Valor |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | la connection string de tu PostgreSQL |
   | `FRONTEND_ORIGIN` | `https://tu-app.onrender.com` (tu dirección pública) |
   | `SPOTIFY_ENABLED` | `true` o `false` |
   | `SPOTIFY_CLIENT_ID` | el Client ID de tu app de Spotify |
   | `SPOTIFY_REDIRECT_URI` | `https://tu-app.onrender.com/api/spotify/callback` |

   No hace falta `PORT`: el proveedor lo pone solo.
4. En el panel de Spotify añade la nueva Redirect URI (`https://tu-app.onrender.com/api/spotify/callback`) además de la de desarrollo.
5. Abre la dirección pública en el móvil y en la computadora y prueba el flujo completo con dos cuentas: entrar con Spotify, revisar gustos, sala, Match, chat, votos y Jam.
6. Instala la PWA:
   - **Android (Chrome):** menú ⋮ → «Instalar aplicación».
   - **iPhone (Safari):** Compartir → «Añadir a pantalla de inicio».

## Notas

- La PWA necesita HTTPS en producción; los proveedores anteriores lo dan por defecto.
- En modo desarrollo de Spotify solo pueden entrar con Spotify hasta 5 cuentas añadidas en «User Management» (el resto puede usar correo y contraseña). Para abrirlo a más gente Spotify exige una empresa registrada y una cuota ampliada, así que trata la app como algo para vosotros y amigos.
- Antes de abrir la app al público: política de privacidad, términos de uso y revisión de la política de desarrolladores de Spotify.
