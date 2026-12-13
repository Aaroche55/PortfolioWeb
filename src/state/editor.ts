import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { fileCapabilities, getFile } from '@/vfs'

export type EditorMode = 'preview' | 'source'

export interface EditorTab {
  path: string
  /**
   * Unpinned tabs are "preview" tabs, shown in italics: opening another file
   * with a single click replaces them. Double-clicking pins a tab.
   */
  pinned: boolean
  mode: EditorMode
}

interface EditorState {
  tabs: EditorTab[]
  activePath: string | null
  /** Most recently used first, so closing a tab returns to the previous one. */
  recent: string[]
}

interface OpenOptions {
  pinned?: boolean
  mode?: EditorMode
}

interface EditorActions {
  openFile: (path: string, options?: OpenOptions) => void
  pinTab: (path: string) => void
  closeTab: (path: string) => void
  closeAll: () => void
  closeOthers: (path: string) => void
  /** Moves a tab to a new index in the tab strip. */
  moveTab: (path: string, toIndex: number) => void
  setMode: (path: string, mode: EditorMode) => void
  toggleMode: (path: string) => void
  /** Activates the tab `offset` places away, wrapping around. */
  cycleTab: (offset: number) => void
}

function defaultMode(path: string): EditorMode {
  const file = getFile(path)
  return file && fileCapabilities(file).preview ? 'preview' : 'source'
}

function touch(recent: string[], path: string): string[] {
  return [path, ...recent.filter((item) => item !== path)]
}

export const useEditor = create<EditorState & EditorActions>()(
  persist(
    (set, get) => ({
      tabs: [],
      activePath: null,
      recent: [],

      openFile: (path, { pinned = false, mode } = {}) => {
        if (!getFile(path)) return
        set((state) => {
          const existing = state.tabs.find((tab) => tab.path === path)
          if (existing) {
            const tabs = state.tabs.map((tab) =>
              tab.path === path
                ? { ...tab, pinned: tab.pinned || pinned, mode: mode ?? tab.mode }
                : tab,
            )
            return { tabs, activePath: path, recent: touch(state.recent, path) }
          }

          const tab: EditorTab = { path, pinned, mode: mode ?? defaultMode(path) }
          const tabs = [...state.tabs]
          const previewIndex = pinned ? -1 : tabs.findIndex((item) => !item.pinned)
          if (previewIndex !== -1) {
            tabs[previewIndex] = tab
          } else {
            const activeIndex = tabs.findIndex((item) => item.path === state.activePath)
            tabs.splice(activeIndex === -1 ? tabs.length : activeIndex + 1, 0, tab)
          }
          const recent = touch(
            state.recent.filter((item) => tabs.some((t) => t.path === item)),
            path,
          )
          return { tabs, activePath: path, recent }
        })
      },

      pinTab: (path) =>
        set((state) => ({
          tabs: state.tabs.map((tab) => (tab.path === path ? { ...tab, pinned: true } : tab)),
        })),

      closeTab: (path) =>
        set((state) => {
          const tabs = state.tabs.filter((tab) => tab.path !== path)
          const recent = state.recent.filter((item) => item !== path)
          const activePath =
            state.activePath === path ? (recent[0] ?? tabs.at(-1)?.path ?? null) : state.activePath
          return { tabs, recent, activePath }
        }),

      closeAll: () => set({ tabs: [], activePath: null, recent: [] }),

      closeOthers: (path) =>
        set((state) => ({
          tabs: state.tabs.filter((tab) => tab.path === path),
          activePath: path,
          recent: [path],
        })),

      moveTab: (path, toIndex) =>
        set((state) => {
          const from = state.tabs.findIndex((tab) => tab.path === path)
          if (from === -1 || from === toIndex) return state
          const tabs = [...state.tabs]
          const [tab] = tabs.splice(from, 1)
          tabs.splice(toIndex, 0, { ...tab!, pinned: true })
          return { tabs }
        }),

      setMode: (path, mode) => {
        const file = getFile(path)
        if (!file || !fileCapabilities(file)[mode]) return
        set((state) => ({
          tabs: state.tabs.map((tab) => (tab.path === path ? { ...tab, mode } : tab)),
        }))
      },

      toggleMode: (path) => {
        const tab = get().tabs.find((item) => item.path === path)
        if (tab) get().setMode(path, tab.mode === 'preview' ? 'source' : 'preview')
      },

      cycleTab: (offset) => {
        const { tabs, activePath } = get()
        if (tabs.length < 2) return
        const index = tabs.findIndex((tab) => tab.path === activePath)
        const next = tabs[(index + offset + tabs.length) % tabs.length]
        if (next) get().openFile(next.path)
      },
    }),
    {
      name: 'ar.editor',
      version: 1,
      partialize: ({ tabs, activePath, recent }): EditorState => ({ tabs, activePath, recent }),
      // Drop tabs for files that no longer exist after a content change.
      merge: (persisted, current) => {
        const saved = persisted as Partial<EditorState> | undefined
        const tabs = (saved?.tabs ?? []).filter((tab) => getFile(tab.path))
        const open = new Set(tabs.map((tab) => tab.path))
        const activePath = saved?.activePath && open.has(saved.activePath) ? saved.activePath : null
        const recent = (saved?.recent ?? []).filter((path) => open.has(path))
        return { ...current, tabs, activePath, recent }
      },
    },
  ),
)

export function selectActiveTab(state: EditorState): EditorTab | undefined {
  return state.tabs.find((tab) => tab.path === state.activePath)
}
