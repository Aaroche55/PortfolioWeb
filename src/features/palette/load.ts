/** The palette's code is split out and loaded the first time it opens. */
export const loadQuickInput = () =>
  import('./QuickInput').then((module) => ({ default: module.QuickInput }))

/** Starts loading the palette early, e.g. on hover or when the browser is idle. */
export function preloadPalette(): void {
  void loadQuickInput()
}
