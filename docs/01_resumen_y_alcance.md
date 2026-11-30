# 1. Resumen, visión y alcance

## 1.1 Visión

MusicMatch es una aplicación web progresiva (PWA) para descubrir la similitud musical entre amigos y colaborar en salas sociales. La forma principal de entrar es **con Spotify**: al iniciar sesión la app lee los artistas y canciones que más escucha cada persona y sus canciones con Me gusta, y la sala calcula el porcentaje de Match entre sus miembros con esos datos. El correo y la contraseña quedan como alternativa.

## 1.2 Objetivos

- Aprender frontend y backend mediante un proyecto real.
- Practicar HTTP, JSON, API REST, WebSockets, persistencia y autenticación.
- Trabajar en equipo usando ramas, commits, Pull Requests y revisión de código.
- Crear una interfaz adaptable a móvil y escritorio que pueda instalarse como PWA.
- Conseguir que entrar con Spotify sea suficiente para tener los gustos listos, sin escribirlos a mano.
- Que la sala social siga funcionando para quien entre con correo.

## 1.3 Dentro del MVP

1. Entrar con Spotify (la cuenta se crea sola); correo y contraseña como alternativa.
2. Perfil básico.
3. Gustos leídos de Spotify (top, recientes y Me gusta), con la opción de añadir o quitar elementos a mano.
4. Cálculo de Match mediante algoritmo transparente.
5. Crear sala, unirse mediante código y ver participantes.
6. Chat de texto en tiempo real.
7. Sugerir canciones y votar.
8. Compartir un enlace de Spotify Jam generado desde Spotify.
9. Diseño responsive y PWA instalable.
10. Manejo de errores, pruebas básicas y documentación.

## 1.4 Fuera del MVP

- Transmitir o retransmitir audio de Spotify.
- Crear o controlar una Spotify Jam mediante endpoints privados/no documentados.
- Garantizar que la música se reproduzca desde MusicMatch.
- Abrir la app a más de 5 cuentas de Spotify (límite del modo desarrollo) o al público sin revisar la política de Spotify (ver [12](12_decisiones_y_riesgos.md)).
- Aplicación nativa para tiendas en la primera fase.
- Recomendador de IA, videollamadas o salas de muchos participantes.
- Servicio de producción de gran escala.

## 1.5 Usuarios y escenarios

**Usuario A:** entra con Spotify, la app lee sus gustos y crea una sala.

**Usuario B:** entra con Spotify, se une con el código y ambos ven el porcentaje de Match y lo que tienen en común.

**Modo social:** ambos pueden chatear, proponer canciones y votar; quien entró con correo también.

**Modo Jam:** MusicMatch explica los requisitos y permite compartir la invitación oficial. Spotify gestiona la reproducción.

## 1.6 Reglas de producto para Jam

- **Remota:** para escuchar en dispositivos separados mediante Spotify Jam, asumir que ambos necesitan Premium.
- **Presencial:** un anfitrión Premium puede iniciar la Jam y admitir invitados Free conforme a las condiciones vigentes.
- **Cuenta de correo:** la sala social sigue funcionando para quien no entra con Spotify; se puede compartir una URL musical normal si se conoce.
- No verificar automáticamente el plan del usuario salvo que Spotify documente y permita una vía fiable. Mostrar requisitos y dejar que Spotify valide la participación.

## 1.7 Principios UX

- Mostrar requisitos antes de abrir Spotify.
- Ofrecer «Entrar con Spotify» como opción principal, sin bloquear a quien prefiera correo.
- Explicar qué datos de Spotify se leen y que el token no se guarda.
- Explicar qué información se guarda y permitir eliminarla.
- Distinguir claramente «compatibilidad musical» de cualquier métrica oficial: el porcentaje es una métrica propia de MusicMatch.
