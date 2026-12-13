import { create } from 'zustand'

export type OutputLevel = 'info' | 'success' | 'warning' | 'error'

export interface OutputLine {
  id: number
  /** e.g. `14:02:11`. */
  time: string
  /** Which part of the site logged it, e.g. `contact.sh`. */
  channel: string
  level: OutputLevel
  text: string
}

interface OutputState {
  lines: OutputLine[]
  append: (channel: string, text: string, level?: OutputLevel) => void
  clear: () => void
}

const MAX_LINES = 200
let nextId = 1

/** The Output panel's log. Features write to it; the panel only reads. */
export const useOutput = create<OutputState>()((set) => ({
  lines: [],
  append: (channel, text, level = 'info') =>
    set((state) => ({
      lines: [
        ...state.lines,
        {
          id: nextId++,
          time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
          channel,
          level,
          text,
        },
      ].slice(-MAX_LINES),
    })),
  clear: () => set({ lines: [] }),
}))
