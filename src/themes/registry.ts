/**
 * Theme metadata. Each theme's colours live in its own CSS file in this folder
 * as a block of `--ide-*` variables. Switching theme only changes the
 * `data-theme` attribute on <html>.
 */
export interface ThemeMeta {
  id: string
  label: string
  kind: 'dark' | 'light' | 'high contrast'
  /** Colour of the browser UI (`<meta name="theme-color">`). Matches the title bar. */
  chrome: string
}

export const THEMES = [
  { id: 'amethyst', label: 'Amethyst', kind: 'dark', chrome: '#0e0c14' },
  { id: 'daylight', label: 'Daylight', kind: 'light', chrome: '#f3f1f8' },
  { id: 'ember', label: 'Ember', kind: 'dark', chrome: '#16120e' },
  { id: 'neon', label: 'Neon', kind: 'dark', chrome: '#110a1d' },
  { id: 'contrast', label: 'Contrast', kind: 'high contrast', chrome: '#000000' },
] as const satisfies readonly ThemeMeta[]

export type ThemeId = (typeof THEMES)[number]['id']

export const DEFAULT_THEME: ThemeId = 'amethyst'

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value)
}

export function getTheme(id: ThemeId): ThemeMeta {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]
}
