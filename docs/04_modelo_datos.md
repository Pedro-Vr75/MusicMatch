# 4. Modelo de datos

## 4.1 Entidades del MVP

### User
- `id`: UUID
- `username`: único
- `email`: único, opcional (las cuentas creadas con Spotify no tienen)
- `passwordHash`: hash Argon2id, opcional
- `spotifyId`: único, opcional; id de la cuenta de Spotify vinculada
- `spotifySyncedAt`: última vez que se leyeron los gustos de Spotify
- `createdAt`, `updatedAt`

### MusicPreference
- `id`: UUID
- `userId`: FK a User
- `type`: `ARTIST` o `TRACK`
- `name`: nombre mostrado
- `normalizedName`: clave normalizada para comparación
- `source`: `MANUAL` o `SPOTIFY`; al actualizar desde Spotify solo se reemplazan las de origen `SPOTIFY`
- `externalUrl`: opcional; enlace musical, no necesariamente validado como URI de Spotify
- `createdAt`

Restricción sugerida: `userId + type + normalizedName` único para evitar duplicados.

### Room
- `id`: UUID
- `code`: código aleatorio único
- `hostId`: FK a User
- `mode`: `PRESENTIAL` o `REMOTE`
- `status`: `OPEN` o `CLOSED`
- `createdAt`, `expiresAt`

### RoomMember
- `roomId`: FK a Room
- `userId`: FK a User
- `joinedAt`
- PK compuesta `roomId + userId`

### MatchResult
- `id`: UUID
- `userAId`, `userBId`: FK a User
- `artistSimilarity`: decimal 0–100
- `trackSimilarity`: decimal 0–100
- `score`: decimal 0–100
- `createdAt`

Guarda solo lo necesario y permite borrar resultados asociados cuando un usuario elimina su cuenta.

### Message
- `id`: UUID
- `roomId`: FK a Room
- `userId`: FK a User
- `content`: texto con límite
- `createdAt`

### SongSuggestion
- `id`: UUID
- `roomId`: FK a Room
- `userId`: FK a User
- `title`, `artist`
- `externalUrl`: opcional
- `createdAt`

### SongVote
- `suggestionId`: FK a SongSuggestion
- `userId`: FK a User
- `value`: por ejemplo `1` para voto positivo
- PK compuesta `suggestionId + userId`

### JamInvitation
- `id`: UUID
- `roomId`: FK a Room
- `createdBy`: FK a User
- `invitationUrl`
- `createdAt`, `expiresAt`

## 4.2 Relaciones

```mermaid
erDiagram
    USER ||--o{ MUSIC_PREFERENCE : selects
    USER ||--o{ ROOM : hosts
    ROOM ||--o{ ROOM_MEMBER : contains
    USER ||--o{ ROOM_MEMBER : joins
    ROOM ||--o{ MESSAGE : contains
    USER ||--o{ MESSAGE : writes
    ROOM ||--o{ SONG_SUGGESTION : has
    USER ||--o{ SONG_SUGGESTION : proposes
    SONG_SUGGESTION ||--o{ SONG_VOTE : receives
    USER ||--o{ SONG_VOTE : casts
    ROOM ||--o{ JAM_INVITATION : shares
```

## 4.3 Notas de implementación

- Utilizar UUIDs o IDs no predecibles.
- Definir `onDelete` de forma consciente; no dejar datos huérfanos.
- Los códigos de sala deben tener suficiente entropía y expiración.
- Las URL se validan en backend y solo se permiten destinos esperados.
- Los tokens de Spotify no se guardan: se usan durante el login para leer los gustos y se descartan.
- De Spotify solo se guardan nombres de artistas y canciones como preferencias del usuario, que puede borrarlas o borrar su cuenta.
