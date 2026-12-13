import { useRef } from 'react'
import { executeCommand } from '@/app/commands'
import { useProblems } from '@/features/problems/useProblems'
import { IconButton } from '@/components/IconButton'
import { Sash } from '@/components/Sash'
import { cx } from '@/lib/cx'
import { PANEL_SIZE, selectPanelOpen, useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'
import { PanelViewContent } from './PanelViewContent'
import { PANEL_CLEAR_ACTIONS, PANEL_TABS } from './tabs'

/** Keep at least this much of the editor visible when the panel is dragged tall. */
const EDITOR_MIN_HEIGHT = 120

export function Panel() {
  const visible = useLayout(selectPanelOpen)
  const height = useLayout((state) => state.panelHeight)
  const activeTab = useLayout((state) => state.panelTab)
  const maximized = useLayout((state) => state.panelMaximized)
  const openPanelTab = useLayout((state) => state.openPanelTab)
  const setPanelHeight = useLayout((state) => state.setPanelHeight)
  const togglePanel = useLayout((state) => state.togglePanel)
  const ref = useRef<HTMLElement>(null)
  const problemCount = useProblems().length

  const active = PANEL_TABS.find((tab) => tab.id === activeTab) ?? PANEL_TABS[0]!
  const clearAction = PANEL_CLEAR_ACTIONS[active.id]

  return (
    <section
      ref={ref}
      hidden={!visible}
      aria-label="Panel"
      style={maximized ? undefined : { height }}
      className={cx(
        'relative flex shrink-0 flex-col border-t border-line bg-panel',
        maximized ? 'min-h-0 flex-1' : 'max-h-[calc(100%-120px)]',
      )}
    >
      <div className="flex h-[35px] shrink-0 items-center justify-between pr-2 pl-3 select-none">
        <div role="tablist" aria-label="Panel views" className="flex h-full items-stretch gap-1">
          {PANEL_TABS.map((tab) => {
            const selected = tab.id === active.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => openPanelTab(tab.id)}
                className={cx(
                  'relative px-2 text-2xs font-medium tracking-[0.08em] uppercase transition-colors duration-100',
                  'after:absolute after:inset-x-2 after:bottom-1 after:h-px after:bg-accent after:transition-opacity',
                  selected
                    ? 'text-fg after:opacity-100'
                    : 'text-fg-subtle after:opacity-0 hover:text-fg-muted',
                )}
              >
                {tab.title}
                {tab.id === 'problems' && problemCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-hover px-1.5 py-px text-[10px] tracking-normal text-fg-muted">
                    {problemCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-0.5">
          {clearAction && (
            <IconButton
              icon="trash"
              label={clearAction.label}
              onClick={() => executeCommand(clearAction.command)}
            />
          )}
          <IconButton
            icon={maximized ? 'chevron-down' : 'chevron-up'}
            label={maximized ? 'Restore Panel Size' : 'Maximize Panel Size'}
            onClick={() => executeCommand(CommandIds.toggleMaximizedPanel)}
          />
          <IconButton icon="close" label="Hide Panel" onClick={() => togglePanel(false)} />
        </div>
      </div>

      <div role="tabpanel" aria-label={active.title} className="min-h-0 flex-1">
        {visible && <PanelViewContent tab={active.id} />}
      </div>

      {!maximized && (
        <Sash
          orientation="horizontal"
          targetRef={ref}
          size={height}
          min={PANEL_SIZE.min}
          max={() => (ref.current?.parentElement?.clientHeight ?? 0) - EDITOR_MIN_HEIGHT}
          direction={-1}
          onResize={setPanelHeight}
          onCollapse={() => togglePanel(false)}
          onReset={() => setPanelHeight(PANEL_SIZE.default)}
          label="Resize Panel"
          className="-top-[3px]"
        />
      )}
    </section>
  )
}
