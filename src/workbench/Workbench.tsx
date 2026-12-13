import { lazy, Suspense } from 'react'
import { PaletteHost } from '@/features/palette/PaletteHost'
import { useLayout } from '@/state/layout'
import { ActivityBar } from './activity-bar/ActivityBar'
import { EditorArea } from './editor/EditorArea'
import { loadMobileWorkbench } from './mobile/load'
import { Panel } from './panel/Panel'
import { Sidebar } from './sidebar/Sidebar'
import { StatusBar } from './status-bar/StatusBar'
import { TitleBar } from './title-bar/TitleBar'

const MobileWorkbench = lazy(loadMobileWorkbench)

/**
 * The editor window. Each region subscribes to its own slice of layout state,
 * so toggling or resizing one region never re-renders the others. Phones get
 * a separate, simpler layout built from the same parts.
 */
export function Workbench() {
  const viewport = useLayout((state) => state.viewport)
  const drawerOpen = useLayout((state) => state.viewport === 'tablet' && state.drawerOpen)
  const toggleSidebar = useLayout((state) => state.toggleSidebar)

  if (viewport === 'mobile') {
    return (
      <Suspense fallback={<div className="h-dvh bg-editor" />}>
        <MobileWorkbench />
      </Suspense>
    )
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-editor text-fg">
      <TitleBar />
      <div className="relative flex min-h-0 flex-1">
        <ActivityBar />
        <Sidebar />
        {drawerOpen && (
          // On tablets the sidebar floats; clicking beside it closes it.
          <div
            aria-hidden
            onClick={() => toggleSidebar(false)}
            className="absolute inset-y-0 right-0 left-12 z-20 bg-[rgb(0_0_0/0.25)]"
          />
        )}
        <main className="flex min-w-0 flex-1 flex-col">
          <EditorArea />
          <Panel />
        </main>
      </div>
      <StatusBar />
      <PaletteHost />
    </div>
  )
}
