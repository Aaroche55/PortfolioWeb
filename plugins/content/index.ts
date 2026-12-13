import { resolve } from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'
import { compileContent, type CompiledContent } from './compile.ts'
import { writePages } from './pages.ts'

const MANIFEST_ID = 'virtual:content'
const FILE_ID_PREFIX = 'virtual:content/file/'
/** Indexes for the sidebar views, each its own module so it loads with its view. */
const INDEX_IDS = {
  'virtual:content/search': (content: CompiledContent) => content.searchIndex,
  'virtual:content/timeline': (content: CompiledContent) => content.timeline,
  'virtual:content/skills': (content: CompiledContent) => content.skills,
} as const
const RESOLVED_PREFIX = '\0'

/**
 * Compiles the portfolio's content files at build time and serves them as
 * virtual modules:
 *
 * - `virtual:content`: the file list, folder tree and redirects, plus a lazy
 *   loader for each file. This ships with the first page load.
 * - `virtual:content/file/<id>`: one file's highlighted source and preview.
 *   Each file becomes its own small chunk, loaded when the file is opened.
 */
export function content(options: { dir: string }): Plugin {
  const root = resolve(options.dir)
  let compiled: Promise<CompiledContent> | undefined

  const compile = () => (compiled ??= compileContent(root))

  return {
    name: 'content',

    resolveId(id) {
      if (id === MANIFEST_ID || id in INDEX_IDS || id.startsWith(FILE_ID_PREFIX)) {
        return RESOLVED_PREFIX + id
      }
      return null
    },

    async load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return null
      const virtualId = id.slice(RESOLVED_PREFIX.length)

      if (virtualId === MANIFEST_ID) return manifestModule(await compile())

      if (virtualId in INDEX_IDS) {
        const data = INDEX_IDS[virtualId as keyof typeof INDEX_IDS](await compile())
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(data))})`
      }

      if (virtualId.startsWith(FILE_ID_PREFIX)) {
        const { files } = await compile()
        const moduleId = virtualId.slice(FILE_ID_PREFIX.length)
        const entry = files.find(({ file }) => fileModuleId(file.path) === moduleId)
        if (!entry) return null
        this.addWatchFile(entry.absolutePath)

        if (!entry.content) {
          // Binary files are always emitted as real files (never inlined), so they can be downloaded.
          return [
            `import url from ${JSON.stringify(`${entry.absolutePath}?url&no-inline`)}`,
            `export default { source: null, preview: { view: ${JSON.stringify(entry.file.view)}, url } }`,
          ].join('\n')
        }
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(entry.content))})`
      }

      return null
    },

    // After a build, write a separate HTML page for every route (see pages.ts).
    async writeBundle(options) {
      if (this.environment.config.command !== 'build' || !options.dir) return
      await writePages(options.dir, await compile())
    },

    configureServer(server) {
      server.watcher.add(root)
      const onChange = (path: string) => {
        if (!resolve(path).startsWith(root)) return
        compiled = undefined
        reloadContent(server)
      }
      server.watcher.on('add', onChange)
      server.watcher.on('change', onChange)
      server.watcher.on('unlink', onChange)
    },
  }
}

function fileModuleId(path: string): string {
  return path.replace(/[^a-zA-Z0-9]+/g, '-')
}

function manifestModule({
  files,
  tree,
  redirects,
  timeline,
  profile,
  problems,
}: CompiledContent): string {
  const loaders = files
    .map(
      ({ file }) =>
        `  ${JSON.stringify(file.path)}: () => import(${JSON.stringify(FILE_ID_PREFIX + fileModuleId(file.path))}),`,
    )
    .join('\n')

  return [
    `export const files = JSON.parse(${JSON.stringify(JSON.stringify(files.map(({ file }) => file)))})`,
    `export const tree = JSON.parse(${JSON.stringify(JSON.stringify(tree))})`,
    `export const redirects = ${JSON.stringify(redirects)}`,
    // Shown as a badge on the Source Control icon, before its view has loaded.
    `export const scmChangeCount = ${timeline.changes.length}`,
    `export const profile = ${JSON.stringify(profile)}`,
    `export const problems = ${JSON.stringify(problems)}`,
    `export const loaders = {\n${loaders}\n}`,
  ].join('\n')
}

function reloadContent(server: ViteDevServer) {
  const environment = server.environments.client
  for (const [id, module] of environment.moduleGraph.idToModuleMap) {
    if (id.startsWith(RESOLVED_PREFIX + MANIFEST_ID))
      environment.moduleGraph.invalidateModule(module)
  }
  environment.hot.send({ type: 'full-reload' })
}
