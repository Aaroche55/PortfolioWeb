import { create } from 'zustand'

/** The clicked position in the source view, shown in the status bar. */
interface CursorState {
  position: { line: number; column: number } | null
  setPosition: (position: { line: number; column: number } | null) => void
}

export const useCursor = create<CursorState>()((set) => ({
  position: null,
  setPosition: (position) => set({ position }),
}))
