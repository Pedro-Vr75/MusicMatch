# 2. Requisitos e historias de usuario

## 2.1 Requisitos funcionales

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | Entrar con Spotify (crea la cuenta si no existe); correo y contraseña como alternativa | MVP |
| RF-02 | Cerrar sesión de forma segura | MVP |
| RF-03 | Crear y editar perfil | MVP |
| RF-04 | Leer de Spotify artistas y canciones top, recientes y con Me gusta; permitir añadir/eliminar a mano | MVP |
| RF-05 | Calcular Match entre los miembros de una sala con esos gustos | MVP |
| RF-06 | Crear sala privada con código aleatorio | MVP |
| RF-07 | Unirse a sala con código válido | MVP |
| RF-08 | Mostrar participantes de la sala | MVP |
| RF-09 | Enviar/recibir mensajes en tiempo real | MVP |
| RF-10 | Sugerir canciones y votar | MVP |
| RF-11 | Compartir enlace de Jam y explicar requisitos | MVP |
| RF-12 | Instalar PWA desde navegador compatible | MVP |
| RF-13 | Actualizar los gustos desde Spotify cuando el usuario lo pida | MVP |
| RF-14 | Eliminar cuenta y datos propios | MVP antes de publicación pública |

## 2.2 Requisitos no funcionales

- Responsive: móvil y escritorio.
- Seguridad: HTTPS en producción, validación de entradas, autorización por recurso.
- Rendimiento: solicitudes habituales respondidas rápidamente en el entorno de desarrollo.
- Accesibilidad: etiquetas de formularios, foco visible y contraste suficiente.
- Mantenibilidad: TypeScript, módulos y convenciones comunes.
- Observabilidad: errores registrados sin contraseñas ni tokens.
- Resiliencia: si Spotify falla o está desactivado, se puede entrar con correo y la sala sigue funcionando.
- Privacidad: recolectar solo los datos necesarios.

## 2.3 Historias de usuario

### HU-01 — Entrar con Spotify
Como usuario, quiero entrar con mi cuenta de Spotify para no tener que crear otra cuenta.
**Aceptación:** si no tengo cuenta se crea con mi nombre de Spotify; si ya entré antes, se usa la misma; si cancelo o Spotify da error, veo un mensaje claro. También puedo crear una cuenta con correo y contraseña.

### HU-02 — Mis gustos automáticos
Como usuario, quiero que la app sepa qué música escucho sin escribirla.
**Aceptación:** al entrar con Spotify se leen mis artistas y canciones más escuchados, mis recientes y mis Me gusta; veo cuántos se leyeron; puedo actualizarlos, añadir y borrar elementos a mano.

### HU-03 — Hacer Match
Como usuario, quiero comparar mis gustos de Spotify con los de un amigo.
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

### HU-08 — Entrar sin Spotify
Como usuario que no está en la lista de la app de Spotify, quiero poder usar las salas.
**Aceptación:** puedo registrarme con correo, añadir gustos a mano, chatear y votar; el Match usa lo que añadí.

## 2.4 Definición de terminado (Definition of Done)

- El código compila y pasa pruebas relevantes.
- Validaciones de frontend y backend.
- No hay secretos en el repositorio.
- Se revisa mediante Pull Request.
- README o documentación se actualiza.
- Se prueba con dos usuarios/sesiones distintas.
- Se informa de limitaciones conocidas.
