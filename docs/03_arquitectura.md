# 3. Arquitectura técnica

## 3.1 Vista lógica

```mermaid
flowchart TD
    A[Usuario A: navegador/PWA] --> F[Frontend React + TypeScript]
    B[Usuario B: navegador/PWA] --> F
    F -->|HTTPS REST| API[Backend Node.js + Express]
    F <-->|WebSocket| IO[Socket.IO]
    API --> S[Servicios de dominio]
    IO --> S
    S --> DB[(PostgreSQL)]
    S -->|OAuth PKCE + lectura de gustos| SP[Spotify Web API]
    SP -. Enlace Jam oficial .-> U[Aplicación Spotify del usuario]
```

## 3.2 Capas

### Frontend
Responsable de las páginas, formularios, accesibilidad, estado visual y llamadas al backend. No guarda secretos de Spotify ni decide permisos críticos.

### Backend
Responsable de autenticación, autorización, validación, lógica del Match, gestión de salas, persistencia y Socket.IO.

### Persistencia
PostgreSQL guarda usuarios, preferencias, salas, miembros, mensajes, sugerencias, votos y enlaces compartidos.

### Integración Spotify
Es la forma principal de entrar. `routes/spotify.ts` hace el login (Authorization Code con PKCE, sin Client Secret) y `services/spotify.ts` lee los gustos. Se puede desactivar con `SPOTIFY_ENABLED=false`: entonces se entra con correo y todo lo demás sigue funcionando.

## 3.3 Arquitectura de carpetas

```text
musicmatch/
├── frontend/
│   ├── public/
│   │   ├── icons/
│   │   └── sounds/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── sockets/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── tests/
│   └── package.json
├── docs/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── .gitignore
├── .env.example
├── package.json
└── README.md
```

## 3.4 Patrones sencillos

- Routes: definen rutas HTTP.
- Controllers: traducen HTTP a operaciones de aplicación.
- Services: contienen reglas de negocio.
- Repositories/Prisma: acceso a datos.
- Middleware: sesión, permisos, límites y errores.
- Socket handlers: validan y procesan eventos en tiempo real.

No crear microservicios en el MVP. Un backend modular es suficiente.

## 3.5 Flujo de entrada con Spotify

1. El usuario pulsa «Entrar con Spotify»; el backend genera `state` y `code_verifier` (PKCE), los guarda en una cookie temporal y redirige a Spotify.
2. Spotify vuelve a `/api/spotify/callback` con un código; el backend comprueba `state` y lo cambia por un token.
3. Con ese token lee `/me`, sus artistas y canciones top, sus últimas 50 reproducciones y hasta 200 canciones con Me gusta. El token no se guarda.
4. Busca la cuenta con ese `spotifyId` o la crea; si ya había sesión con correo, vincula Spotify a esa cuenta.
5. Reemplaza las preferencias de origen `SPOTIFY` (las manuales se conservan) y crea la sesión.

## 3.6 Flujo de Match

1. Los dos usuarios están en la misma sala.
2. El backend confirma que ambos son miembros.
3. Toma las preferencias de cada uno (Spotify + manuales) y normaliza los nombres.
4. Calcula la similitud de Jaccard de artistas (60 %) y canciones (40 %).
5. Devuelve porcentaje, coincidencias y explicación del método.

## 3.7 Flujo de Jam

1. Los participantes abren la sección Jam.
2. Eligen presencial o remota.
3. MusicMatch muestra requisitos.
4. El anfitrión inicia la Jam en Spotify, si puede.
5. Copia el enlace de invitación oficial.
6. Pega el enlace en MusicMatch.
7. El backend valida que sea una URL permitida, guarda el enlace y lo difunde a miembros de la sala.
8. Cada participante abre Spotify y participa según sus derechos y las condiciones de Spotify.

MusicMatch no crea, controla ni retransmite la Jam.
