const EXTENSION_COLORS: Record<string, string> = {
  md: 'text-info',
  json: 'text-warning',
  bib: 'text-accent-text',
  sh: 'text-success',
  pdf: 'text-error',
}

/** Terminal colour for a file name, like `ls --color`. */
export function colorForFile(name: string): string {
  return EXTENSION_COLORS[name.split('.').pop() ?? ''] ?? 'text-fg'
}
