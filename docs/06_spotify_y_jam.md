# 6. Integración Spotify y diseño de Jam

## 6.1 Regla de diseño

Entrar con Spotify es el flujo principal: con un clic la app sabe qué escucha cada persona y la sala calcula el Match con esos datos. Si Spotify está desactivado (`SPOTIFY_ENABLED=false`) o alguien no está en la lista de usuarios de la app, puede entrar con correo y añadir sus gustos a mano.

## 6.2 Qué sí hará MusicMatch

- Permitir pegar y compartir enlaces de canciones o playlists.
- Iniciar sesión con Spotify y leer, con los permisos `user-top-read`, `user-library-read` y `user-read-recently-played`:
  - 50 artistas más escuchados (últimos 6 meses y de siempre).
  - 50 canciones más escuchadas, 50 reproducidas recientemente y hasta 200 con Me gusta.
  - El primer artista de cada canción también cuenta como artista.
- Guardar esos nombres como preferencias de origen Spotify y usarlos en el Match.
- Explicar cómo iniciar una Jam oficial.
- Permitir que el anfitrión pegue el enlace de invitación que Spotify genera.
- Compartir ese enlace con los miembros de la sala.
- Mantener chat, votos y sugerencias propios de MusicMatch.

## 6.3 Qué no hará

- No retransmitirá audio de Spotify.
- No implementará endpoints privados o no documentados para crear una Jam.
- No afirmará que la Web API controla la sesión Jam.
- No dará por hecho que la cuenta es Premium a partir de datos que no están disponibles o no están permitidos.
- No guardará tokens de Spotify ni el historial completo; solo nombres de artistas y canciones.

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

### Plan de cada persona (Premium o Free)

Spotify no informa el plan a las apps en modo desarrollo: desde febrero de 2026 el campo `product` ya no aparece en `GET /me` para ellas (solo en apps con cuota extendida). Por eso cada persona lo indica en **Mi perfil** («Sí, tengo Premium», «No, uso Spotify Free» o «Prefiero no decirlo»), y se guarda en `User.spotifyPremium` (`true`, `false` o `null`).

- En la sala, quien marcó Premium lleva la etiqueta **Premium**.
- En modalidad remota se avisa quién no tiene Premium y quién no lo ha indicado.
- En modalidad presencial se avisa a quien marcó Free que otra persona con Premium tendrá que iniciar la Jam.
- Es lo que dice cada persona, no un dato verificado: MusicMatch nunca bloquea a nadie por esto, solo avisa.

## 6.6 OAuth y credenciales

- La app de Spotify for Developers se crea con **Web API** y la Redirect URI `http://127.0.0.1:5173/api/spotify/callback` (en producción, la de tu dominio).
- En modo desarrollo el dueño necesita Premium y solo pueden entrar 5 cuentas, añadidas en **User Management**.
- Se usa Authorization Code con PKCE: basta el Client ID, no hace falta Client Secret.
- `client_secret` nunca en frontend ni en GitHub.
- Usar `state` para proteger el callback OAuth.
- Pedir solo scopes imprescindibles.
- Los tokens no se guardan: se usan en el callback y se descartan.
- «Actualizar desde Spotify» en Mis gustos vuelve a leer los datos.
- Respetar rate limits y `Retry-After`.
- Si Spotify responde 403 (usuario no añadido en User Management) se muestra un aviso y se ofrece entrar con correo.

## 6.7 Documentación oficial para verificar antes de implementar

- Spotify Developer Policy: https://developer.spotify.com/policy
- Spotify Web API: https://developer.spotify.com/documentation/web-api
- Spotify Authorization: https://developer.spotify.com/documentation/web-api/concepts/authorization
- Spotify Jam (ayuda de Spotify): https://support.spotify.com/
- Dashboard de desarrolladores: https://developer.spotify.com/dashboard/

Las políticas, planes, endpoints y requisitos pueden cambiar. Verificar las páginas oficiales el día de la implementación; no basar la arquitectura en datos antiguos ni en endpoints no documentados.
