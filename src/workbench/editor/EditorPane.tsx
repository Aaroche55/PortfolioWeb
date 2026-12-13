import { lazy, Suspense, use } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Icon } from '@/components/Icon'
import type { EditorTab } from '@/state/editor'
import { WELCOME_PATH } from '@/state/editorInputs'
import { getFile, loadFile } from '@/vfs'
import type { VfsFile } from '@/vfs/types'
import { PreviewView } from './preview/PreviewView'
import { SourceView } from './source/SourceView'

const WelcomePage = lazy(() =>
  import('./welcome/WelcomePage').then((module) => ({ default: module.WelcomePage })),
)

/** Shows the active tab: a file (as a preview or as source), or a page like Welcome. */
export function EditorPane({ tab }: { tab: EditorTab }) {
  if (tab.path === WELCOME_PATH) {
    return (
      <Suspense fallback={<Loading />}>
        <WelcomePage />
      </Suspense>
    )
  }

  const file = getFile(tab.path)
  if (!file) return null

  return (
    <ErrorBoundary fallback={(_, retry) => <LoadError file={file} onRetry={retry} />}>
      <Suspense fallback={<Loading />}>
        <FileContentView file={file} mode={tab.mode} />
      </Suspense>
    </ErrorBoundary>
  )
}

function FileContentView({ file, mode }: { file: VfsFile; mode: EditorTab['mode'] }) {
  // Resolves synchronously for files that are already loaded (see vfs/loadFile).
  const content = use(loadFile(file.path))
  const showSource = mode === 'source' || content.preview.view === 'source'

  if (showSource && content.source) return <SourceView file={file} source={content.source} />
  return <PreviewView file={file} preview={content.preview} />
}

function Loading() {
  // Appears only if loading is slow, so fast loads don't flash.
  return (
    <div className="flex flex-1 [animation:fade-in_150ms_ease-out_300ms_forwards] items-center justify-center text-[12px] text-fg-subtle opacity-0">
      Loading…
    </div>
  )
}

function LoadError({ file, onRetry }: { file: VfsFile; onRetry: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <Icon name="warning" size={28} className="text-warning" />
      <p className="text-fg-muted">Couldn't open {file.name}. Check your connection.</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md bg-accent px-3 py-1 text-[12.5px] font-medium text-on-accent hover:bg-accent-strong"
      >
        Try again
      </button>
    </div>
  )
}
