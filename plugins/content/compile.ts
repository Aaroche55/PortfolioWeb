import { readdir, readFile } from 'node:fs/promises'
import { join, posix } from 'node:path'
import type { BundledLanguage } from 'shiki'
import { parse as parseYaml } from 'yaml'
import type {
  ContactData,
  FileContent,
  FileMeta,
  FileView,
  PreviewContent,
  Problem,
  Profile,
  Publication,
  SearchIndexEntry,
  SkillIndexGroup,
  SkillsData,
  Timeline,
  TreeNode,
  VfsFile,
} from '../../src/vfs/types.ts'
import { parseAuthors, parseBibtex } from './bibtex.ts'
import { highlightSource } from './highlight.ts'
import {
  buildProblems,
  buildProfile,
  buildSearchIndex,
  buildSkills,
  buildTimeline,
} from './indexes.ts'
import { renderMarkdown, type LinkTarget } from './markdown.ts'
import {
  education,
  experienceFrontmatter,
  pageFrontmatter,
  parseWith,
  projectFrontmatter,
  publication,
  SKILL_GROUPS,
  skillsPackage,
} from './schemas.ts'

export interface CompiledFile {
  file: VfsFile
  /** Absolute path on disk. */
  absolutePath: string
  /** Text files are compiled ahead of time. Binary files (PDFs) are served as assets. */
  content: FileContent | null
}

export interface CompiledContent {
  files: CompiledFile[]
  tree: TreeNode[]
  /** Extra routes, e.g. folder routes like `/experience`, mapped to the file they open. */
  redirects: Record<string, string>
  searchIndex: SearchIndexEntry[]
  timeline: Timeline
  skills: SkillIndexGroup[]
  profile: Profile
  problems: Problem[]
}

/** URLs that differ from the default of "path without extension". */
const ROUTES: Record<string, string> = {
  'README.md': '/',
  'package.json': '/skills',
  'education.json': '/education',
  'publications.bib': '/publications',
  'contact.sh': '/contact',
  'cv.pdf': '/cv',
}

/** Files with a dedicated preview. Others are previewed by extension. */
const VIEWS: Record<string, FileView> = {
  'education.json': 'education',
  'package.json': 'skills',
  'contact.sh': 'contact',
}

const VIEWS_BY_EXTENSION: Record<string, FileView> = {
  md: 'markdown',
  bib: 'publications',
  pdf: 'pdf',
}

const LANGUAGES: Record<string, { label: string; shiki?: BundledLanguage }> = {
  md: { label: 'Markdown', shiki: 'markdown' },
  json: { label: 'JSON', shiki: 'json' },
  bib: { label: 'BibTeX', shiki: 'bibtex' },
  sh: { label: 'Shell Script', shiki: 'shellscript' },
  pdf: { label: 'PDF' },
}

const BINARY_EXTENSIONS = new Set(['pdf'])

const MONTH_NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

/** Compiles every file under `root` into metadata and content. */
export async function compileContent(root: string): Promise<CompiledContent> {
  const paths = await listFiles(root)

  const files: VfsFile[] = paths.map((path) => {
    const name = posix.basename(path)
    const extension = extensionOf(name)
    const language = LANGUAGES[extension]
    if (!language) throw new Error(`Unsupported content file type: src/content/${path}`)
    return {
      path,
      name,
      dir: posix.dirname(path) === '.' ? '' : posix.dirname(path),
      route: ROUTES[path] ?? `/${path.replace(/\.[^/.]+$/, '')}`,
      language: language.label,
      view: VIEWS[path] ?? VIEWS_BY_EXTENSION[extension] ?? 'source',
      title: name,
      description: '',
    }
  })
  assertUniqueRoutes(files)

  // Frontmatter is needed before markdown is rendered, to order folders and resolve folder links.
  const texts = new Map<string, string>()
  for (const file of files) {
    if (BINARY_EXTENSIONS.has(extensionOf(file.name))) continue
    const text = await readFile(join(root, file.path), 'utf8')
    texts.set(file.path, text)
    if (file.view === 'markdown') file.meta = parseMeta(file.path, splitFrontmatter(text).data)
  }

  const tree = buildTree(files)
  const redirects = folderRedirects(tree, files)
  const byPath = new Map(files.map((file) => [file.path, file]))

  const resolveLink = (path: string): LinkTarget | undefined => {
    const file = byPath.get(path)
    if (file) return { route: file.route, path: file.path }
    const route = `/${path}`
    const target = redirects[route]
    return target ? { route, path: target } : undefined
  }

  const compiled: CompiledFile[] = []
  for (const file of files) {
    const text = texts.get(file.path)
    const content = text === undefined ? null : await compileFile(file, text, resolveLink)
    if (text === undefined) describeBinary(file)
    compiled.push({ file, absolutePath: join(root, file.path), content })
  }

  const previews = compiled.map(({ content }) => content?.preview)
  const education = previews.find((preview) => preview?.view === 'education')
  const skills = previews.find((preview) => preview?.view === 'skills')
  const contact = previews.find((preview) => preview?.view === 'contact')
  const educationData = education?.view === 'education' ? education.data : undefined
  const skillsData = skills?.view === 'skills' ? skills.data : undefined
  const contactData = contact?.view === 'contact' ? contact.data : undefined

  return {
    files: compiled,
    tree,
    redirects,
    searchIndex: buildSearchIndex(files, texts),
    timeline: buildTimeline(files, educationData),
    skills: buildSkills(skillsData, files),
    profile: buildProfile(files, educationData, contactData, skillsData),
    problems: buildProblems(files, texts, educationData, skillsData),
  }
}

async function compileFile(
  file: VfsFile,
  text: string,
  resolveLink: (path: string) => LinkTarget | undefined,
): Promise<FileContent> {
  const shikiLang = LANGUAGES[extensionOf(file.name)]?.shiki
  const source = shikiLang ? await highlightSource(text, shikiLang) : null
  return { source, preview: await compilePreview(file, text, resolveLink) }
}

async function compilePreview(
  file: VfsFile,
  text: string,
  resolveLink: (path: string) => LinkTarget | undefined,
): Promise<PreviewContent> {
  switch (file.view) {
    case 'markdown': {
      const { data, body } = splitFrontmatter(text)
      const page = file.meta ? undefined : parseWith(pageFrontmatter, data ?? {}, file.path)
      const { html, heading, summary } = await renderMarkdown(body, file.path, resolveLink)
      file.title = metaTitle(file.meta) ?? page?.title ?? heading ?? file.name
      file.description = truncate(page?.description ?? summary ?? '')
      return { view: 'markdown', html }
    }

    case 'education': {
      const data = parseWith(education, parseJson(text, file.path), file.path)
      const first = data.degrees[0]
      file.title = 'Education'
      file.description = first ? `${first.degree}, ${first.institution}` : 'Education'
      return { view: 'education', data }
    }

    case 'skills': {
      const pkg = parseWith(skillsPackage, parseJson(text, file.path), file.path)
      const groups = Object.entries(SKILL_GROUPS).flatMap(([field, title]) => {
        const levels = pkg[field as keyof typeof SKILL_GROUPS]
        if (!levels) return []
        const skills = Object.entries(levels).map(([name, level]) => ({ name, level }))
        return [{ field, title, skills }]
      })
      const data: SkillsData = {
        name: pkg.name,
        version: pkg.version,
        description: pkg.description,
        license: pkg.license,
        homepage: pkg.homepage,
        repository: pkg.repository,
        keywords: pkg.keywords,
        groups,
      }
      file.title = 'Skills'
      file.description = pkg.description
      return { view: 'skills', data }
    }

    case 'publications': {
      const entries = parseBibtex(text).map((entry): Publication => {
        const fields = parseWith(publication, entry.fields, file.path)
        const { journal, booktitle, howpublished, publisher, kind, abstract } = entry.fields
        return {
          key: entry.key,
          kind: kind ?? (entry.type === 'article' ? 'Article' : 'Publication'),
          title: fields.title,
          authors: parseAuthors(entry.fields.author),
          venue: journal ?? booktitle ?? howpublished ?? publisher ?? '',
          date: [fields.month && MONTH_NAMES[fields.month - 1], fields.year]
            .filter(Boolean)
            .join(' '),
          year: fields.year * 100 + (fields.month ?? 0),
          url: fields.url,
          abstract,
        }
      })
      entries.sort((a, b) => b.year - a.year)
      file.title = 'Publications'
      file.description = 'Press coverage and media features.'
      return { view: 'publications', entries }
    }

    case 'contact': {
      const data = parseContactScript(text)
      file.title = 'Contact'
      file.description = 'Get in touch with Aaron.'
      return { view: 'contact', data }
    }

    case 'pdf':
    case 'source':
      return { view: 'source' }
  }
}

function describeBinary(file: VfsFile) {
  if (file.view === 'pdf') {
    file.title = file.name === 'cv.pdf' ? 'CV' : file.name
    file.description = file.name === 'cv.pdf' ? "Aaron Roche's CV." : 'PDF document.'
  }
}

function parseMeta(path: string, data: unknown): FileMeta | undefined {
  if (path.startsWith('experience/')) {
    const fm = parseWith(experienceFrontmatter, data, path)
    return {
      type: 'experience',
      role: fm.role,
      company: fm.company,
      location: fm.location,
      employment: fm.type,
      start: fm.start,
      end: fm.end,
      period: `${formatYearMonth(fm.start)} – ${formatYearMonth(fm.end)}`,
      tags: fm.tags,
    }
  }
  if (path.startsWith('projects/')) {
    return { type: 'project', ...parseWith(projectFrontmatter, data, path) }
  }
  return undefined
}

function metaTitle(meta: FileMeta | undefined): string | undefined {
  if (meta?.type === 'experience') return `${meta.role}, ${meta.company}`
  if (meta?.type === 'project') return meta.title
  return undefined
}

/** Reads shell-style `KEY="value"` assignments from contact.sh. */
function parseContactScript(text: string): ContactData {
  const vars: Record<string, string> = {}
  const fieldLines: Record<string, number> = {}
  let topics: string[] = []
  for (const [index, line] of text.split('\n').entries()) {
    const match = /^([A-Z_]+)="([^"]*)"\s*(?:#\s*(.*))?$/.exec(line.trim())
    if (!match) continue
    const [, name = '', value = '', comment] = match
    vars[name] = value
    fieldLines[name] = index + 1
    if (name === 'TOPIC' && comment) topics = comment.split('|').map((topic) => topic.trim())
  }

  const LINK_LABELS: Record<string, string> = { LINKEDIN: 'LinkedIn', GITHUB: 'GitHub' }
  const links = Object.entries(LINK_LABELS)
    .filter(([name]) => vars[name])
    .map(([name, label]) => ({ label, url: vars[name]! }))

  return {
    location: vars.LOCATION || undefined,
    links,
    topics,
    endpoint: vars.ENDPOINT || undefined,
    fieldLines,
  }
}

function splitFrontmatter(text: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!match) return { data: undefined, body: text }
  return { data: parseYaml(match[1] ?? ''), body: text.slice(match[0].length) }
}

function parseJson(text: string, path: string): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`Invalid JSON in src/content/${path}: ${(error as Error).message}`, {
      cause: error,
    })
  }
}

/** Folders first, then files. Dated files (experience, projects) newest first, others by name. */
function buildTree(files: VfsFile[]): TreeNode[] {
  const root: TreeNode[] = []
  const folders = new Map<string, TreeNode[]>([['', root]])

  const folder = (path: string): TreeNode[] => {
    const existing = folders.get(path)
    if (existing) return existing
    const children: TreeNode[] = []
    folders.set(path, children)
    const name = posix.basename(path)
    const parent = posix.dirname(path) === '.' ? '' : posix.dirname(path)
    folder(parent).push({ type: 'folder', name, path, children })
    return children
  }

  for (const file of files)
    folder(file.dir).push({ type: 'file', name: file.name, path: file.path })

  const byPath = new Map(files.map((file) => [file.path, file]))
  const sortKey = (node: TreeNode): string | undefined => {
    const meta = node.type === 'file' ? byPath.get(node.path)?.meta : undefined
    if (meta?.type === 'experience') return meta.start
    if (meta?.type === 'project') return String(meta.year)
    return undefined
  }
  const compare = (a: TreeNode, b: TreeNode): number => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
    const keyA = sortKey(a)
    const keyB = sortKey(b)
    if (keyA && keyB && keyA !== keyB) return keyB.localeCompare(keyA)
    return a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' })
  }
  for (const children of folders.values()) children.sort(compare)

  return root
}

/** `/experience` opens the folder's first file, so old URLs keep working. */
function folderRedirects(tree: TreeNode[], files: VfsFile[]): Record<string, string> {
  const routes = new Set(files.map((file) => file.route))
  const redirects: Record<string, string> = {}
  const walk = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      if (node.type !== 'folder') continue
      const first = firstFile(node.children)
      const route = `/${node.path}`
      if (first && !routes.has(route)) redirects[route] = first
      walk(node.children)
    }
  }
  walk(tree)
  return redirects
}

function firstFile(nodes: TreeNode[]): string | undefined {
  for (const node of nodes) {
    if (node.type === 'file') return node.path
    const nested = firstFile(node.children)
    if (nested) return nested
  }
  return undefined
}

async function listFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) =>
      posix.join(
        ...join(entry.parentPath, entry.name)
          .slice(root.length + 1)
          .split(/[\\/]/),
      ),
    )
    .filter((path) => !path.split('/').some((part) => part.startsWith('.')))
    .sort()
}

function assertUniqueRoutes(files: VfsFile[]) {
  const seen = new Map<string, string>()
  for (const file of files) {
    const other = seen.get(file.route)
    if (other) throw new Error(`src/content/${file.path} and ${other} share the URL ${file.route}`)
    seen.set(file.route, file.path)
  }
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

function formatYearMonth(value: string): string {
  if (value === 'present') return 'Present'
  const [year, month] = value.split('-')
  return `${MONTH_NAMES[Number(month) - 1]} ${year}`
}

function truncate(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`
}
