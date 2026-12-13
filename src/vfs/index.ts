import { files, loaders, problems, profile, redirects, scmChangeCount, tree } from 'virtual:content'
import type { FileContent, Problem, Profile, TreeNode, VfsFile } from './types'

/**
 * The portfolio's virtual file system. Metadata for every file is available
 * immediately. Contents are separate chunks, loaded on demand and cached.
 */

const filesByPath = new Map(files.map((file) => [file.path, file]))
const filesByRoute = new Map(files.map((file) => [file.route, file]))

export const fileTree: readonly TreeNode[] = tree

/** Facts about Aaron shown around the UI, gathered from the content at build time. */
export const PROFILE: Profile = profile

/** Problems generated from the content at build time. */
export const CONTENT_PROBLEMS: readonly Problem[] = problems

/** In-progress items in the Source Control view, shown as a badge on its icon. */
export const SCM_CHANGE_COUNT = scmChangeCount
export const allFiles: readonly VfsFile[] = files

/** The file shown at `/`, and when nothing else is open. */
export const HOME_PATH = 'README.md'

export function getFile(path: string): VfsFile | undefined {
  return filesByPath.get(path)
}

/** Resolves a URL path to a file, including folder URLs like `/experience`. */
export function resolveRoute(pathname: string): VfsFile | undefined {
  let route = pathname
  try {
    route = decodeURIComponent(pathname)
  } catch {
    // Keep the raw path if it is not valid URI encoding.
  }
  route = route.replace(/\/+$/, '') || '/'
  return filesByRoute.get(route) ?? filesByPath.get(redirects[route] ?? '')
}

/** Ancestor folder paths of a file, outermost first: `a/b/c.md` → `['a', 'a/b']`. */
export function parentFolders(path: string): string[] {
  const parts = path.split('/').slice(0, -1)
  return parts.map((_, index) => parts.slice(0, index + 1).join('/'))
}

/** Whether a file can be shown as formatted preview, as source, or both. */
export function fileCapabilities(file: VfsFile): { preview: boolean; source: boolean } {
  return { preview: file.view !== 'source', source: file.view !== 'pdf' }
}

/**
 * A promise that records its result, so React's `use()` can read an
 * already-loaded file synchronously instead of suspending.
 */
type TrackedPromise<T> = Promise<T> & {
  status?: 'pending' | 'fulfilled' | 'rejected'
  value?: T
  reason?: unknown
}

const contentCache = new Map<string, TrackedPromise<FileContent>>()

export function loadFile(path: string): Promise<FileContent> {
  const cached = contentCache.get(path)
  if (cached) return cached

  const loader = loaders[path]
  if (!loader) return Promise.reject(new Error(`No such file: ${path}`))

  const promise: TrackedPromise<FileContent> = loader().then((module) => module.default)
  promise.status = 'pending'
  promise.then(
    (value) => {
      promise.status = 'fulfilled'
      promise.value = value
    },
    (reason: unknown) => {
      promise.status = 'rejected'
      promise.reason = reason
      contentCache.delete(path) // Allow a retry, e.g. after a network blip.
    },
  )
  contentCache.set(path, promise)
  return promise
}

/** A file's contents if they have already loaded, without waiting. */
export function peekFile(path: string): FileContent | undefined {
  const cached = contentCache.get(path)
  return cached?.status === 'fulfilled' ? cached.value : undefined
}

/** Starts loading a file in the background, e.g. on hover. */
export function prefetchFile(path: string): void {
  loadFile(path).catch(() => {
    // Prefetching is best-effort. Opening the file will report any error.
  })
}

/** Loads every file when the browser is idle, so later opens are instant. */
export function prefetchAllWhenIdle(): void {
  const run = () => files.forEach((file) => prefetchFile(file.path))
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 1500)
}
