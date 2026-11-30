# 1. Resumen, visión y alcance

## 1.1 Visión

MusicMatch es una aplicación web progresiva (PWA) para descubrir similitud entre los gustos musicales que dos personas declaran, compartir resultados y colaborar en salas sociales. La integración de Spotify será opcional y se utilizará solo para las funciones permitidas.

## 1.2 Objetivos

- Aprender frontend y backend mediante un proyecto real.
- Practicar HTTP, JSON, API REST, WebSockets, persistencia y autenticación.
- Trabajar en equipo usando ramas, commits, Pull Requests y revisión de código.
- Crear una interfaz adaptable a móvil y escritorio que pueda instalarse como PWA.
- Diseñar una experiencia social que siga funcionando aunque Spotify no esté conectado.

## 1.3 Dentro del MVP

1. Registro e inicio/cierre de sesión de MusicMatch.
2. Perfil básico.
3. Selección manual de artistas y canciones favoritas.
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
- Usar datos de escucha de Spotify para generar perfiles o puntuaciones derivadas sin autorización de política.
- Aplicación nativa para tiendas en la primera fase.
- Recomendador de IA, videollamadas o salas de muchos participantes.
- Servicio de producción de gran escala.

## 1.5 Usuarios y escenarios

**Usuario A:** crea una cuenta, selecciona gustos y crea una sala.

**Usuario B:** se registra, se une con el código, selecciona sus gustos y ambos ven el resultado.

**Modo social:** ambos pueden chatear, proponer canciones y votar sin Spotify.

**Modo Jam:** MusicMatch explica los requisitos y permite compartir la invitación oficial. Spotify gestiona la reproducción.

## 1.6 Reglas de producto para Jam

- **Remota:** para escuchar en dispositivos separados mediante Spotify Jam, asumir que ambos necesitan Premium.
- **Presencial:** un anfitrión Premium puede iniciar la Jam y admitir invitados Free conforme a las condiciones vigentes.
- **Sin Spotify:** la sala social sigue funcionando; se puede compartir una URL musical normal si se conoce.
- No verificar automáticamente el plan del usuario salvo que Spotify documente y permita una vía fiable. Mostrar requisitos y dejar que Spotify valide la participación.

## 1.7 Principios UX

- Mostrar requisitos antes de abrir Spotify.
- No bloquear registro ni Match por no conectar Spotify.
- Explicar qué información se guarda y permitir eliminarla.
- Usar nombres y enlaces de canciones aportados por el usuario en el modo manual.
- Distinguir claramente «compatibilidad de selecciones» de cualquier métrica oficial: el porcentaje es una métrica propia de MusicMatch.
