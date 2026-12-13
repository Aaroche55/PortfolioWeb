import { Icon } from '@/components/Icon'
import type { VfsFile } from '@/vfs/types'

export function PdfPreview({ file, url }: { file: VfsFile; url: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-end gap-2 border-b border-line px-4">
        <a
          href={url}
          download={file.name}
          className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1 text-[12.5px] font-medium text-on-accent transition-colors duration-100 hover:bg-accent-strong"
        >
          Download
        </a>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1 text-[12.5px] text-fg transition-colors duration-100 hover:bg-hover"
        >
          Open
          <Icon name="link-external" size={12} />
        </a>
      </div>
      <object
        data={url}
        type="application/pdf"
        className="min-h-0 w-full flex-1"
        aria-label={file.title}
      >
        <p className="p-8 text-fg-muted">
          Your browser can't show PDFs inline.{' '}
          <a href={url} className="text-accent-text underline">
            Download {file.name}
          </a>
          .
        </p>
      </object>
    </div>
  )
}
