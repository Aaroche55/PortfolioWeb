/// <reference types="vite/client" />

/** See plugins/codicons.ts. */
declare module '*.svg?codicon' {
  const icon: { viewBox: string; body: string }
  export default icon
}

/** See plugins/content. */
declare module 'virtual:content' {
  import type { FileContent, TreeNode, VfsFile } from '@/vfs/types'
  export const files: readonly VfsFile[]
  export const tree: readonly TreeNode[]
  /** Extra routes (e.g. folder URLs) mapped to the path of the file they open. */
  export const redirects: Readonly<Record<string, string>>
  export const loaders: Readonly<Record<string, () => Promise<{ default: FileContent }>>>
}
