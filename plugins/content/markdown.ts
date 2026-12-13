import { posix } from 'node:path'
import rehypeShikiFromHighlighter from '@shikijs/rehype/core'
import type { Element, Root as HastRoot } from 'hast'
import type { Root as MdastRoot } from 'mdast'
import { toString } from 'mdast-util-to-string'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { getHighlighter, SHIKI_THEME } from './highlight.ts'

export interface LinkTarget {
  route: string
  /** The file a link opens. Folder links open the folder's first file. */
  path: string
}

export interface MarkdownResult {
  html: string
  /** Text of the first level-1 heading, if any. */
  heading?: string
  /** Text of the first paragraph, if any. */
  summary?: string
}

/**
 * Renders a Markdown body to HTML. Relative links to other content files are
 * rewritten to site routes, and a broken link fails the build.
 */
export async function renderMarkdown(
  body: string,
  file: string,
  resolveLink: (path: string) => LinkTarget | undefined,
): Promise<MarkdownResult> {
  const parser = unified().use(remarkParse).use(remarkGfm)
  const mdast = parser.parse(body) as MdastRoot

  let heading: string | undefined
  let summary: string | undefined
  visit(mdast, (node) => {
    if (!heading && node.type === 'heading' && node.depth === 1) heading = toString(node)
    if (!summary && node.type === 'paragraph') summary = toString(node)
  })

  const highlighter = await getHighlighter()
  const html = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeLinks, { file, resolveLink })
    .use(rehypeShikiFromHighlighter, highlighter, { theme: SHIKI_THEME })
    .use(rehypeStringify)
    .process(body)

  return { html: String(html), heading, summary }
}

interface RehypeLinksOptions {
  file: string
  resolveLink: (path: string) => LinkTarget | undefined
}

function rehypeLinks({ file, resolveLink }: RehypeLinksOptions) {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'a' || typeof node.properties.href !== 'string') return
      const href = node.properties.href

      if (/^[a-z][a-z+.-]*:/i.test(href) || href.startsWith('//')) {
        node.properties.target = '_blank'
        node.properties.rel = ['noopener', 'noreferrer']
        return
      }
      if (href.startsWith('#')) return

      const [pathPart = '', hash] = href.split('#')
      const resolved = posix.normalize(posix.join(posix.dirname(file), pathPart)).replace(/\/$/, '')
      const target = resolveLink(resolved)
      if (!target) throw new Error(`Broken link "${href}" in src/content/${file}`)

      node.properties.href = target.route + (hash ? `#${hash}` : '')
      node.properties.dataPath = target.path
    })
  }
}
