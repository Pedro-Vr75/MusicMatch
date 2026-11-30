/**
 * Convierte un nombre en una clave para comparar:
 * "  Bad Bunny " y "bad   búnny" acaban siendo iguales ("bad bunny").
 */
export function normalizeName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // quita acentos y diéresis
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Clave de una canción: título + artista, para no confundir canciones con el mismo nombre. */
export function trackKey(title: string, artist: string): string {
  return `${normalizeName(title)} — ${normalizeName(artist)}`
}
