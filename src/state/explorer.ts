import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { parentFolders } from '@/vfs'

interface ExplorerState {
  /** Whether the "Portfolio" section is open. */
  rootOpen: boolean
  /** Paths of expanded folders. */
  expanded: string[]
}

interface ExplorerActions {
  toggleRoot: () => void
  toggleFolder: (path: string) => void
  setFolderOpen: (path: string, open: boolean) => void
  collapseAll: () => void
  /** Expands every folder above a file so it is visible in the tree. */
  reveal: (path: string) => void
}

export const useExplorer = create<ExplorerState & ExplorerActions>()(
  persist(
    (set) => ({
      rootOpen: true,
      expanded: ['experience', 'projects'],

      toggleRoot: () => set((state) => ({ rootOpen: !state.rootOpen })),

      toggleFolder: (path) =>
        set((state) => ({
          expanded: state.expanded.includes(path)
            ? state.expanded.filter((item) => item !== path)
            : [...state.expanded, path],
        })),

      setFolderOpen: (path, open) =>
        set((state) => {
          const isOpen = state.expanded.includes(path)
          if (isOpen === open) return state
          return {
            expanded: open
              ? [...state.expanded, path]
              : state.expanded.filter((item) => item !== path),
          }
        }),

      collapseAll: () => set({ expanded: [] }),

      reveal: (path) =>
        set((state) => {
          const missing = parentFolders(path).filter((folder) => !state.expanded.includes(folder))
          if (missing.length === 0 && state.rootOpen) return state
          return { rootOpen: true, expanded: [...state.expanded, ...missing] }
        }),
    }),
    { name: 'ar.explorer', version: 1 },
  ),
)
