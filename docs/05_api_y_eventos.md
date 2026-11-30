# 5. API REST y eventos Socket.IO

## 5.1 Convenciones

- Prefijo: `/api`
- JSON para solicitudes y respuestas.
- Errores con estructura consistente.
- Validar todas las entradas en el backend con Zod.
- Autenticación y autorización en rutas privadas.
- Paginación para listas que puedan crecer.
- No exponer trazas internas al usuario en producción.

Ejemplo de error:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa los campos enviados."
  }
}
```

## 5.2 Endpoints

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/api/health` | Estado de servicio | No |
| GET | `/api/spotify/status` | Indica si Spotify está activado | No |
| GET | `/api/spotify/login?returnTo=/salas` | Entrar con Spotify (o vincular/actualizar gustos si ya hay sesión) | No |
| GET | `/api/spotify/callback` | Callback OAuth: crea o reutiliza la cuenta, lee los gustos y abre sesión | No, usa `state` |
| POST | `/api/auth/register` | Crear cuenta con correo (alternativa) | No |
| POST | `/api/auth/login` | Iniciar sesión con correo | No |
| POST | `/api/auth/logout` | Cerrar sesión | Sí |
| GET | `/api/users/me` | Perfil actual | Sí |
| PATCH | `/api/users/me` | Actualizar perfil | Sí |
| DELETE | `/api/users/me` | Eliminar cuenta (contraseña, o nombre de usuario si entró con Spotify) | Sí |
| GET | `/api/preferences` | Listar gustos propios (Spotify y manuales) | Sí |
| POST | `/api/preferences` | Añadir un gusto a mano | Sí |
| PUT | `/api/preferences` | Reemplazar la lista completa | Sí |
| PATCH | `/api/preferences/:id` | Editar un gusto propio | Sí |
| DELETE | `/api/preferences/:id` | Eliminar un gusto propio | Sí |
| GET | `/api/rooms` | Mis salas | Sí |
| POST | `/api/rooms` | Crear sala | Sí |
| POST | `/api/rooms/join` | Unirse con código | Sí |
| GET | `/api/rooms/:id` | Consultar sala si se es miembro | Sí |
| POST | `/api/rooms/:id/close` | Cerrar sala si se es anfitrión | Sí |
| GET | `/api/rooms/:id/messages` | Mensajes paginados | Sí |
| GET | `/api/rooms/:id/suggestions` | Sugerencias con votos | Sí |
| GET | `/api/rooms/:id/match` | Match entre los miembros de la sala | Sí |

Mensajes, sugerencias, votos y enlaces de Jam se envían por Socket.IO (ver 5.3).

## 5.3 Eventos Socket.IO

### Cliente → servidor
- `room:join`
- `message:send`
- `suggestion:create`
- `vote:cast`
- `jam-link:share`

### Servidor → cliente
- `room:members-updated`
- `message:new`
- `suggestion:new`
- `vote:updated`
- `jam-link:shared`
- `room:error`

## 5.4 Reglas de seguridad para sockets

- Autenticar la conexión usando la sesión.
- Verificar membresía para cada evento.
- No confiar en `userId` enviado por el cliente; obtenerlo de la sesión.
- Validar longitud y formato del mensaje.
- Limitar frecuencia de eventos.
- No emitir mensajes a todas las salas; emitir solo a la sala correcta.
- Desconectar o revocar sesiones al cerrar sesión.
