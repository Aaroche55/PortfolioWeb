/// <reference types="vite/client" />

/** See plugins/codicons.ts. */
declare module '*.svg?codicon' {
  const icon: { viewBox: string; body: string }
  export default icon
}

/** See plugins/content. */
declare module 'virtual:content' {
  import type { FileContent, Problem, Profile, TreeNode, VfsFile } from '@/vfs/types'
  export const files: readonly VfsFile[]
  export const tree: readonly TreeNode[]
  /** Extra routes (e.g. folder URLs) mapped to the path of the file they open. */
  export const redirects: Readonly<Record<string, string>>
  /** Number of in-progress "changes" in the Source Control view. */
  export const scmChangeCount: number
  export const profile: Profile
  export const problems: readonly Problem[]
  export const loaders: Readonly<Record<string, () => Promise<{ default: FileContent }>>>
}

declare module 'virtual:content/search' {
  import type { SearchIndexEntry } from '@/vfs/types'
  const index: readonly SearchIndexEntry[]
  export default index
}

declare module 'virtual:content/timeline' {
  import type { Timeline } from '@/vfs/types'
  const timeline: Timeline
  export default timeline
}

declare module 'virtual:content/skills' {
  import type { SkillIndexGroup } from '@/vfs/types'
  const skills: readonly SkillIndexGroup[]
  export default skills
}
