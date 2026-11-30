import { describe, expect, it } from 'vitest'
import { normalizeName, trackKey } from '../src/lib/normalize.js'
import { compareCategory, computeMatch, type MatchItem } from '../src/services/match.js'

const artists = (...names: string[]): MatchItem[] =>
  names.map((n) => ({ key: normalizeName(n), label: n }))

describe('normalizeName', () => {
  it('ignora mayúsculas, espacios y acentos', () => {
    expect(normalizeName('  Bad   BÚNNY ')).toBe('bad bunny')
    expect(normalizeName('Café Tacvba')).toBe(normalizeName('cafe tacvba'))
  })

  it('distingue canciones con el mismo título y distinto artista', () => {
    expect(trackKey('Yellow', 'Coldplay')).not.toBe(trackKey('Yellow', 'Otro'))
  })
})

describe('compareCategory', () => {
  it('listas idénticas dan 100', () => {
    expect(compareCategory(artists('A', 'B'), artists('a', 'b')).similarity).toBe(100)
  })

  it('sin elementos en común da 0', () => {
    expect(compareCategory(artists('A'), artists('B')).similarity).toBe(0)
  })

  it('tamaños distintos: 1 en común de 4 distintos = 25', () => {
    const r = compareCategory(artists('A', 'B', 'C'), artists('C', 'D'))
    expect(r.similarity).toBe(25)
    expect(r.shared).toEqual(['C'])
  })

  it('los repetidos no cuentan dos veces', () => {
    const r = compareCategory(artists('A', 'a', 'A '), artists('A'))
    expect(r.similarity).toBe(100)
    expect(r.countA).toBe(1)
  })

  it('las dos listas vacías dan "sin datos" (null), no 100', () => {
    expect(compareCategory([], []).similarity).toBeNull()
  })

  it('una lista vacía y otra no da 0', () => {
    expect(compareCategory([], artists('A')).similarity).toBe(0)
  })
})

describe('computeMatch', () => {
  it('combina artistas 60 % y canciones 40 %', () => {
    const t = (title: string) => ({ key: trackKey(title, 'x'), label: title })
    const r = computeMatch(
      { artists: artists('A', 'B'), tracks: [t('1'), t('2')] },
      { artists: artists('A', 'B'), tracks: [t('3')] },
    )
    // artistas 100, canciones 0 -> 60
    expect(r.score).toBe(60)
  })

  it('si falta una categoría usa solo la otra', () => {
    const r = computeMatch({ artists: artists('A'), tracks: [] }, { artists: artists('A'), tracks: [] })
    expect(r.score).toBe(100)
    expect(r.method).toMatch(/Solo artistas/)
  })

  it('sin datos devuelve score null', () => {
    const r = computeMatch({ artists: [], tracks: [] }, { artists: [], tracks: [] })
    expect(r.score).toBeNull()
  })
})
