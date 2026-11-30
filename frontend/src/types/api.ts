// Tipos de los datos que devuelve el backend.

export type User = {
  id: string
  username: string
  email: string
  createdAt: string
}

export type PreferenceType = 'ARTIST' | 'TRACK'

export type Preference = {
  id: string
  type: PreferenceType
  name: string
  artistName: string | null
  externalUrl: string | null
  source: 'MANUAL' | 'SPOTIFY'
  createdAt: string
}

export type NewPreference =
  | { type: 'ARTIST'; name: string; externalUrl?: string | null }
  | { type: 'TRACK'; name: string; artistName: string; externalUrl?: string | null }

export type CategoryResult = {
  similarity: number | null
  shared: string[]
  countA: number
  countB: number
}

export type MatchResult = {
  score: number | null
  artists: CategoryResult
  tracks: CategoryResult
  method: string
}
