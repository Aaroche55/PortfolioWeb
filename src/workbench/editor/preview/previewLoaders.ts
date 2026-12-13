/**
 * Previews other than Markdown load on demand: most visits start on a
 * Markdown file, so the rest stay out of the main bundle.
 */
export const PREVIEW_LOADERS = {
  education: () => import('./EducationPreview').then((m) => ({ default: m.EducationPreview })),
  skills: () => import('./SkillsPreview').then((m) => ({ default: m.SkillsPreview })),
  publications: () =>
    import('./PublicationsPreview').then((m) => ({ default: m.PublicationsPreview })),
  contact: () => import('./ContactPreview').then((m) => ({ default: m.ContactPreview })),
  pdf: () => import('./PdfPreview').then((m) => ({ default: m.PdfPreview })),
}

/** Loads every preview when the browser is idle, so opening any file is instant. */
export function preloadPreviewsWhenIdle(): void {
  const run = () => Object.values(PREVIEW_LOADERS).forEach((load) => void load())
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 })
  else setTimeout(run, 2000)
}
