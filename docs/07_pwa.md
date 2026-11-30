# 7. PWA: instalación y comportamiento

## 7.1 Objetivo

Publicar una sola interfaz web que funcione en Android, iOS y escritorio y que pueda añadirse a la pantalla de inicio.

## 7.2 Componentes

- Web App Manifest: nombre, iconos, colores, `start_url` y `display: standalone`.
- Service Worker: caché de recursos estáticos y estrategia de actualización.
- HTTPS en producción.
- Diseño responsive y navegación usable con pantalla táctil.
- Página de fallback cuando no haya conexión.

## 7.3 Dependencia

`vite-plugin-pwa` permite generar y configurar manifest/service worker con Vite. Revisar su documentación antes de definir la estrategia exacta.

## 7.4 Qué funciona sin conexión

Puede funcionar:
- Cargar el shell estático de la aplicación, si está en caché.
- Mostrar un aviso offline.
- Mostrar preferencias locales previamente guardadas si se implementa ese comportamiento con cuidado.

No funciona sin conexión:
- Login contra backend.
- Guardar cambios en el servidor.
- Chat y votaciones en tiempo real.
- Consultas a Spotify.
- Abrir una Jam o reproducir música mediante Spotify.

## 7.5 Instalación

- Android: Chrome u otro navegador compatible puede ofrecer «Instalar aplicación» o «Añadir a pantalla de inicio».
- iOS: Safari → Compartir → Añadir a pantalla de inicio; los pasos exactos varían según la versión.
- No se necesita publicar en tiendas para instalar como PWA.
- HTTPS es necesario para las capacidades de service worker en producción, salvo excepciones locales de desarrollo.

## 7.6 PWA no equivale a aplicación nativa

La PWA no puede garantizar capacidades nativas como ejecución permanente en segundo plano. No prometer notificaciones o sincronización que el sistema operativo pueda restringir.
