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
    S -. Integración opcional y autorizada .-> SP[Spotify Web API]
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
Módulo aislado y opcional. Debe ser posible deshabilitarlo sin romper el Match ni las salas.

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

## 3.5 Flujo de Match

1. Usuario A guarda selecciones.
2. Usuario B guarda selecciones.
3. El backend confirma que ambos tienen permiso para compararse.
4. Normaliza nombres/IDs de los elementos.
5. Calcula similitud de artistas y canciones.
6. Devuelve porcentaje, coincidencias y explicación del método.
7. No utiliza historial de escucha de Spotify.

## 3.6 Flujo de Jam

1. Los participantes abren la sección Jam.
2. Eligen presencial o remota.
3. MusicMatch muestra requisitos.
4. El anfitrión inicia la Jam en Spotify, si puede.
5. Copia el enlace de invitación oficial.
6. Pega el enlace en MusicMatch.
7. El backend valida que sea una URL permitida, guarda el enlace y lo difunde a miembros de la sala.
8. Cada participante abre Spotify y participa según sus derechos y las condiciones de Spotify.

MusicMatch no crea, controla ni retransmite la Jam.
