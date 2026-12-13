import { useRef } from 'react'
import { PaletteHost } from '@/features/palette/PaletteHost'
import { useLayout } from '@/state/layout'
import { EditorArea } from '../editor/EditorArea'
import { StatusBar } from '../status-bar/StatusBar'
import { BottomSheet } from './BottomSheet'
import { Drawer } from './Drawer'
import { MobileTopBar } from './MobileTopBar'
import { useKeyboardInset } from './useKeyboardInset'
import { useSwipe } from './useSwipe'

/** How close to the left edge a swipe must start to open the drawer. */
const EDGE = 24

/**
 * The phone layout: a top bar, one editor with swipeable tabs, and the
 * status bar. The sidebar becomes a drawer and the panel a bottom sheet.
 */
export function MobileWorkbench() {
  const rootRef = useRef<HTMLDivElement>(null)
  useKeyboardInset()

  // A swipe right that starts at the left edge opens the drawer.
  useSwipe(rootRef, {
    onSwipe: (direction, startX) => {
      if (direction === 1 && startX < EDGE) useLayout.getState().toggleSidebar(true)
    },
  })

  return (
    <div
      ref={rootRef}
      className="flex h-dvh flex-col overflow-hidden bg-editor pt-[env(safe-area-inset-top)] text-fg"
    >
      <MobileTopBar />
      <main className="flex min-h-0 flex-1 flex-col">
        <EditorArea compact />
      </main>
      <div className="pb-[env(safe-area-inset-bottom)]">
        <StatusBar />
      </div>
      <Drawer />
      <BottomSheet />
      <PaletteHost />
    </div>
  )
}
