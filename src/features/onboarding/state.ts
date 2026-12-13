import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** The Welcome tab's walkthrough: things worth trying, ticked off as the visitor does them. */
export const WALKTHROUGH_STEPS = [
  'open-file',
  'quick-open',
  'commands',
  'search',
  'terminal',
  'theme',
] as const

export type WalkthroughStep = (typeof WALKTHROUGH_STEPS)[number]

interface OnboardingState {
  /** Show the Welcome tab when the site opens at `/`. */
  showOnStartup: boolean
  completed: WalkthroughStep[]
  setShowOnStartup: (show: boolean) => void
  complete: (step: WalkthroughStep) => void
}

export const useOnboarding = create<OnboardingState>()(
  persist(
    (set) => ({
      showOnStartup: true,
      completed: [],
      setShowOnStartup: (showOnStartup) => set({ showOnStartup }),
      complete: (step) =>
        set((state) =>
          state.completed.includes(step) ? state : { completed: [...state.completed, step] },
        ),
    }),
    { name: 'ar.onboarding', version: 1 },
  ),
)
