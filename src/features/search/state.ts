import { create } from 'zustand'

export interface SearchOptions {
  matchCase: boolean
  wholeWord: boolean
  regex: boolean
}

/** A request to scroll an editor to a search result once its file is showing. */
export interface RevealRequest {
  path: string
  /** 1-based line in the source file. */
  line: number
  /** That line's text, used to find the same match in a formatted preview. */
  lineText: string
}

interface SearchState extends SearchOptions {
  query: string
  /** Files whose results are collapsed in the Search view. */
  collapsed: string[]
  reveal: RevealRequest | null
  /** Bumped to ask the Search view to focus its input. */
  focusRequest: number

  setQuery: (query: string) => void
  toggleOption: (option: keyof SearchOptions) => void
  toggleCollapsed: (path: string) => void
  setAllCollapsed: (paths: string[]) => void
  clear: () => void
  requestReveal: (request: RevealRequest) => void
  consumeReveal: () => void
  requestFocus: () => void
}

export const useSearch = create<SearchState>()((set) => ({
  query: '',
  matchCase: false,
  wholeWord: false,
  regex: false,
  collapsed: [],
  reveal: null,
  focusRequest: 0,

  setQuery: (query) => set({ query }),
  toggleOption: (option) => set((state) => ({ [option]: !state[option] })),
  toggleCollapsed: (path) =>
    set((state) => ({
      collapsed: state.collapsed.includes(path)
        ? state.collapsed.filter((item) => item !== path)
        : [...state.collapsed, path],
    })),
  setAllCollapsed: (paths) => set({ collapsed: paths }),
  clear: () => set({ query: '', collapsed: [], reveal: null }),
  requestReveal: (reveal) => set({ reveal }),
  consumeReveal: () => set({ reveal: null }),
  requestFocus: () => set((state) => ({ focusRequest: state.focusRequest + 1 })),
}))
