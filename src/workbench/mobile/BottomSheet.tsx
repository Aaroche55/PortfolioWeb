import { useRef, type PointerEvent } from 'react'
import { executeCommand } from '@/app/commands'
import { IconButton } from '@/components/IconButton'
import { useProblems } from '@/features/problems/useProblems'
import { cx } from '@/lib/cx'
import { useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'
import { PanelViewContent } from '../panel/PanelViewContent'
import { PANEL_CLEAR_ACTIONS, PANEL_TABS } from '../panel/tabs'

/** Below this height when released, the sheet closes. */
const CLOSE_BELOW = 160

/**
 * The panel (Terminal, Problems, Output) as a bottom sheet. Drag the handle
 * up for full screen, or down to close. It sits above the on-screen keyboard.
 * While dragging, the height is written straight to the element: React only
 * hears about the drag when it ends.
 */
export function BottomSheet() {
  const open = useLayout((state) => state.compactPanelOpen)
  const expanded = useLayout((state) => state.panelMaximized)
  const tab = useLayout((state) => state.panelTab)
  const openPanelTab = useLayout((state) => state.openPanelTab)
  const togglePanel = useLayout((state) => state.togglePanel)
  const problemCount = useProblems().length
  const sheetRef = useRef<HTMLElement>(null)
  const clearAction = PANEL_CLEAR_ACTIONS[tab]

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const sheet = sheetRef.current
    if (!sheet || (event.target as Element).closest('button')) return
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    const startY = event.clientY
    const startHeight = sheet.getBoundingClientRect().height
    let height = startHeight
    sheet.style.transition = 'none'

    const onMove = (moveEvent: globalThis.PointerEvent) => {
      height = Math.max(0, startHeight - (moveEvent.clientY - startY))
      sheet.style.height = `${height}px`
    }
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onEnd)
      handle.removeEventListener('pointercancel', onEnd)
      sheet.style.transition = ''
      sheet.style.height = ''
      const layout = useLayout.getState()
      if (height < CLOSE_BELOW) {
        layout.togglePanel(false)
      } else if (height > window.innerHeight * 0.72 !== layout.panelMaximized) {
        layout.togglePanelMaximized()
      }
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onEnd)
    handle.addEventListener('pointercancel', onEnd)
  }

  return (
    <section
      ref={sheetRef}
      aria-label="Panel"
      inert={!open}
      className={cx(
        'fixed inset-x-0 z-40 flex flex-col rounded-t-2xl border-t border-line-strong bg-panel shadow-widget',
        'bottom-(--keyboard-inset,0px) transition-[translate,height] duration-200 ease-out',
        expanded ? 'h-[calc(100dvh-48px)]' : 'h-[55dvh]',
        open ? 'translate-y-0' : 'translate-y-[calc(100%+24px)]',
      )}
    >
      <div onPointerDown={handlePointerDown} className="shrink-0 touch-none select-none">
        <div className="flex justify-center pt-2 pb-1" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>
        <div className="flex h-11 items-center justify-between pr-1 pl-2">
          <div role="tablist" aria-label="Panel views" className="flex h-full items-stretch">
            {PANEL_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === tab}
                onClick={() => openPanelTab(item.id)}
                className={cx(
                  'relative px-3 text-2xs font-medium tracking-[0.08em] uppercase',
                  'after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:bg-accent',
                  item.id === tab ? 'text-fg after:opacity-100' : 'text-fg-subtle after:opacity-0',
                )}
              >
                {item.title}
                {item.id === 'problems' && problemCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-hover px-1.5 py-px text-[10px] tracking-normal text-fg-muted">
                    {problemCount}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center">
            {clearAction && (
              <IconButton
                icon="trash"
                label={clearAction.label}
                onClick={() => executeCommand(clearAction.command)}
                className="size-10"
              />
            )}
            <IconButton
              icon={expanded ? 'chevron-down' : 'chevron-up'}
              label={expanded ? 'Restore' : 'Full Screen'}
              onClick={() => executeCommand(CommandIds.toggleMaximizedPanel)}
              className="size-10"
            />
            <IconButton
              icon="close"
              label="Close"
              onClick={() => togglePanel(false)}
              className="size-10"
            />
          </div>
        </div>
      </div>
      <div className="min-h-0 flex-1 border-t border-line pb-[env(safe-area-inset-bottom)]">
        {open && <PanelViewContent tab={tab} />}
      </div>
    </section>
  )
}
