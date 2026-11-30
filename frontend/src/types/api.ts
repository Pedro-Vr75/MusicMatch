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

export type UserSummary = { id: string; username: string }

export type RoomSummary = {
  id: string
  code: string
  name: string
  isHost: boolean
  active: boolean
  memberCount: number
  createdAt: string
}

export type JamMode = 'PRESENTIAL' | 'REMOTE'

export type JamLink = {
  id: string
  url: string
  mode: JamMode
  createdAt: string
  createdBy: UserSummary
}

export type RoomDetails = {
  id: string
  code: string
  name: string
  hostId: string
  active: boolean
  expiresAt: string
  members: (UserSummary & { joinedAt: string })[]
  jam: JamLink | null
}

export type ChatMessage = {
  id: string
  content: string
  createdAt: string
  user: UserSummary
}

export type Suggestion = {
  id: string
  title: string
  artist: string
  externalUrl: string | null
  createdAt: string
  user: UserSummary
  voterIds: string[]
}

export type MemberMatch = { user: UserSummary; result: MatchResult }

export type TimeRange = 'short_term' | 'medium_term' | 'long_term'

export type ImportItem =
  | { type: 'ARTIST'; name: string; externalUrl: string | null }
  | { type: 'TRACK'; name: string; artistName: string; externalUrl: string | null }
