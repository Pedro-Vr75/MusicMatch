/**
 * Algoritmo de Match de MusicMatch.
 *
 * Es una métrica propia (no de Spotify) que compara las listas que cada usuario
 * eligió o confirmó. Usa la similitud de Jaccard:
 *
 *   similitud = elementos en común / elementos distintos entre los dos × 100
 *
 * y combina artistas (60 %) y canciones (40 %).
 */

export const ARTIST_WEIGHT = 0.6
export const TRACK_WEIGHT = 0.4

export type MatchItem = {
  /** Clave normalizada para comparar. */
  key: string
  /** Nombre para mostrar. */
  label: string
}

export type CategoryResult = {
  /** 0–100, o null si ninguno de los dos tiene elementos en esta categoría. */
  similarity: number | null
  shared: string[]
  countA: number
  countB: number
}

export type MatchResult = {
  /** 0–100, o null si no hay datos suficientes para comparar. */
  score: number | null
  artists: CategoryResult
  tracks: CategoryResult
  method: string
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Similitud de Jaccard entre dos listas (se ignoran repetidos). */
export function compareCategory(a: MatchItem[], b: MatchItem[]): CategoryResult {
  const mapA = new Map(a.map((i) => [i.key, i.label]))
  const mapB = new Map(b.map((i) => [i.key, i.label]))

  const shared = [...mapA.keys()].filter((k) => mapB.has(k))
  const unionSize = new Set([...mapA.keys(), ...mapB.keys()]).size

  return {
    similarity: unionSize === 0 ? null : round1((shared.length / unionSize) * 100),
    shared: shared.map((k) => mapA.get(k)!).sort((x, y) => x.localeCompare(y)),
    countA: mapA.size,
    countB: mapB.size,
  }
}

export function computeMatch(
  a: { artists: MatchItem[]; tracks: MatchItem[] },
  b: { artists: MatchItem[]; tracks: MatchItem[] },
): MatchResult {
  const artists = compareCategory(a.artists, b.artists)
  const tracks = compareCategory(a.tracks, b.tracks)

  let score: number | null
  let method: string

  if (artists.similarity !== null && tracks.similarity !== null) {
    score = round1(ARTIST_WEIGHT * artists.similarity + TRACK_WEIGHT * tracks.similarity)
    method = `Artistas en común (60 %) + canciones en común (40 %), con la similitud de Jaccard: elementos compartidos ÷ elementos distintos entre los dos.`
  } else if (artists.similarity !== null) {
    score = artists.similarity
    method = 'Solo artistas: ninguno de los dos tiene canciones guardadas.'
  } else if (tracks.similarity !== null) {
    score = tracks.similarity
    method = 'Solo canciones: ninguno de los dos tiene artistas guardados.'
  } else {
    score = null
    method = 'Datos insuficientes: añadid artistas o canciones para poder comparar.'
  }

  return { score, artists, tracks, method }
}
