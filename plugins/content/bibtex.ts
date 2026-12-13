/**
 * A small BibTeX parser: enough for hand-written bibliographies. Handles
 * braced and quoted values, nested braces, bare numbers and month macros.
 */
export interface BibEntry {
  type: string
  key: string
  fields: Record<string, string>
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

export function parseBibtex(source: string): BibEntry[] {
  // `%` starts a comment that runs to the end of the line.
  const text = source.replace(/^\s*%.*$/gm, '')
  const entries: BibEntry[] = []
  let index = 0

  while (true) {
    const at = text.indexOf('@', index)
    if (at === -1) break
    const open = text.indexOf('{', at)
    if (open === -1) throw new Error(`Expected "{" after "${text.slice(at, at + 20)}"`)

    const type = text
      .slice(at + 1, open)
      .trim()
      .toLowerCase()
    const close = matchingBrace(text, open)
    const body = text.slice(open + 1, close)
    const comma = body.indexOf(',')
    if (comma === -1) throw new Error(`Entry "@${type}" has no key`)

    entries.push({
      type,
      key: body.slice(0, comma).trim(),
      fields: parseFields(body.slice(comma + 1)),
    })
    index = close + 1
  }

  return entries
}

function matchingBrace(text: string, open: number): number {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}' && --depth === 0) return i
  }
  throw new Error('Unbalanced braces in BibTeX entry')
}

function parseFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {}
  let i = 0

  const skipSeparators = () => {
    while (i < body.length && /[\s,]/.test(body[i]!)) i++
  }

  while (true) {
    skipSeparators()
    if (i >= body.length) break

    const equals = body.indexOf('=', i)
    if (equals === -1) throw new Error(`Expected "=" near "${body.slice(i, i + 20)}"`)
    const name = body.slice(i, equals).trim().toLowerCase()
    i = equals + 1
    while (/\s/.test(body[i] ?? '')) i++

    let value: string
    if (body[i] === '{') {
      const close = matchingBrace(body, i)
      value = body.slice(i + 1, close)
      i = close + 1
    } else if (body[i] === '"') {
      const close = body.indexOf('"', i + 1)
      value = body.slice(i + 1, close)
      i = close + 1
    } else {
      const end = body.slice(i).search(/[,\s]|$/)
      const word = body.slice(i, i + end)
      const month = MONTHS.indexOf(word.toLowerCase())
      value = month === -1 ? word : String(month + 1)
      i += end
    }

    // Inner braces only protect capitalisation in BibTeX; drop them for display.
    fields[name] = value.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim()
  }

  return fields
}

/** "Griffin, Jasmin and Doe, John" → ["Jasmin Griffin", "John Doe"]. */
export function parseAuthors(authors: string | undefined): string[] {
  if (!authors) return []
  return authors.split(/\s+and\s+/).map((name) => {
    const [last, first] = name.split(',').map((part) => part.trim())
    return first ? `${first} ${last}` : (last ?? name)
  })
}
