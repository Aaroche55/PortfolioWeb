/**
 * The phone layout is split out of the main bundle, since desktops never use
 * it. On phones, main.tsx starts loading it before the first render.
 */
export const loadMobileWorkbench = () =>
  import('./MobileWorkbench').then((module) => ({ default: module.MobileWorkbench }))
