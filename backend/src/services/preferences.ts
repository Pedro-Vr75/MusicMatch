import { conflict, badRequest, notFound } from '../lib/errors.js'
import { normalizeName, trackKey } from '../lib/normalize.js'
import { prisma } from '../lib/prisma.js'
import type { MatchItem } from './match.js'
import { MAX_PER_TYPE, type CreatePreferenceInput } from '../validators/preferences.js'

type Source = 'MANUAL' | 'SPOTIFY'

function keyFor(input: { type: 'ARTIST' | 'TRACK'; name: string; artistName?: string | null }) {
  return input.type === 'TRACK'
    ? trackKey(input.name, input.artistName ?? '')
    : normalizeName(input.name)
}

function toRow(userId: string, input: CreatePreferenceInput, source: Source) {
  return {
    userId,
    type: input.type,
    name: input.name,
    artistName: input.type === 'TRACK' ? input.artistName : null,
    normalizedName: keyFor(input),
    externalUrl: input.externalUrl ?? null,
    source,
  }
}

export function listPreferences(userId: string) {
  return prisma.musicPreference.findMany({
    where: { userId },
    orderBy: [{ type: 'asc' }, { createdAt: 'asc' }, { name: 'asc' }],
  })
}

export async function addPreference(userId: string, input: CreatePreferenceInput, source: Source = 'MANUAL') {
  const count = await prisma.musicPreference.count({ where: { userId, type: input.type } })
  if (count >= MAX_PER_TYPE) throw badRequest(`Máximo ${MAX_PER_TYPE} elementos por tipo`)

  const row = toRow(userId, input, source)
  const existing = await prisma.musicPreference.findUnique({
    where: { userId_type_normalizedName: { userId, type: row.type, normalizedName: row.normalizedName } },
  })
  if (existing) throw conflict('Ya está en tu lista')
  return prisma.musicPreference.create({ data: row })
}

export async function updatePreference(
  userId: string,
  id: string,
  patch: { name?: string; artistName?: string; externalUrl?: string | null },
) {
  const current = await prisma.musicPreference.findFirst({ where: { id, userId } })
  if (!current) throw notFound()
  const name = patch.name ?? current.name
  const artistName = current.type === 'TRACK' ? (patch.artistName ?? current.artistName) : null
  return prisma.musicPreference.update({
    where: { id },
    data: {
      name,
      artistName,
      externalUrl: patch.externalUrl === undefined ? current.externalUrl : patch.externalUrl,
      normalizedName: keyFor({ type: current.type, name, artistName }),
    },
  })
}

export async function deletePreference(userId: string, id: string) {
  // deleteMany con userId: si la preferencia es de otro usuario no borra nada.
  const { count } = await prisma.musicPreference.deleteMany({ where: { id, userId } })
  if (count === 0) throw notFound()
}

/** Reemplaza toda la lista del usuario de una vez (sin duplicados). */
export async function replacePreferences(userId: string, items: CreatePreferenceInput[], source: Source) {
  const seen = new Set<string>()
  const rows = items
    .map((i) => toRow(userId, i, source))
    .filter((r) => {
      const k = `${r.type}:${r.normalizedName}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  for (const type of ['ARTIST', 'TRACK'] as const) {
    if (rows.filter((r) => r.type === type).length > MAX_PER_TYPE) {
      throw badRequest(`Máximo ${MAX_PER_TYPE} elementos por tipo`)
    }
  }
  await prisma.$transaction([
    prisma.musicPreference.deleteMany({ where: { userId } }),
    prisma.musicPreference.createMany({ data: rows }),
  ])
  return listPreferences(userId)
}

/**
 * Guarda lo que trajimos de Spotify como gustos del usuario.
 * Sustituye lo que vino de Spotify la vez anterior y conserva lo que el usuario
 * añadió a mano (sin duplicar). Si hay demasiados, se queda con los primeros
 * (los más escuchados van primero).
 */
export async function syncSpotifyPreferences(
  userId: string,
  items: ({ type: 'ARTIST'; name: string; externalUrl: string | null } | { type: 'TRACK'; name: string; artistName: string; externalUrl: string | null })[],
) {
  const manual = await prisma.musicPreference.findMany({ where: { userId, source: 'MANUAL' } })
  const seen = new Set(manual.map((p) => `${p.type}:${p.normalizedName}`))
  const perType = { ARTIST: manual.filter((p) => p.type === 'ARTIST').length, TRACK: manual.filter((p) => p.type === 'TRACK').length }

  const rows = []
  for (const item of items) {
    const row = toRow(userId, item, 'SPOTIFY')
    const k = `${row.type}:${row.normalizedName}`
    if (!row.normalizedName || seen.has(k) || perType[row.type] >= MAX_PER_TYPE) continue
    seen.add(k)
    perType[row.type]++
    rows.push(row)
  }

  await prisma.$transaction([
    prisma.musicPreference.deleteMany({ where: { userId, source: 'SPOTIFY' } }),
    prisma.musicPreference.createMany({ data: rows }),
    prisma.user.update({ where: { id: userId }, data: { spotifySyncedAt: new Date() } }),
  ])
  return { artists: rows.filter((r) => r.type === 'ARTIST').length, tracks: rows.filter((r) => r.type === 'TRACK').length }
}

/** Preferencias de un usuario en el formato que usa el algoritmo de Match. */
export async function matchItemsFor(userId: string) {
  const prefs = await listPreferences(userId)
  const toItem = (p: (typeof prefs)[number]): MatchItem => ({
    key: p.normalizedName,
    label: p.type === 'TRACK' && p.artistName ? `${p.name} — ${p.artistName}` : p.name,
  })
  return {
    artists: prefs.filter((p) => p.type === 'ARTIST').map(toItem),
    tracks: prefs.filter((p) => p.type === 'TRACK').map(toItem),
  }
}
