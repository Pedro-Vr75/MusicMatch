# 10. Pruebas, seguridad y despliegue

## 10.1 Pruebas mínimas

### Algoritmo Match
- Listas idénticas.
- Ningún elemento en común.
- Listas de tamaños distintos.
- Diferencias de mayúsculas, espacios y acentos.
- Elementos repetidos.
- Uno de los perfiles sin preferencias.
- Pesos de cálculo válidos y normalizados.

### Usuarios y permisos
- Registro con correo repetido.
- Contraseña incorrecta.
- Cierre de sesión invalida la sesión.
- Un usuario no modifica el perfil de otro.
- Usuario no miembro no lee mensajes ni vota en sala privada.
- Solo anfitrión puede cerrar la sala, según regla elegida.

### Salas y tiempo real
- Código válido e inválido.
- Código expirado.
- Dos usuarios conectados.
- Reconexión tras perder red.
- Mensaje vacío o demasiado largo.
- Flood de mensajes.
- Voto duplicado.
- Enlace Jam inválido.

### Spotify
- Integración desactivada.
- OAuth cancelado.
- `state` incorrecto.
- Token expirado o revocado.
- Error 401, 403, 429 y 5xx.
- Endpoint no disponible por modo de desarrollo.
- La aplicación base sigue funcionando.

### PWA
- Manifest válido.
- Iconos correctos.
- Instalar desde navegador compatible.
- Actualización del service worker.
- Estado offline entendible.
- No se muestran datos privados en caché compartida.

## 10.2 Seguridad

- HTTPS en producción.
- Hash Argon2id para contraseñas.
- Cookies `HttpOnly`, `Secure`, `SameSite` según despliegue.
- Protección CSRF si la arquitectura de sesión lo requiere.
- CORS con orígenes permitidos, no comodín indiscriminado con credenciales.
- Rate limiting en login, creación de salas y mensajes.
- Validación de entradas en servidor.
- Consultas parametrizadas/ORM.
- No registrar contraseñas, cookies ni tokens.
- `helmet` y política CSP revisada.
- Verificar autorización en cada ruta y evento Socket.IO.
- Política de privacidad y mecanismo de eliminación de cuenta antes de publicación pública.

## 10.3 Despliegue inicial

Posible distribución, sujeto a disponibilidad y límites actuales:
- Frontend estático: Vercel u otro hosting estático.
- Backend Node: Render u otro servicio compatible.
- PostgreSQL: proveedor gestionado con plan gratuito o base local durante desarrollo.

Antes de elegir:
1. Confirmar que el plan permite el uso previsto.
2. Verificar suspensión por inactividad, cuotas, límites y retención de datos.
3. Configurar secretos desde el panel del proveedor.
4. Configurar CORS, URL pública y callback OAuth.
5. Habilitar HTTPS.
6. Ejecutar migraciones.
7. Probar desde teléfono y computadora.
8. Configurar backups antes de guardar datos importantes.

## 10.4 Variables de entorno

Ejemplo orientativo de `.env.example`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/musicmatch
SESSION_SECRET=replace-with-a-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173

# Solo al integrar Spotify:
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REDIRECT_URI=http://localhost:3000/api/spotify/callback
```

`.env.example` se puede subir con valores ficticios. El archivo `.env` real no se sube nunca.
