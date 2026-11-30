# 2. Requisitos e historias de usuario

## 2.1 Requisitos funcionales

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | Registrar e iniciar sesión en MusicMatch | MVP |
| RF-02 | Cerrar sesión de forma segura | MVP |
| RF-03 | Crear y editar perfil | MVP |
| RF-04 | Añadir/eliminar artistas y canciones favoritas manualmente | MVP |
| RF-05 | Calcular Match entre dos perfiles | MVP |
| RF-06 | Crear sala privada con código aleatorio | MVP |
| RF-07 | Unirse a sala con código válido | MVP |
| RF-08 | Mostrar participantes de la sala | MVP |
| RF-09 | Enviar/recibir mensajes en tiempo real | MVP |
| RF-10 | Sugerir canciones y votar | MVP |
| RF-11 | Compartir enlace de Jam y explicar requisitos | MVP |
| RF-12 | Instalar PWA desde navegador compatible | MVP |
| RF-13 | Integrar búsqueda Spotify opcional, sujeto a acceso/políticas | Posterior |
| RF-14 | Eliminar cuenta y datos propios | MVP antes de publicación pública |

## 2.2 Requisitos no funcionales

- Responsive: móvil y escritorio.
- Seguridad: HTTPS en producción, validación de entradas, autorización por recurso.
- Rendimiento: solicitudes habituales respondidas rápidamente en el entorno de desarrollo.
- Accesibilidad: etiquetas de formularios, foco visible y contraste suficiente.
- Mantenibilidad: TypeScript, módulos y convenciones comunes.
- Observabilidad: errores registrados sin contraseñas ni tokens.
- Resiliencia: la app base funciona sin Spotify.
- Privacidad: recolectar solo los datos necesarios.

## 2.3 Historias de usuario

### HU-01 — Crear cuenta
Como usuario, quiero crear una cuenta para guardar mi perfil y mis gustos.
**Aceptación:** correo válido, contraseña protegida, mensajes de error claros, correo único.

### HU-02 — Elegir mis gustos
Como usuario, quiero añadir artistas y canciones para expresar mis preferencias.
**Aceptación:** puedo añadir, editar y eliminar elementos; no necesito conectar Spotify.

### HU-03 — Hacer Match
Como usuario, quiero comparar mis selecciones con las de un amigo.
**Aceptación:** ambos perfiles pertenecen a la sala; el resultado muestra el método y los elementos compartidos.

### HU-04 — Crear sala
Como usuario, quiero crear una sala e invitar a un amigo.
**Aceptación:** el código es único, aleatorio y puede expirar o cerrarse.

### HU-05 — Chatear
Como participante, quiero enviar mensajes a los miembros de mi sala.
**Aceptación:** solo miembros autorizados reciben mensajes; límites de longitud y frecuencia.

### HU-06 — Proponer y votar
Como participante, quiero sugerir canciones y votar.
**Aceptación:** la sugerencia se valida; un usuario no puede duplicar votos para la misma sugerencia.

### HU-07 — Compartir Jam
Como participante, quiero compartir un enlace oficial de Spotify Jam.
**Aceptación:** se explica que MusicMatch no crea la Jam; el usuario inicia la Jam en Spotify y pega el enlace. La sala informa los requisitos de Free/Premium.

### HU-08 — Seguir sin Spotify
Como usuario Free o sin cuenta Spotify, quiero utilizar Match y salas sociales.
**Aceptación:** registro, gustos, Match, chat y votos no dependen de Spotify.

## 2.4 Definición de terminado (Definition of Done)

- El código compila y pasa pruebas relevantes.
- Validaciones de frontend y backend.
- No hay secretos en el repositorio.
- Se revisa mediante Pull Request.
- README o documentación se actualiza.
- Se prueba con dos usuarios/sesiones distintas.
- Se informa de limitaciones conocidas.
