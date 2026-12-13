import type { MouseEvent } from 'react'
import { HOME_PATH } from '@/vfs'
import type { FileMeta, VfsFile } from '@/vfs/types'
import { openPath } from '../navigation'
import { PreviewFrame } from './PreviewFrame'
import { Badge, Eyebrow, LinkButton, MetaItem, TagList, Title } from './ui'

export function MarkdownPreview({ file, html }: { file: VfsFile; html: string }) {
  // Links between content files are rewritten at build time to carry
  // `data-path`. Open them as tabs instead of reloading the page.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-path]')
    if (!link?.dataset.path) return
    event.preventDefault()
    openPath(link.dataset.path)
  }

  return (
    <PreviewFrame scrollKey={`${file.path}:preview`}>
      {file.meta && <DocHeader meta={file.meta} />}
      <div
        className="markdown"
        data-variant={file.path === HOME_PATH ? 'readme' : undefined}
        onClick={handleClick}
        // Trusted HTML, rendered from the site's own content at build time.
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </PreviewFrame>
  )
}

/** The header for experience and project files, built from their frontmatter. */
function DocHeader({ meta }: { meta: FileMeta }) {
  if (meta.type === 'experience') {
    return (
      <header className="mb-8 border-b border-line pb-7">
        <Eyebrow>{meta.employment}</Eyebrow>
        <Title>{meta.role}</Title>
        <p className="mt-1.5 text-[16px] text-fg-muted">{meta.company}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-fg-muted">
          <MetaItem icon="calendar">{meta.period}</MetaItem>
          <MetaItem icon="location">{meta.location}</MetaItem>
        </div>
        <div className="mt-5">
          <TagList tags={meta.tags} />
        </div>
      </header>
    )
  }

  return (
    <header className="mb-8 border-b border-line pb-7">
      <Eyebrow>{meta.category}</Eyebrow>
      <Title>{meta.title}</Title>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-fg-muted">
        <Badge tone={meta.status === 'Completed' ? 'success' : 'info'}>{meta.status}</Badge>
        <MetaItem icon="calendar">{meta.year}</MetaItem>
      </div>
      <div className="mt-5">
        <TagList tags={meta.tags} />
      </div>
      {(meta.github || meta.demo) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {meta.github && <LinkButton href={meta.github} label="GitHub" />}
          {meta.demo && <LinkButton href={meta.demo} label="Live demo" />}
        </div>
      )}
    </header>
  )
}
