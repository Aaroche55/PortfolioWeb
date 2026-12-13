import type { ReactNode } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type TerminalEntry =
  | { id: number; kind: 'command'; cwd: string; text: string; vim: boolean; question?: string }
  | { id: number; kind: 'output'; node: ReactNode }

/** Keep the scrollback bounded, like a real terminal. */
const MAX_ENTRIES = 400
const MAX_HISTORY = 100

interface TerminalState {
  entries: TerminalEntry[]
  /** Current folder, relative to the portfolio root (`''` is `~`). */
  cwd: string
  /** Commands run, oldest first. Saved between visits, like a shell history file. */
  history: string[]
  /** The terminal is stuck in "vim" until the visitor works out how to quit. */
  mode: 'shell' | 'vim'
  busy: boolean
  /** Whether the welcome banner has been shown this session. */
  greeted: boolean
  /** Bumped to ask the terminal input to take focus. */
  focusRequest: number
  /** A question a command is waiting on, shown in place of the prompt. */
  question: string | null

  print: (node: ReactNode) => void
  echo: (text: string) => void
  setQuestion: (question: string | null) => void
  clear: () => void
  setCwd: (cwd: string) => void
  setMode: (mode: TerminalState['mode']) => void
  setBusy: (busy: boolean) => void
  pushHistory: (command: string) => void
  markGreeted: () => void
  requestFocus: () => void
}

let nextId = 1

export const useTerminal = create<TerminalState>()(
  persist(
    (set) => ({
      entries: [],
      cwd: '',
      history: [],
      mode: 'shell',
      busy: false,
      greeted: false,
      focusRequest: 0,
      question: null,

      print: (node) =>
        set((state) => ({
          entries: [...state.entries, { id: nextId++, kind: 'output' as const, node }].slice(
            -MAX_ENTRIES,
          ),
        })),
      echo: (text) =>
        set((state) => ({
          entries: [
            ...state.entries,
            {
              id: nextId++,
              kind: 'command' as const,
              cwd: state.cwd,
              text,
              vim: state.mode === 'vim',
              question: state.question ?? undefined,
            },
          ].slice(-MAX_ENTRIES),
        })),
      setQuestion: (question) => set({ question }),
      clear: () => set({ entries: [] }),
      setCwd: (cwd) => set({ cwd }),
      setMode: (mode) => set({ mode }),
      setBusy: (busy) => set({ busy }),
      pushHistory: (command) =>
        set((state) =>
          state.history.at(-1) === command
            ? state
            : { history: [...state.history, command].slice(-MAX_HISTORY) },
        ),
      markGreeted: () => set({ greeted: true }),
      requestFocus: () => set((state) => ({ focusRequest: state.focusRequest + 1 })),
    }),
    {
      name: 'ar.terminal',
      version: 1,
      partialize: ({ history }) => ({ history }),
    },
  ),
)
