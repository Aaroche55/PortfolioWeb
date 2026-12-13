export interface FuzzyMatch {
  score: number
  /** Indices of the matched characters in the target, for highlighting. */
  matches: number[]
}

const SEPARATORS = new Set([' ', '-', '_', '/', '.', ':', '(', ')'])

function isWordStart(target: string, index: number): boolean {
  if (index === 0) return true
  const previous = target[index - 1]!
  const current = target[index]!
  if (SEPARATORS.has(previous)) return true
  // camelCase boundary: "TypeScript" → S
  return current !== current.toLowerCase() && previous === previous.toLowerCase()
}

/**
 * Matches the query's characters in order, anywhere in the target, like the
 * editor's file picker: "dlmd" finds "dell.md". Consecutive characters and
 * characters at the start of words score higher, and shorter targets win ties.
 * Returns null if not every character can be found.
 */
export function fuzzyMatch(query: string, target: string): FuzzyMatch | null {
  const needle = query.replace(/\s+/g, '').toLowerCase()
  if (!needle) return { score: 0, matches: [] }
  // Jumping ahead to word starts scores better but can skip the only way to
  // match the rest of the query, so fall back to plain left-to-right matching.
  return match(needle, target, true) ?? match(needle, target, false)
}

function match(needle: string, target: string, preferWordStarts: boolean): FuzzyMatch | null {
  const haystack = target.toLowerCase()
  const matches: number[] = []
  let score = 0
  let from = 0
  let previous = -2

  for (const char of needle) {
    let found = haystack.indexOf(char, from)
    if (found === -1) return null
    if (preferWordStarts) {
      for (let i = found; i !== -1; i = haystack.indexOf(char, i + 1)) {
        if (i === previous + 1) break // A consecutive match is already the best.
        if (isWordStart(target, i)) {
          found = i
          break
        }
      }
    }

    let points = 1
    if (found === previous + 1) points += 6
    if (isWordStart(target, found)) points += 8
    if (found === 0) points += 4
    score += points
    matches.push(found)
    previous = found
    from = found + 1
  }

  return { score: score - target.length * 0.05, matches }
}
