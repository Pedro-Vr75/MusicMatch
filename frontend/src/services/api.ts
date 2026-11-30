import type {
  ChatMessage,
  ImportItem,
  MemberMatch,
  NewPreference,
  Preference,
  RoomDetails,
  RoomSummary,
  Suggestion,
  User,
} from '../types/api'

/** Error con el mensaje que envía el backend, listo para mostrar al usuario. */
export class ApiError extends Error {
  status: number
  code: string
  fields: { path: string; message: string }[]

  constructor(status: number, code: string, message: string, fields: ApiError['fields'] = []) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

/** Hace una petición al backend. Las cookies de sesión viajan solas (mismo origen). */
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'No hay conexión con el servidor')
  }
  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = data?.error
    const fields = err?.fields ?? []
    const detail = fields.length ? `: ${fields.map((f: { message: string }) => f.message).join(', ')}` : ''
    throw new ApiError(res.status, err?.code ?? 'UNKNOWN', `${err?.message ?? 'Error inesperado'}${detail}`, fields)
  }
  return data as T
}

export const api = {
  health: () => request<{ status: 'ok'; app: string }>('GET', '/health'),

  // Autenticación
  me: () => request<{ user: User }>('GET', '/users/me'),
  register: (input: { username: string; email: string; password: string }) =>
    request<{ user: User }>('POST', '/auth/register', input),
  login: (input: { email: string; password: string }) => request<{ user: User }>('POST', '/auth/login', input),
  logout: () => request<void>('POST', '/auth/logout'),
  updateMe: (input: { username: string }) => request<{ user: User }>('PATCH', '/users/me', input),
  deleteMe: (password: string) => request<void>('DELETE', '/users/me', { password }),

  // Gustos
  listPreferences: () => request<{ items: Preference[] }>('GET', '/preferences'),
  addPreference: (input: NewPreference) => request<{ item: Preference }>('POST', '/preferences', input),
  updatePreference: (id: string, patch: { name?: string; artistName?: string }) =>
    request<{ item: Preference }>('PATCH', `/preferences/${id}`, patch),
  deletePreference: (id: string) => request<void>('DELETE', `/preferences/${id}`),
  replacePreferences: (items: NewPreference[], source: 'MANUAL' | 'SPOTIFY') =>
    request<{ items: Preference[] }>('PUT', `/preferences?source=${source}`, { items }),

  importPreferences: (items: NewPreference[], mode: 'merge' | 'replace') =>
    request<{ items: Preference[] }>('POST', '/preferences/import', { items, mode }),

  // Spotify
  spotifyStatus: () => request<{ enabled: boolean }>('GET', '/spotify/status'),
  spotifyImport: () => request<{ timeRange: string; items: ImportItem[]; createdAt: string }>('GET', '/spotify/import'),
  discardSpotifyImport: () => request<void>('DELETE', '/spotify/import'),
  /** El login con Spotify es una navegación completa, no un fetch. */
  spotifyAuthUrl: (range: string) => `/api/spotify/auth?range=${encodeURIComponent(range)}`,

  // Salas
  listRooms: () => request<{ rooms: RoomSummary[] }>('GET', '/rooms'),
  createRoom: (name?: string) => request<{ room: RoomDetails }>('POST', '/rooms', name ? { name } : {}),
  joinRoom: (code: string) => request<{ room: RoomDetails }>('POST', '/rooms/join', { code }),
  getRoom: (id: string) => request<{ room: RoomDetails }>('GET', `/rooms/${id}`),
  closeRoom: (id: string) => request<void>('POST', `/rooms/${id}/close`),
  listMessages: (id: string) => request<{ messages: ChatMessage[] }>('GET', `/rooms/${id}/messages`),
  listSuggestions: (id: string) => request<{ suggestions: Suggestion[] }>('GET', `/rooms/${id}/suggestions`),
  roomMatch: (id: string) => request<{ matches: MemberMatch[] }>('GET', `/rooms/${id}/match`),
}
