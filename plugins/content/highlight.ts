import {
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
  type ThemeRegistrationRaw,
} from 'shiki'
import { TOKEN_COLORS, type SourceContent } from '../../src/vfs/types.ts'

type TokenColor = (typeof TOKEN_COLORS)[number]

export const SHIKI_LANGS = [
  'markdown',
  'yaml',
  'json',
  'bibtex',
  'shellscript',
] as const satisfies BundledLanguage[]
export const SHIKI_THEME = 'ide'

function colorVar(color: TokenColor): string {
  return color === 'foreground' ? 'var(--shiki-foreground)' : `var(--shiki-token-${color})`
}

const rules: [scopes: string[], color?: TokenColor, fontStyle?: string][] = [
  [['comment', 'punctuation.definition.comment'], 'comment', 'italic'],
  [['string', 'markup.inline.raw', 'markup.raw', 'markup.fenced_code.block'], 'string'],
  [
    [
      'constant.numeric',
      'constant.language',
      'constant.character',
      'constant.other',
      'support.constant',
    ],
    'constant',
  ],
  [['keyword', 'storage', 'keyword.other.entry-type'], 'keyword'],
  [['entity.name.function', 'support.function', 'entity.name.command'], 'function'],
  [
    [
      'support.type.property-name',
      'entity.name.tag',
      'entity.other.attribute-name',
      'entity.name.key',
    ],
    'function',
  ],
  [['variable', 'variable.other.assignment'], 'parameter'],
  [['punctuation', 'meta.brace'], 'punctuation'],
  [['markup.heading', 'entity.name.section', 'punctuation.definition.heading'], 'keyword', 'bold'],
  [['markup.bold'], undefined, 'bold'],
  [['markup.italic'], undefined, 'italic'],
  [['markup.underline.link', 'string.other.link', 'markup.link'], 'link'],
  [['punctuation.definition.list.begin'], 'keyword'],
  [['markup.quote'], 'comment', 'italic'],
]

/**
 * The site's syntax theme. Its colours are CSS variables, so highlighted code
 * follows whichever theme is active without being re-highlighted.
 */
const theme: ThemeRegistrationRaw = {
  name: SHIKI_THEME,
  type: 'dark',
  colors: {
    'editor.foreground': colorVar('foreground'),
    'editor.background': 'var(--shiki-background)',
  },
  settings: [
    { settings: { foreground: colorVar('foreground') } },
    ...rules.map(([scope, color, fontStyle]) => ({
      scope,
      settings: { ...(color && { foreground: colorVar(color) }), ...(fontStyle && { fontStyle }) },
    })),
  ],
}

let highlighter: Promise<Highlighter> | undefined

export function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: [theme], langs: [...SHIKI_LANGS] })
  return highlighter
}

const colorIndex = new Map(TOKEN_COLORS.map((color, index) => [colorVar(color), index]))

const FONT_STYLE = { italic: 1, bold: 2, underline: 4 } as const

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"]/g,
    (char) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[char]};`,
  )
}

/**
 * Highlights a file into one HTML string per line, plus minimap data.
 * Tokens use short classes (`tk-N`, `tk-i`, `tk-b`) instead of inline styles,
 * so the output stays small.
 */
export async function highlightSource(code: string, lang: BundledLanguage): Promise<SourceContent> {
  const shiki = await getHighlighter()
  const { tokens } = shiki.codeToTokens(code.replace(/\n$/, ''), { lang, theme: SHIKI_THEME })

  const lines: string[] = []
  const minimap: number[][] = []

  for (const line of tokens) {
    let html = ''
    const blocks: number[] = []
    let column = 0

    // Merge neighbouring tokens that look the same.
    const merged: { content: string; color: number; fontStyle: number }[] = []
    for (const token of line) {
      const color = colorIndex.get(token.color ?? '') ?? 0
      const fontStyle = token.fontStyle ?? 0
      const last = merged.at(-1)
      if (last && last.color === color && last.fontStyle === fontStyle)
        last.content += token.content
      else merged.push({ content: token.content, color, fontStyle })
    }

    for (const { content, color, fontStyle } of merged) {
      const classes = [
        color !== 0 && `tk-${color}`,
        fontStyle & FONT_STYLE.italic && 'tk-i',
        fontStyle & FONT_STYLE.bold && 'tk-b',
      ].filter(Boolean)
      const text = escapeHtml(content)
      html += classes.length ? `<span class="${classes.join(' ')}">${text}</span>` : text

      // Minimap blocks skip whitespace, like the editor's own minimap.
      const leading = content.length - content.trimStart().length
      const trimmed = content.trim().length
      if (trimmed > 0) blocks.push(column + leading, trimmed, color)
      column += content.length
    }

    lines.push(html)
    minimap.push(blocks)
  }

  return { lines, minimap }
}
