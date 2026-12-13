import { Fragment } from 'react'
import { Icon } from '@/components/Icon'
import { describeInput } from '@/state/editorInputs'
import { parentFolders } from '@/vfs'
import { EditorIcon } from './EditorIcon'
import { revealFolder } from './navigation'

/** `portfolio › experience › dell.md`. Folder segments reveal that folder in the Explorer. */
export function Breadcrumbs({ path }: { path: string }) {
  const file = describeInput(path)
  if (!file) return null

  const segments: { label: string; folder: string | null }[] = file.virtual
    ? []
    : [
        { label: 'portfolio', folder: null },
        ...parentFolders(path).map((folder) => ({
          label: folder.split('/').pop() ?? folder,
          folder,
        })),
      ]

  return (
    <nav
      aria-label="Breadcrumbs"
      className="flex h-[24px] shrink-0 items-center gap-0.5 overflow-hidden px-3 text-[12px] whitespace-nowrap text-fg-subtle select-none"
    >
      {segments.map((segment) => (
        <Fragment key={segment.label}>
          <button
            type="button"
            onClick={() => revealFolder(segment.folder)}
            className="rounded px-1 transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            {segment.label}
          </button>
          <Icon name="chevron-right" size={12} className="shrink-0 opacity-70" />
        </Fragment>
      ))}
      <span className="flex items-center gap-1 px-1 text-fg-muted" aria-current="page">
        <EditorIcon path={path} name={file.name} className="size-3.5" />
        {file.name}
      </span>
    </nav>
  )
}
