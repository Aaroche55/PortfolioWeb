import type { SearchIndexEntry } from '@/vfs/types'
import type { SearchOptions } from './state'

export type QueryResult =
  { regex: RegExp; error?: undefined } | { regex?: undefined; error: string }

/**
 * Turns the search box into a global regular expression, like the editor's
 * own search: plain text by default, with optional case, whole-word and
 * regex modes.
 */
export function buildQuery(
  query: string,
  { matchCase, wholeWord, regex }: SearchOptions,
): QueryResult | null {
  if (!query) return null
  let source = regex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (wholeWord) source = `\\b(?:${source})\\b`
  try {
    const result = new RegExp(source, matchCase ? 'g' : 'gi')
    // A pattern that matches empty text would match everywhere.
    if (result.test('')) return { error: 'This expression matches empty text' }
    return { regex: result }
  } catch (error) {
    // "Invalid regular expression: /learn(/gi: Unterminated group" → "Unterminated group"
    return {
      error: (error as Error).message.replace(/^Invalid regular expression: \/.*\/\w*: /, ''),
    }
  }
}

export interface LineMatch {
  line: number
  text: string
  /** `[start, end]` character ranges of each match in `text`. */
  ranges: [number, number][]
}

export interface FileMatches {
  path: string
  matchCount: number
  lines: LineMatch[]
}

export interface SearchResults {
  files: FileMatches[]
  matchCount: number
}

/** Searches every file line by line. The whole site is a few hundred lines, so this is instant. */
export function search(index: readonly SearchIndexEntry[], regex: RegExp): SearchResults {
  const files: FileMatches[] = []
  let matchCount = 0

  for (const entry of index) {
    const lines: LineMatch[] = []
    let fileCount = 0
    entry.lines.forEach((text, i) => {
      const ranges: [number, number][] = []
      for (const match of text.matchAll(regex)) {
        if (match[0]) ranges.push([match.index, match.index + match[0].length])
      }
      if (ranges.length) {
        lines.push({ line: i + 1, text, ranges })
        fileCount += ranges.length
      }
    })
    if (lines.length) {
      files.push({ path: entry.path, matchCount: fileCount, lines })
      matchCount += fileCount
    }
  }

  return { files, matchCount }
}
