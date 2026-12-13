import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * `quick` is the main palette: files by default, commands after `>`, a line
 * number after `:`, help after `?`. `theme` picks a colour theme with a live
 * preview.
 */
export type PickerKind = 'quick' | 'theme'

interface PaletteState {
  open: boolean
  picker: PickerKind
  /** The input's value when the palette opens, e.g. `>` for commands. */
  initialValue: string
  /** Bumped on every open, so the palette starts fresh each time. */
  session: number
  /** Most recently run command ids, newest first. Saved between visits. */
  recentCommands: string[]

  show: (initialValue?: string, picker?: PickerKind) => void
  hide: () => void
  recordCommand: (id: string) => void
}

export const usePalette = create<PaletteState>()(
  persist(
    (set) => ({
      open: false,
      picker: 'quick',
      initialValue: '',
      session: 0,
      recentCommands: [],

      show: (initialValue = '', picker = 'quick') =>
        set((state) => ({ open: true, picker, initialValue, session: state.session + 1 })),
      hide: () => set({ open: false }),
      recordCommand: (id) =>
        set((state) => ({
          recentCommands: [id, ...state.recentCommands.filter((item) => item !== id)].slice(0, 8),
        })),
    }),
    {
      name: 'ar.palette',
      version: 1,
      partialize: ({ recentCommands }) => ({ recentCommands }),
    },
  ),
)
