import { PaletteHost } from '@/features/palette/PaletteHost'
import { ActivityBar } from './activity-bar/ActivityBar'
import { EditorArea } from './editor/EditorArea'
import { Panel } from './panel/Panel'
import { Sidebar } from './sidebar/Sidebar'
import { StatusBar } from './status-bar/StatusBar'
import { TitleBar } from './title-bar/TitleBar'

/**
 * The editor window. Each region subscribes to its own slice of layout state,
 * so toggling or resizing one region never re-renders the others.
 */
export function Workbench() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-editor text-fg">
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        <ActivityBar />
        <Sidebar />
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
