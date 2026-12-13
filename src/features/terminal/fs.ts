import { fileTree } from '@/vfs'
import type { TreeNode } from '@/vfs/types'

/** The portfolio as a file system for the terminal. `''` is the root, shown as `~`. */

export type FsNode = TreeNode | { type: 'folder'; name: ''; path: ''; children: TreeNode[] }

const ROOT: FsNode = { type: 'folder', name: '', path: '', children: [...fileTree] }

/** A file that only `ls -a` reveals. */
export const HIDDEN_FILE = '.easter-egg'

/**
 * Resolves `input` against `cwd`, handling `~`, `/`, `.` and `..`. Returns the
 * normalised path, or null if it climbs above the root.
 */
export function resolvePath(cwd: string, input = ''): string | null {
  const fromRoot = input === '~' || input.startsWith('~/') || input.startsWith('/')
  const relative = input.replace(/^~\/?|^\/+/, '')
  const parts = fromRoot || !cwd ? [] : cwd.split('/')

  for (const part of relative.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') {
      if (parts.length === 0) return null
      parts.pop()
    } else {
      parts.push(part)
    }
  }
  return parts.join('/')
}

export function getNode(path: string): FsNode | undefined {
  if (path === '') return ROOT
  let nodes: readonly TreeNode[] = fileTree
  let found: TreeNode | undefined
  for (const part of path.split('/')) {
    found = nodes.find((node) => node.name === part)
    if (!found) return undefined
    nodes = found.type === 'folder' ? found.children : []
  }
  return found
}

export function displayPath(path: string): string {
  return path ? `~/${path}` : '~'
}

export function childrenOf(path: string): TreeNode[] {
  const node = getNode(path)
  return node?.type === 'folder' ? node.children : []
}
