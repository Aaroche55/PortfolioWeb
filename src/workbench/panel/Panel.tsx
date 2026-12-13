import { useRef } from 'react'
import { executeCommand } from '@/app/commands'
import { IconButton } from '@/components/IconButton'
import { Sash } from '@/components/Sash'
import { cx } from '@/lib/cx'
import { PANEL_SIZE, useLayout, type PanelTabId } from '@/state/layout'
import { CommandIds } from '../commandIds'

const TABS: readonly { id: PanelTabId; title: string; placeholder: string }[] = [
  { id: 'problems', title: 'Problems', placeholder: 'No problems have been detected… yet.' },
  { id: 'output', title: 'Output', placeholder: 'Output from the contact form appears here.' },
  { id: 'terminal', title: 'Terminal', placeholder: 'The terminal playground arrives in Phase 4.' },
]

/** Keep at least this much of the editor visible when the panel is dragged tall. */
const EDITOR_MIN_HEIGHT = 120

export function Panel() {
  const visible = useLayout((state) => state.panelVisible)
  const height = useLayout((state) => state.panelHeight)
  const activeTab = useLayout((state) => state.panelTab)
  const maximized = useLayout((state) => state.panelMaximized)
  const openPanelTab = useLayout((state) => state.openPanelTab)
  const setPanelHeight = useLayout((state) => state.setPanelHeight)
  const togglePanel = useLayout((state) => state.togglePanel)
  const ref = useRef<HTMLElement>(null)

  const active = TABS.find((tab) => tab.id === activeTab) ?? TABS[0]!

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
          {TABS.map((tab) => {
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
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-0.5">
          <IconButton
            icon={maximized ? 'chevron-down' : 'chevron-up'}
            label={maximized ? 'Restore Panel Size' : 'Maximize Panel Size'}
            onClick={() => executeCommand(CommandIds.toggleMaximizedPanel)}
          />
          <IconButton icon="close" label="Hide Panel" onClick={() => togglePanel(false)} />
        </div>
      </div>

      <div
        role="tabpanel"
        aria-label={active.title}
        className="min-h-0 flex-1 overflow-auto px-5 py-2"
      >
        <p className="font-mono text-[12px] text-fg-subtle">{active.placeholder}</p>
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
