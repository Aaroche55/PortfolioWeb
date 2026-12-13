import type { PreviewContent, VfsFile } from '@/vfs/types'
import { ContactPreview } from './ContactPreview'
import { EducationPreview } from './EducationPreview'
import { MarkdownPreview } from './MarkdownPreview'
import { PdfPreview } from './PdfPreview'
import { PublicationsPreview } from './PublicationsPreview'
import { SkillsPreview } from './SkillsPreview'

/** Picks the preview for a file's content type. */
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
