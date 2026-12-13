import { FileIcon } from '@/components/FileIcon'
import { Logo } from '@/components/Logo'
import { cx } from '@/lib/cx'
import { WELCOME_PATH } from '@/state/editorInputs'

/** The icon for an open editor: the file's type icon, or the site mark for the Welcome tab. */
export function EditorIcon({
  path,
  name,
  className,
}: {
  path: string
  name: string
  className?: string
}) {
  if (path === WELCOME_PATH) {
    return <Logo size={16} className={cx('shrink-0 text-accent-text', className)} />
  }
  return <FileIcon name={name} className={className} />
}
