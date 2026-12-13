import { useRef } from 'react'
import { IconButton } from '@/components/IconButton'
import { Sash } from '@/components/Sash'
import { SIDEBAR_SIZE, useLayout } from '@/state/layout'
import { Explorer } from './explorer/Explorer'
import { ViewPlaceholder } from './ViewPlaceholder'
import { getSidebarView } from './views'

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

  return (
    // Hidden rather than unmounted, so scroll position and view state survive toggling.
    <aside
      ref={ref}
      hidden={!visible}
      aria-label={view.title}
      style={{ width }}
      className="relative flex max-w-[calc(100vw-288px)] shrink-0 flex-col border-r border-line bg-sidebar"
    >
      <div className="flex h-[35px] shrink-0 items-center justify-between pr-2 pl-5 select-none">
        <h2 className="truncate text-2xs font-medium tracking-[0.08em] text-fg-muted uppercase">
          {view.title}
        </h2>
        <IconButton icon="ellipsis" label="More Actions…" />
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        {view.id === 'explorer' ? <Explorer /> : <ViewPlaceholder view={view} />}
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
