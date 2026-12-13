import { cx } from '@/lib/cx'
import { Icon } from './Icon'
import type { IconName } from './icons'

interface FileIconStyle {
  icon: IconName
  className: string
}

const BY_NAME: Record<string, FileIconStyle> = {
  'README.md': { icon: 'info', className: 'text-info' },
  'package.json': { icon: 'package', className: 'text-error' },
}

const BY_EXTENSION: Record<string, FileIconStyle> = {
  md: { icon: 'markdown', className: 'text-info' },
  json: { icon: 'json', className: 'text-warning' },
  bib: { icon: 'library', className: 'text-accent-text' },
  sh: { icon: 'terminal-bash', className: 'text-success' },
  pdf: { icon: 'file-pdf', className: 'text-error' },
}

const FALLBACK: FileIconStyle = { icon: 'file', className: 'text-fg-muted' }

/** The coloured icon for a file, based on its name and extension. */
export function FileIcon({ name, className }: { name: string; className?: string }) {
  const extension = name.slice(name.lastIndexOf('.') + 1).toLowerCase()
  const style = BY_NAME[name] ?? BY_EXTENSION[extension] ?? FALLBACK
  return <Icon name={style.icon} className={cx('shrink-0', style.className, className)} />
}
