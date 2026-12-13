import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'

const QUERY = '?codicon'

/**
 * Compiles `import icon from '@vscode/codicons/src/icons/<name>.svg?codicon'`
 * into `{ viewBox, body }` at build time. Only the icons that are imported get
 * bundled, and nothing is parsed in the browser.
 */
export function codicons(): Plugin {
  return {
    name: 'codicons',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith(QUERY)) return null

      const file = id.slice(0, -QUERY.length)
      const svg = await readFile(file, 'utf8')
      const match = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/.exec(svg)
      const viewBox = match?.[1] ? /viewBox="([^"]+)"/.exec(match[1])?.[1] : undefined
      if (!match?.[2] || !viewBox) this.error(`Unexpected codicon SVG format: ${file}`)

      const body = match[2].replace(/\s+/g, ' ').trim()
      return `export default ${JSON.stringify({ viewBox, body })}`
    },
  }
}
