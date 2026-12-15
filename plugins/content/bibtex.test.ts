import { describe, expect, it } from 'vitest'
import { parseAuthors, parseBibtex } from './bibtex.ts'

describe('parseBibtex', () => {
  it('reads the type, key and fields of each entry', () => {
    const entries = parseBibtex(`
      @Article{griffin2024,
        title  = {A Title},
        author = {Griffin, Jasmin},
      }
      @misc{other, title = {Second}}
    `)
    expect(entries).toEqual([
      {
        type: 'article',
        key: 'griffin2024',
        fields: { title: 'A Title', author: 'Griffin, Jasmin' },
      },
      { type: 'misc', key: 'other', fields: { title: 'Second' } },
    ])
  })

  it('handles braced, quoted and bare values', () => {
    const [entry] = parseBibtex(`@misc{key,
      braced = {Braced value},
      quoted = "Quoted value",
      year   = 2024
    }`)
    expect(entry?.fields).toEqual({ braced: 'Braced value', quoted: 'Quoted value', year: '2024' })
  })

  it('turns month macros into numbers', () => {
    const [entry] = parseBibtex('@misc{key, month = oct, other = Dec}')
    expect(entry?.fields).toMatchObject({ month: '10', other: '12' })
  })

  it('keeps nested braces balanced and drops them from the value', () => {
    const [entry] = parseBibtex('@misc{key, title = {The {NASA} {{Moon}} Project}}')
    expect(entry?.fields.title).toBe('The NASA Moon Project')
  })

  it('collapses whitespace in values', () => {
    const [entry] = parseBibtex('@misc{key, title = {Spread\n     over\tlines}}')
    expect(entry?.fields.title).toBe('Spread over lines')
  })

  it('ignores % comment lines', () => {
    const entries = parseBibtex('% @misc{commented, title = {No}}\n@misc{real, title = {Yes}}')
    expect(entries.map((entry) => entry.key)).toEqual(['real'])
  })

  it('lowercases field names', () => {
    const [entry] = parseBibtex('@misc{key, TITLE = {Upper}}')
    expect(entry?.fields).toEqual({ title: 'Upper' })
  })

  it('returns nothing for a file with no entries', () => {
    expect(parseBibtex('% just a comment\n')).toEqual([])
  })

  it('rejects unbalanced braces', () => {
    expect(() => parseBibtex('@misc{key, title = {Open}')).toThrow('Unbalanced braces')
  })

  it('rejects an entry without a key', () => {
    expect(() => parseBibtex('@misc{}')).toThrow('has no key')
  })

  it('rejects a field without "="', () => {
    expect(() => parseBibtex('@misc{key, title {Oops}}')).toThrow('Expected "="')
  })
})

describe('parseAuthors', () => {
  it('turns "Last, First" into "First Last"', () => {
    expect(parseAuthors('Griffin, Jasmin and Doe, John')).toEqual(['Jasmin Griffin', 'John Doe'])
  })

  it('keeps names without a comma as they are', () => {
    expect(parseAuthors('Immersive Software Engineering')).toEqual([
      'Immersive Software Engineering',
    ])
  })

  it('returns an empty list when there is no author', () => {
    expect(parseAuthors(undefined)).toEqual([])
    expect(parseAuthors('')).toEqual([])
  })
})
