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

## 5.2 Endpoints previstos

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Crear cuenta | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| POST | `/api/auth/logout` | Cerrar sesión | Sí |
| GET | `/api/users/me` | Perfil actual | Sí |
| PATCH | `/api/users/me` | Actualizar perfil | Sí |
| DELETE | `/api/users/me` | Eliminar cuenta | Sí |
| GET | `/api/preferences` | Listar preferencias propias | Sí |
| POST | `/api/preferences` | Añadir preferencia | Sí |
| DELETE | `/api/preferences/:id` | Eliminar preferencia propia | Sí |
| POST | `/api/matches` | Calcular Match con usuario autorizado | Sí |
| GET | `/api/matches/:id` | Consultar resultado autorizado | Sí |
| POST | `/api/rooms` | Crear sala | Sí |
| POST | `/api/rooms/join` | Unirse con código | Sí |
| GET | `/api/rooms/:id` | Consultar sala si se es miembro | Sí |
| POST | `/api/rooms/:id/close` | Cerrar sala si se es anfitrión | Sí |
| GET | `/api/rooms/:id/messages` | Consultar mensajes paginados | Sí |
| POST | `/api/rooms/:id/suggestions` | Crear sugerencia | Sí |
| POST | `/api/suggestions/:id/votes` | Crear/actualizar voto | Sí |
| POST | `/api/rooms/:id/jam-link` | Compartir enlace Jam oficial | Sí |
| GET | `/api/health` | Estado de servicio | No |
| GET | `/api/spotify/auth` | Iniciar OAuth opcional | Sí |
| GET | `/api/spotify/callback` | Callback OAuth | No, usa `state` |
| GET | `/api/spotify/search` | Búsqueda permitida, si el acceso está disponible | Sí |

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
