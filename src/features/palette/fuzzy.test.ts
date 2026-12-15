import { describe, expect, it } from 'vitest'
import { fuzzyMatch } from './fuzzy'

/** Sorts targets the way the palette does: best score first. */
function rank(query: string, targets: string[]): string[] {
  return targets
    .map((target) => ({ target, match: fuzzyMatch(query, target) }))
    .filter((entry) => entry.match !== null)
    .sort((a, b) => b.match!.score - a.match!.score)
    .map((entry) => entry.target)
}

describe('fuzzyMatch', () => {
  it('matches characters in order, anywhere in the target', () => {
    expect(fuzzyMatch('dlmd', 'dell.md')).not.toBeNull()
    expect(fuzzyMatch('abt', 'about.md')).not.toBeNull()
  })

  it('returns null when a character is missing or out of order', () => {
    expect(fuzzyMatch('xyz', 'dell.md')).toBeNull()
    expect(fuzzyMatch('md.dell', 'dell.md')).toBeNull()
  })

  it('ignores case and whitespace in the query', () => {
    expect(fuzzyMatch('DELL', 'dell.md')).not.toBeNull()
    expect(fuzzyMatch('de ll', 'dell.md')?.matches).toEqual([0, 1, 2, 3])
  })

  it('matches everything with an empty query', () => {
    expect(fuzzyMatch('', 'anything')).toEqual({ score: 0, matches: [] })
    expect(fuzzyMatch('   ', 'anything')).toEqual({ score: 0, matches: [] })
  })

  it('returns the matched indices for highlighting', () => {
    expect(fuzzyMatch('dmd', 'dell.md')?.matches).toEqual([0, 5, 6])
  })

  it('prefers word starts, including camelCase boundaries', () => {
    // "ts" should land on the T and S of TypeScript, not the later "t...s".
    expect(fuzzyMatch('ts', 'TypeScript')?.matches).toEqual([0, 4])
    expect(fuzzyMatch('pm', 'projects/model-collapse.md')?.matches).toEqual([0, 9])
  })

  it('falls back to plain matching when jumping to word starts would fail', () => {
    // Jumping to the word-start "c" after the dash leaves no "b" after it, but
    // "cb" still matches left to right at the start.
    expect(fuzzyMatch('cb', 'xcb-c')?.matches).toEqual([1, 2])
  })

  it('ranks consecutive and word-start matches above scattered ones', () => {
    expect(rank('exp', ['src/helpers/ex-p.ts', 'experience/dell.md'])).toEqual([
      'experience/dell.md',
      'src/helpers/ex-p.ts',
    ])
  })

  it('breaks ties in favour of shorter targets', () => {
    expect(rank('about', ['about-me-long-name.md', 'about.md'])).toEqual([
      'about.md',
      'about-me-long-name.md',
    ])
  })
})
