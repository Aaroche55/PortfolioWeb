import { selectActiveTab, useEditor } from '@/state/editor'
import { useLayout } from '@/state/layout'
import { Breadcrumbs } from './Breadcrumbs'
import { EditorPane } from './EditorPane'
import { EditorTabs } from './EditorTabs'
import { Watermark } from './Watermark'

export function EditorArea() {
  // A maximised panel takes over the editor's space.
  const hidden = useLayout((state) => state.panelVisible && state.panelMaximized)
  const hasTabs = useEditor((state) => state.tabs.length > 0)
  const activeTab = useEditor(selectActiveTab)

  return (
    <section
      aria-label="Editor"
      hidden={hidden}
      className="relative flex min-h-0 flex-1 flex-col bg-editor"
    >
      {hasTabs ? (
        <>
          <EditorTabs />
          {activeTab && (
            <>
              <Breadcrumbs path={activeTab.path} />
              {/* Keyed by file, so each file starts with fresh view state. */}
              <EditorPane key={activeTab.path} tab={activeTab} />
            </>
          )}
        </>
      ) : (
        <Watermark />
      )}
    </section>
  )
}
