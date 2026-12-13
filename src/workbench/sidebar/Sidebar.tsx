import { lazy, Suspense, useRef, type ComponentType } from 'react'
import { Sash } from '@/components/Sash'
import { SIDEBAR_SIZE, useLayout, type SidebarViewId } from '@/state/layout'
import { Explorer } from './explorer/Explorer'
import { ViewHeader } from './ViewHeader'
import { VIEW_LOADERS } from './viewLoaders'
import { getSidebarView } from './views'

const VIEWS: Record<SidebarViewId, ComponentType> = {
  explorer: Explorer,
  search: lazy(VIEW_LOADERS.search),
  scm: lazy(VIEW_LOADERS.scm),
  extensions: lazy(VIEW_LOADERS.extensions),
}

/** Keep at least this much room for the editor when the sidebar is dragged wide. */
const EDITOR_MIN_WIDTH = 240
const ACTIVITY_BAR_WIDTH = 48

export function Sidebar() {
  const visible = useLayout((state) => state.sidebarVisible)
  const width = useLayout((state) => state.sidebarWidth)
  const viewId = useLayout((state) => state.sidebarView)
  const setSidebarWidth = useLayout((state) => state.setSidebarWidth)
  const toggleSidebar = useLayout((state) => state.toggleSidebar)
  const ref = useRef<HTMLElement>(null)

  const view = getSidebarView(viewId)
  const View = VIEWS[view.id]

  return (
    // Hidden rather than unmounted, so scroll position and view state survive toggling.
    <aside
      ref={ref}
      hidden={!visible}
      aria-label={view.title}
      style={{ width }}
      className="relative flex max-w-[calc(100vw-288px)] shrink-0 flex-col border-r border-line bg-sidebar"
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Suspense fallback={<ViewHeader title={view.title} />}>
          <View />
        </Suspense>
      </div>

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
    </aside>
  )
}
