/**
 * Types shared by the build-time content compiler (plugins/content) and the
 * runtime virtual file system. Everything here is plain, serialisable data.
 */

/** How a file is previewed. `source` means the file has no preview. */
export type FileView =
  'markdown' | 'education' | 'skills' | 'publications' | 'contact' | 'pdf' | 'source'

export interface ExperienceMeta {
  type: 'experience'
  role: string
  company: string
  location: string
  employment: string
  /** `YYYY-MM`. */
  start: string
  /** `YYYY-MM`, or `present`. */
  end: string
  /** Human-readable dates, e.g. "Feb 2026 – Aug 2026". */
  period: string
  tags: string[]
}

export interface ProjectMeta {
  type: 'project'
  title: string
  year: number
  status: string
  category: string
  tags: string[]
  github?: string
  demo?: string
}

export type FileMeta = ExperienceMeta | ProjectMeta

/** A file's metadata. The whole list ships with the first page load. */
export interface VfsFile {
  /** Path from the content root, e.g. `experience/dell.md`. */
  path: string
  name: string
  /** Parent folder path, or `''` at the root. */
  dir: string
  /** URL for the file, e.g. `/experience/dell`. */
  route: string
  /** Display name of the language, e.g. "Markdown". */
  language: string
  view: FileView
  /** Human title, used for the document title and in lists. */
  title: string
  /** A one-line summary, used for search results and link previews. */
  description: string
  /** Structured frontmatter for experience and project files. */
  meta?: FileMeta
}

export type TreeNode =
  | { type: 'folder'; name: string; path: string; children: TreeNode[] }
  | { type: 'file'; name: string; path: string }

/** Token colours, in the order used by `SourceContent` class names and the minimap. */
export const TOKEN_COLORS = [
  'foreground',
  'keyword',
  'string',
  'function',
  'constant',
  'parameter',
  'comment',
  'punctuation',
  'link',
] as const

export interface SourceContent {
  /** One HTML string per line, with tokens as `<span class="tk-N">`. */
  lines: string[]
  /** Per line, a flat list of `[column, length, colorIndex]` triples for the minimap. */
  minimap: number[][]
}

export type SkillLevel = 'familiar' | 'proficient' | 'advanced'

export interface SkillGroup {
  /** The package.json field, e.g. `dependencies`. */
  field: string
  title: string
  skills: { name: string; level: SkillLevel }[]
}

export interface SkillsData {
  name: string
  version: string
  description: string
  license: string
  homepage?: string
  repository?: string
  keywords: string[]
  groups: SkillGroup[]
}

export interface Degree {
  degree: string
  institution: string
  location: string
  start: number
  end: number
  status: string
  qca?: string
  coursework: string[]
  achievements: string[]
}

export interface EducationData {
  degrees: Degree[]
}

export interface Publication {
  key: string
  kind: string
  title: string
  authors: string[]
  venue: string
  /** e.g. "Oct 2024". */
  date: string
  year: number
  url?: string
  abstract?: string
}

export interface ContactData {
  location?: string
  links: { label: string; url: string }[]
  topics: string[]
  endpoint?: string
  /** 1-based line of each form field's assignment in contact.sh, e.g. `{ EMAIL: 6 }`. */
  fieldLines: Record<string, number>
}

export type PreviewContent =
  | { view: 'markdown'; html: string }
  | { view: 'education'; data: EducationData }
  | { view: 'skills'; data: SkillsData }
  | { view: 'publications'; entries: Publication[] }
  | { view: 'contact'; data: ContactData }
  | { view: 'pdf'; url: string }
  | { view: 'source' }

/** A file's contents. Each file is its own small chunk, loaded when opened. */
export interface FileContent {
  /** Highlighted source, or `null` for binary files. */
  source: SourceContent | null
  preview: PreviewContent
}

/*
 * Derived indexes. The compiler builds these from the content so the sidebar
 * views need no work at runtime. Each one is a separate chunk, loaded with
 * the view that uses it.
 */

/** The raw text of every text file, for the Search view. */
export interface SearchIndexEntry {
  path: string
  lines: string[]
}

/** One entry in the Source Control view's history: a role, project or milestone. */
export interface TimelineCommit {
  /** A short, stable "commit hash". */
  hash: string
  /** The file the commit opens. */
  path: string
  kind: 'experience' | 'project' | 'education'
  /** A conventional-commit style message, e.g. "feat(dell): join Dell Technologies…". */
  message: string
  /** `YYYY-MM`, used for ordering and relative dates. */
  date: string
  /** Human-readable dates, e.g. "Feb 2026 – Aug 2026" or "2024". */
  dateLabel: string
}

/** An "uncommitted change": something in progress, like a degree being finished. */
export interface TimelineChange {
  status: 'M' | 'A'
  path: string
  label: string
  detail: string
}

export interface Timeline {
  commits: TimelineCommit[]
  changes: TimelineChange[]
}

/** A skill, shown as an installed extension. */
export interface SkillEntry {
  /** The package.json key, e.g. `nvidia-isaac-lab`. */
  id: string
  /** Display name, e.g. "NVIDIA Isaac Lab". */
  name: string
  level: SkillLevel
  /** Experience and project files tagged with this skill. */
  usedIn: string[]
}

export interface SkillIndexGroup {
  field: string
  title: string
  skills: SkillEntry[]
}

/** Facts about Aaron used across the UI (menus, terminal, palette), built from the content. */
export interface Profile {
  /** From README.md's heading. */
  name: string
  /** From README.md's first paragraph. */
  tagline: string
  /** From contact.sh. */
  location?: string
  links: { label: string; url: string }[]
  /** From education.json's first degree. */
  education?: Pick<Degree, 'degree' | 'institution' | 'start' | 'end' | 'status'>
  /** From package.json. */
  keywords: string[]
}

/** An entry in the Problems panel. Most are light-hearted, generated from the content. */
export interface Problem {
  /** The file it's about, if any. */
  path?: string
  /** 1-based line in that file. */
  line?: number
  severity: 'error' | 'warning' | 'info'
  message: string
  /** Shown like a lint rule name, e.g. `career-lint(degree-in-progress)`. */
  code: string
}
