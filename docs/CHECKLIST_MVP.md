# Checklist de entrega del MVP

## Producto base
- [ ] Entrar con Spotify (cuenta creada automáticamente)
- [x] Registro/login/logout con correo como alternativa
- [ ] Perfil editable
- [ ] Gustos leídos de Spotify (top, recientes y Me gusta) y editables a mano
- [x] Match con método explicado
- [x] Crear sala
- [x] Unirse con código
- [x] Chat en tiempo real
- [x] Sugerencias de canciones
- [x] Votaciones
- [x] Compartir enlace oficial de Jam
- [ ] Avisos correctos para Jam remota/presencial
- [ ] PWA instalable
- [x] README de instalación local

## Seguridad
- [x] Contraseñas con hash seguro
- [x] Cookies de sesión configuradas
- [x] Validación en backend
- [x] Autorización por sala y recurso
- [x] Rate limiting
- [x] No secretos en GitHub
- [x] Eliminación de cuenta/datos

## Pruebas
- [x] Dos usuarios simultáneos
- [ ] Match con datos reales de Spotify de dos cuentas
- [x] Match y sala con cuentas de correo
- [x] Voto duplicado bloqueado
- [x] Usuario no miembro bloqueado
- [x] Integración Spotify deshabilitada sin romper la app
- [ ] Prueba Android
- [ ] Prueba iOS/Safari si está disponible

## Verificación (2 de diciembre de 2026)

- `npm test`: 54 pruebas del backend pasan (auth, gustos, Match, salas, tiempo real, Spotify simulado).
- `npm run typecheck`: backend y build del frontend sin errores.
- Prueba en navegador con dos usuarios a la vez (escritorio y celular): registro con correo, gustos a mano, crear sala, entrar con el código en minúsculas, Match del 50 % calculado bien, chat, propuesta y voto en tiempo real.
- Falta probar con cuentas reales de Spotify, en un Android y en un iPhone, y la instalación de la PWA.
