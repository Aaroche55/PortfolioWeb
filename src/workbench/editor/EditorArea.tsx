import { useLayout } from '@/state/layout'
import { Watermark } from './Watermark'

export function EditorArea() {
  // A maximised panel takes over the editor's space.
  const hidden = useLayout((state) => state.panelVisible && state.panelMaximized)

  return (
    <section
      aria-label="Editor"
      hidden={hidden}
      className="relative flex min-h-0 flex-1 flex-col bg-editor"
    >
      <Watermark />
    </section>
  )
}
