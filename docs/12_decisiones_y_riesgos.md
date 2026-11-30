# 12. Decisiones, supuestos y riesgos

## Decisiones confirmadas

1. Nombre de trabajo: MusicMatch.
2. PWA responsive para móvil y escritorio.
3. Dos desarrolladores, VS Code, Git y GitHub.
4. Match disponible sin Spotify Premium.
5. Match inicial basado en preferencias musicales declaradas voluntariamente.
6. Salas sociales con chat, sugerencias y votos.
7. Jam remota oficial: ambos necesitan Premium.
8. Jam presencial: anfitrión Premium; invitados Free pueden participar conforme a Spotify.
9. MusicMatch comparte enlaces oficiales; no retransmite audio ni controla Jam por API no documentada.
10. Spotify será opcional; la aplicación debe funcionar si no se puede conectar.

## Riesgos y mitigaciones

### Restricciones de Spotify
**Riesgo:** cambios de política, acceso limitado a modo desarrollo o endpoints restringidos.  
**Mitigación:** mantener integración aislada, verificar documentación oficial en el momento de implementar y no hacer que el producto base dependa de ella.

### Uso de datos derivados
**Riesgo:** una puntuación basada en datos personales de escucha puede estar restringida.  
**Mitigación:** calcular Match a partir de preferencias que el usuario selecciona voluntariamente en MusicMatch y revisar política antes de cambiar la fuente de datos.

### Jam no automatizable
**Riesgo:** no hay API pública documentada para crear o controlar una Jam.  
**Mitigación:** el anfitrión la inicia en Spotify; pega y comparte el enlace en MusicMatch.

### Costes de despliegue
**Riesgo:** planes gratuitos cambian o tienen cuotas.  
**Mitigación:** desarrollo local primero; confirmar planes y límites antes de publicar.

### Complejidad del proyecto
**Riesgo:** intentar construir PWA, OAuth, sockets, DB y Jam al mismo tiempo.  
**Mitigación:** seguir el plan por fases y no integrar Spotify hasta que el producto base funcione.

## Pendientes antes de una versión pública

- Revisar política de Spotify vigente.
- Verificar elegibilidad y límites de la aplicación de Spotify.
- Definir política de privacidad y términos.
- Decidir proveedor de hosting y backups.
- Hacer pruebas de seguridad y carga apropiadas.
- Confirmar licencias y reglas para mostrar imágenes, metadatos y enlaces.
