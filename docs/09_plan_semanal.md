# 9. Plan de desarrollo y aprendizaje: 10 semanas

Ritmo previsto: 1 hora al día, 5 días por semana por persona. Es una estimación; el ritmo real dependerá de su experiencia y de los cambios de Spotify.

## Semana 1 — Fundamentos y entorno
**Aprender:** terminal, npm, Git, HTML/CSS, React, TypeScript y HTTP.
**Construir:** repositorio, frontend Vite, backend Express y endpoint `/api/health`.
**Entregable:** React muestra estado del backend.
**Prueba:** ambos ejecutan el proyecto localmente.

## Semana 2 — Interfaz y PWA básica
**Aprender:** componentes, props, estado, formularios y responsive design.
**Construir:** Home, navegación, perfil de demostración, manifest e iconos.
**Entregable:** interfaz adaptable e instalable en un dispositivo compatible.
**Prueba:** comprobar vista móvil y escritorio.

## Semana 3 — Backend y base de datos
**Aprender:** REST, JSON, SQL, Prisma, migraciones y validación.
**Construir:** PostgreSQL local, modelo User y preferencias.
**Entregable:** endpoints para guardar y consultar gustos.
**Prueba:** validaciones de datos y persistencia tras reiniciar el servidor.

## Semana 4 — Autenticación
**Aprender:** sesiones, cookies, hashing, middleware y autorización.
**Construir:** registro, login, logout y protección de rutas.
**Entregable:** cada usuario ve y modifica solo su perfil.
**Prueba:** intento de acceso a datos de otro usuario debe fallar.

## Semana 5 — Match musical
**Aprender:** conjuntos, normalización, algoritmos y pruebas unitarias.
**Construir:** selección manual de artistas/canciones, cálculo y visualización.
**Entregable:** resultado explicado con elementos comunes.
**Prueba:** casos sin coincidencias, coincidencia total, listas vacías y duplicados.

## Semana 6 — Salas e invitaciones
**Aprender:** relaciones de base de datos, códigos aleatorios y autorización.
**Construir:** crear sala, unirse por código, listar miembros y cerrar sala.
**Entregable:** dos usuarios pueden entrar a la misma sala.
**Prueba:** código inválido, sala cerrada, usuario no autorizado.

## Semana 7 — Tiempo real
**Aprender:** eventos Socket.IO, rooms, reconexión y límites.
**Construir:** chat, presencia básica, sugerencias y votos.
**Entregable:** cambios aparecen en ambos navegadores.
**Prueba:** dos navegadores, desconexión, reconexión y voto duplicado.

## Semana 8 — Jam y enlaces
**Aprender:** validación de URL, políticas de integración y UX condicional.
**Construir:** selector presencial/remota, avisos de requisitos y compartir enlace oficial.
**Entregable:** la sala comparte un enlace; no intenta crear una Jam por API.
**Prueba:** Free/Free, Premium/Free y Premium/Premium muestran mensajes correctos.

## Semana 9 — Integración opcional de Spotify
**Aprender:** OAuth, scopes, `state`, tokens, límites y errores HTTP.
**Construir:** solo endpoints documentados y autorizados que estén disponibles para la app.
**Entregable:** integración aislada detrás de una configuración.
**Prueba:** si Spotify falla o está deshabilitado, Match y salas siguen funcionando.
**Condición:** revisar las políticas y límites vigentes antes de empezar esta semana.

## Semana 10 — Pruebas y publicación
**Aprender:** variables de entorno, logs, despliegue y README.
**Construir:** despliegue frontend/backend/DB, PWA y documentación.
**Entregable:** URL de prueba, manual de uso y demo.
**Prueba:** flujo completo desde dos dispositivos y cuentas distintas.

## Rutina sugerida por sesión

- 10 min: revisar issue y objetivo.
- 35 min: programar.
- 10 min: probar.
- 5 min: commit o actualizar notas.

## Condición para avanzar

No pasar a la siguiente semana si no pueden explicar qué hace el código entregado y reproducir la funcionalidad desde un entorno limpio.
