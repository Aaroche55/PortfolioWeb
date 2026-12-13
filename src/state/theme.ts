import { create } from 'zustand'
import { writeString } from '@/lib/storage'
import { DEFAULT_THEME, getTheme, isThemeId, THEMES, type ThemeId } from '@/themes/registry'

/** Also read by the inline script in index.html, which applies the theme before first paint. */
const STORAGE_KEY = 'ar.theme'

interface ThemeState {
  themeId: ThemeId
  setTheme: (id: ThemeId) => void
  /** Shows a theme without saving it, or restores the saved theme with `null`. */
  previewTheme: (id: ThemeId | null) => void
  cycleTheme: () => void
}

function setChromeColor(id: ThemeId) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getTheme(id).chrome)
}

function applyTheme(id: ThemeId) {
  const root = document.documentElement
  if (root.dataset.theme === id) return

  // Switch every colour in the same frame. Otherwise elements with hover
  // transitions fade from the old theme while the rest change at once.
  root.dataset.themeSwitching = ''
  root.dataset.theme = id
  setChromeColor(id)
  void document.body.offsetWidth // Apply the new styles while transitions are off.
  requestAnimationFrame(() => delete root.dataset.themeSwitching)
}

function initialTheme(): ThemeId {
  // The inline script in index.html has already chosen between the saved
  // theme and the system preference. Only an unknown saved id needs fixing.
  const root = document.documentElement
  const id = isThemeId(root.dataset.theme) ? root.dataset.theme : DEFAULT_THEME
  root.dataset.theme = id
  setChromeColor(id)
  return id
}

export const useTheme = create<ThemeState>()((set, get) => ({
  themeId: initialTheme(),

  setTheme: (id) => {
    applyTheme(id)
    writeString(STORAGE_KEY, id)
    set({ themeId: id })
  },

  previewTheme: (id) => applyTheme(id ?? get().themeId),

  cycleTheme: () => {
    const index = THEMES.findIndex((theme) => theme.id === get().themeId)
    const next = THEMES[(index + 1) % THEMES.length] ?? THEMES[0]
    get().setTheme(next.id)
  },
}))
