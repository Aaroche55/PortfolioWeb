import { useRef } from 'react'
import { Sash } from '@/components/Sash'
import { cx } from '@/lib/cx'
import { selectSidebarOpen, SIDEBAR_SIZE, useLayout } from '@/state/layout'
import { SidebarViewContent } from './SidebarViewContent'
import { getSidebarView } from './views'

/** Keep at least this much room for the editor when the sidebar is dragged wide. */
const EDITOR_MIN_WIDTH = 240
const ACTIVITY_BAR_WIDTH = 48

export function Sidebar() {
  const visible = useLayout(selectSidebarOpen)
  const width = useLayout((state) => state.sidebarWidth)
  const viewId = useLayout((state) => state.sidebarView)
  const setSidebarWidth = useLayout((state) => state.setSidebarWidth)
  const toggleSidebar = useLayout((state) => state.toggleSidebar)
  const floating = useLayout((state) => state.viewport === 'tablet')
  const ref = useRef<HTMLElement>(null)

  const view = getSidebarView(viewId)

  return (
    // Hidden rather than unmounted, so scroll position and view state survive toggling.
    <aside
      ref={ref}
      hidden={!visible}
      aria-label={view.title}
      style={{ width }}
      className={cx(
        'flex shrink-0 flex-col border-r border-line bg-sidebar',
        floating
          ? 'absolute inset-y-0 left-12 z-30 max-w-[calc(100vw-96px)] shadow-widget'
          : 'relative max-w-[calc(100vw-288px)]',
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <SidebarViewContent view={view.id} />
      </div>

      {!floating && (
        <Sash
          orientation="vertical"
          targetRef={ref}
          size={width}
          min={SIDEBAR_SIZE.min}
          max={() =>
            Math.min(SIDEBAR_SIZE.max, window.innerWidth - ACTIVITY_BAR_WIDTH - EDITOR_MIN_WIDTH)
          }
          direction={1}
          onResize={setSidebarWidth}
          onCollapse={() => toggleSidebar(false)}
          onReset={() => setSidebarWidth(SIDEBAR_SIZE.default)}
          label="Resize Side Bar"
          className="-right-[3px]"
        />
      )}
    </aside>
  )
}
