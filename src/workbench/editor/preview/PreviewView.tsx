import { lazy } from 'react'
import type { PreviewContent, VfsFile } from '@/vfs/types'
import { MarkdownPreview } from './MarkdownPreview'
import { PREVIEW_LOADERS } from './previewLoaders'

const EducationPreview = lazy(PREVIEW_LOADERS.education)
const SkillsPreview = lazy(PREVIEW_LOADERS.skills)
const PublicationsPreview = lazy(PREVIEW_LOADERS.publications)
const ContactPreview = lazy(PREVIEW_LOADERS.contact)
const PdfPreview = lazy(PREVIEW_LOADERS.pdf)

/** Picks the preview for a file's content type. The editor pane's Suspense covers lazy loads. */
export function PreviewView({ file, preview }: { file: VfsFile; preview: PreviewContent }) {
  switch (preview.view) {
    case 'markdown':
      return <MarkdownPreview file={file} html={preview.html} />
    case 'education':
      return <EducationPreview path={file.path} data={preview.data} />
    case 'skills':
      return <SkillsPreview path={file.path} data={preview.data} />
    case 'publications':
      return <PublicationsPreview path={file.path} entries={preview.entries} />
    case 'contact':
      return <ContactPreview path={file.path} data={preview.data} />
    case 'pdf':
      return <PdfPreview file={file} url={preview.url} />
    case 'source':
      return null
  }
}
