/**
 * Sidebar views other than the Explorer are loaded on demand, along with
 * the data they show. `preloadSidebarView` starts that early, e.g. when the
 * pointer moves over a view's icon.
 */
export const VIEW_LOADERS = {
  search: () => import('./search/SearchView').then((module) => ({ default: module.SearchView })),
  scm: () =>
    import('./scm/SourceControlView').then((module) => ({ default: module.SourceControlView })),
  extensions: () =>
    import('./extensions/ExtensionsView').then((module) => ({ default: module.ExtensionsView })),
}

export function preloadSidebarView(id: string): void {
  if (id in VIEW_LOADERS) void VIEW_LOADERS[id as keyof typeof VIEW_LOADERS]()
}

export function preloadSidebarViewsWhenIdle(): void {
  const run = () => Object.keys(VIEW_LOADERS).forEach(preloadSidebarView)
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 })
  else setTimeout(run, 2000)
}
