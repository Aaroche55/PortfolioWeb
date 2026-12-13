import { useRef } from 'react'
import { selectActiveTab, useEditor } from '@/state/editor'
import { selectPanelOpen, useLayout } from '@/state/layout'
import { Breadcrumbs } from './Breadcrumbs'
import { EditorPane } from './EditorPane'
import { EditorTabs } from './EditorTabs'
import { useSwipe } from '../mobile/useSwipe'
import { Watermark } from './Watermark'

/** Swipes starting this close to the left edge open the drawer instead. */
const EDGE = 24

/** `compact` is the phone layout: no breadcrumbs, and swiping left or right changes tab. */
export function EditorArea({ compact = false }: { compact?: boolean }) {
  // A maximised panel takes over the editor's space.
  const hidden = useLayout(
    (state) => state.viewport !== 'mobile' && selectPanelOpen(state) && state.panelMaximized,
  )
  const hasTabs = useEditor((state) => state.tabs.length > 0)
  const activeTab = useEditor(selectActiveTab)
  const sectionRef = useRef<HTMLElement>(null)

  useSwipe(sectionRef, {
    enabled: compact,
    onSwipe: (direction, startX) => {
      if (startX >= EDGE) useEditor.getState().cycleTab(direction === -1 ? 1 : -1)
    },
  })

  return (
    <section
      ref={sectionRef}
      aria-label="Editor"
      hidden={hidden}
      className="relative flex min-h-0 flex-1 flex-col bg-editor"
    >
      {hasTabs ? (
        <>
          <EditorTabs />
          {activeTab && (
            <>
              {!compact && <Breadcrumbs path={activeTab.path} />}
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
