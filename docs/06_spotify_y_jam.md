# 6. Integración Spotify y diseño de Jam

## 6.1 Regla de diseño

MusicMatch no debe necesitar Spotify para funcionar. La integración se añade como capacidad opcional y puede estar desactivada si el acceso de desarrollo no está disponible.

## 6.2 Qué sí hará MusicMatch

- Permitir pegar y compartir enlaces de canciones o playlists.
- Opcionalmente, buscar contenido usando endpoints permitidos de Spotify, si la aplicación y el usuario cumplen las condiciones.
- Explicar cómo iniciar una Jam oficial.
- Permitir que el anfitrión pegue el enlace de invitación que Spotify genera.
- Compartir ese enlace con los miembros de la sala.
- Mantener chat, votos y sugerencias propios de MusicMatch.

## 6.3 Qué no hará

- No retransmitirá audio de Spotify.
- No implementará endpoints privados o no documentados para crear una Jam.
- No afirmará que la Web API controla la sesión Jam.
- No dará por hecho que la cuenta es Premium a partir de datos que no están disponibles o no están permitidos.
- No creará perfiles derivados de hábitos de escucha sin confirmar el permiso de política correspondiente.

## 6.4 Matriz de modalidad

| Modalidad | Anfitrión | Invitado | Experiencia |
|---|---|---|---|
| Remota | Premium | Premium | Jam oficial remota, según condiciones de Spotify |
| Remota | Premium | Free | MusicMatch social; informar que Jam remota requiere Premium |
| Presencial | Premium | Free | El invitado puede participar en la Jam presencial conforme a Spotify |
| Presencial | Premium | Premium | Jam presencial oficial |
| Cualquiera | Free | Free | Sala social MusicMatch; no prometer creación de Jam oficial |

## 6.5 UX para Jam

La pantalla debe mostrar:
- Selector Presencial / Remota.
- Requisitos de la modalidad.
- Instrucciones para abrir Spotify.
- Campo para pegar enlace de invitación.
- Botón «Compartir enlace en la sala».
- Botón «Abrir Spotify».
- Aviso: «La reproducción la gestiona Spotify. MusicMatch no reproduce audio».

Para modalidad remota, mostrar antes de continuar: «Ambos participantes necesitan Spotify Premium para participar en una Jam remota oficial».

Para modalidad presencial, mostrar: «El anfitrión necesita Premium. Los invitados Free pueden participar conforme a las condiciones de Spotify».

## 6.6 OAuth y credenciales

- Crear aplicación en Spotify for Developers solo cuando se llegue a la fase de integración.
- Revisar límites de modo desarrollo, usuarios permitidos, scopes y cambios recientes.
- Usar Authorization Code con PKCE o flujo de servidor apropiado para el caso.
- `client_secret` nunca en frontend ni en GitHub.
- Usar `state` para proteger el callback OAuth.
- Pedir solo scopes imprescindibles.
- Guardar tokens en backend; cifrar refresh tokens si se persisten.
- Tener un botón para desconectar Spotify y eliminar tokens.
- Respetar rate limits y `Retry-After`.
- Si Spotify no autoriza la aplicación o restringe el endpoint, desactivar la función y mantener el modo manual.

## 6.7 Documentación oficial para verificar antes de implementar

- Spotify Developer Policy: https://developer.spotify.com/policy
- Spotify Web API: https://developer.spotify.com/documentation/web-api
- Spotify Authorization: https://developer.spotify.com/documentation/web-api/concepts/authorization
- Spotify Jam (ayuda de Spotify): https://support.spotify.com/
- Dashboard de desarrolladores: https://developer.spotify.com/dashboard/

Las políticas, planes, endpoints y requisitos pueden cambiar. Verificar las páginas oficiales el día de la implementación; no basar la arquitectura en datos antiguos ni en endpoints no documentados.
