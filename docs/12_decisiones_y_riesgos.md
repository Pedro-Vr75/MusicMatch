# 12. Decisiones, supuestos y riesgos

## Decisiones confirmadas

1. Nombre de trabajo: MusicMatch.
2. PWA responsive para móvil y escritorio.
3. Dos desarrolladores, VS Code, Git y GitHub.
4. Entrar con Spotify es el flujo principal; correo y contraseña quedan como alternativa.
5. El Match usa lo que la app lee de Spotify (top, recientes y Me gusta) más lo que el usuario añade a mano. Decidido por Pedro el 2026-11-30.
6. Salas sociales con chat, sugerencias y votos.
7. Jam remota oficial: ambos necesitan Premium.
8. Jam presencial: anfitrión Premium; invitados Free pueden participar conforme a Spotify.
9. MusicMatch comparte enlaces oficiales; no retransmite audio ni controla Jam por API no documentada.
10. Spotify se puede desactivar (`SPOTIFY_ENABLED=false`) y la app sigue funcionando con correo.

## Riesgos y mitigaciones

### Restricciones de Spotify
**Riesgo:** cambios de política, acceso limitado a modo desarrollo o endpoints restringidos.  
**Mitigación:** mantener integración aislada, verificar documentación oficial en el momento de implementar y no hacer que el producto base dependa de ella.

### Uso de datos derivados
**Riesgo:** una puntuación basada en datos personales de escucha puede estar restringida.  
**Situación:** la política de desarrolladores de Spotify restringe crear métricas derivadas de la escucha del usuario, y el Match ahora se calcula con esos datos. Es una zona gris.  
**Mitigación:** mantener la app en modo desarrollo (máximo 5 cuentas, uso entre amigos), no guardar tokens ni historial, dejar que el usuario borre sus datos y revisar la política, o pedir permiso a Spotify, antes de abrirla al público.

### Jam no automatizable
**Riesgo:** no hay API pública documentada para crear o controlar una Jam.  
**Mitigación:** el anfitrión la inicia en Spotify; pega y comparte el enlace en MusicMatch.

### Costes de despliegue
**Riesgo:** planes gratuitos cambian o tienen cuotas.  
**Mitigación:** desarrollo local primero; confirmar planes y límites antes de publicar.

### Complejidad del proyecto
**Riesgo:** intentar construir PWA, OAuth, sockets, DB y Jam al mismo tiempo.  
**Mitigación:** seguir el plan por fases; el producto base y las salas se construyeron antes que Spotify.

## Pendientes antes de una versión pública

- Revisar política de Spotify vigente.
- Verificar elegibilidad y límites de la aplicación de Spotify.
- Definir política de privacidad y términos.
- Decidir proveedor de hosting y backups.
- Hacer pruebas de seguridad y carga apropiadas.
- Confirmar licencias y reglas para mostrar imágenes, metadatos y enlaces.
