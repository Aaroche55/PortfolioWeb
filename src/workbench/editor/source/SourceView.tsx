import { useEffect, type CSSProperties } from 'react'
import { useSearchHighlights } from '@/features/search/highlights'
import { useScrollMemory } from '@/hooks/useScrollMemory'
import { useCursor } from '@/state/cursor'
import type { SourceContent, VfsFile } from '@/vfs/types'
import { Minimap } from './Minimap'

/** Must match `.source-lines` line-height in styles/editor.css. */
export const SOURCE_LINE_HEIGHT = 20

function renderLines(lines: readonly string[]): string {
  // One innerHTML write for the whole file is much cheaper than a React
  // element per line, and the lines never change once rendered.
  return lines
    .map(
      (line, index) =>
        `<div class="line" data-line="${index + 1}"><span class="ln">${index + 1}</span><span class="lc">${line}</span></div>`,
    )
    .join('')
}

/** Line and column of the caret after a click, from the browser selection. */
function caretPosition(container: HTMLElement): { line: number; column: number } | null {
  const selection = window.getSelection()
  const node = selection?.focusNode
  if (!selection || !node) return null

  const element = node instanceof Element ? node : node.parentElement
  const line = element?.closest<HTMLElement>('.line')
  const code = line?.querySelector('.lc')
  if (!line || !code || !container.contains(line)) return null

  let column = 1
  if (code.contains(node)) {
    const range = document.createRange()
    range.setStart(code, 0)
    range.setEnd(node, selection.focusOffset)
    column = range.toString().length + 1
  }
  return { line: Number(line.dataset.line), column }
}

export function SourceView({ file, source }: { file: VfsFile; source: SourceContent }) {
  const scrollRef = useScrollMemory<HTMLDivElement>(`${file.path}:source`)
  useSearchHighlights(scrollRef, { path: file.path, kind: 'source' })
  const setPosition = useCursor((state) => state.setPosition)
  const html = renderLines(source.lines)
  const gutterDigits = String(source.lines.length).length

  // The status bar only shows a position while the source is visible.
  useEffect(() => () => setPosition(null), [setPosition])

  function handlePointerUp() {
    const container = scrollRef.current
    if (!container) return
    const position = caretPosition(container)
    if (!position) return

    // Highlight the current line directly in the DOM: no re-render needed.
    container.querySelector('.line.is-current')?.classList.remove('is-current')
    container.querySelector(`[data-line="${position.line}"]`)?.classList.add('is-current')
    setPosition(position)
  }

  return (
    <div className="group/source flex min-h-0 flex-1">
      <div
        ref={scrollRef}
        role="region"
        aria-label={`${file.name} source`}
        tabIndex={0}
        onPointerUp={handlePointerUp}
        className="min-w-0 flex-1 overflow-auto pt-1 outline-none"
      >
        <div
          className="source-lines"
          style={{ '--gutter-width': `calc(${gutterDigits}ch + 36px)` } as CSSProperties}
          // Trusted HTML, highlighted from the site's own content at build time.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      <Minimap source={source} scrollRef={scrollRef} lineHeight={SOURCE_LINE_HEIGHT} />
    </div>
  )
}
