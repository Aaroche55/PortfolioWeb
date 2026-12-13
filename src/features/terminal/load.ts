/** The terminal's code (and its commands) loads separately from the main bundle. */
export const loadTerminal = () =>
  import('./Terminal').then((module) => ({ default: module.Terminal }))

export function preloadTerminal(): void {
  void loadTerminal()
}
