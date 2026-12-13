import { executeCommand } from '@/app/commands'
import { Icon } from '@/components/Icon'
import { IconButton } from '@/components/IconButton'
import { useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'

// Wired up in Phase 4, with the command registry behind each item.
const MENUS = ['File', 'View', 'Go', 'Terminal', 'Help'] as const

export function TitleBar() {
  const sidebarVisible = useLayout((state) => state.sidebarVisible)
  const panelVisible = useLayout((state) => state.panelVisible)

  return (
    <header className="relative flex h-[38px] shrink-0 items-center gap-3 border-b border-line bg-titlebar px-3 select-none">
      <WindowControls />

      <nav aria-label="Menu" className="flex items-center">
        {MENUS.map((menu) => (
          <button
            key={menu}
            type="button"
            className="h-6 rounded-md px-2 text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            {menu}
          </button>
        ))}
      </nav>

      <div className="absolute left-1/2 w-[min(36vw,520px)] -translate-x-1/2">
        <button
          type="button"
          onClick={() => executeCommand(CommandIds.quickOpen)}
          className="flex h-[26px] w-full items-center justify-center gap-2 rounded-md border border-line bg-input text-[12px] text-fg-muted transition-colors duration-100 hover:border-line-strong hover:text-fg"
        >
          <Icon name="search" size={14} />
          <span className="truncate">aaron-roche — portfolio</span>
        </button>
      </div>

      <div className="ml-auto flex items-center gap-0.5">
        <IconButton
          icon={sidebarVisible ? 'layout-sidebar-left' : 'layout-sidebar-left-off'}
          label="Toggle Primary Side Bar"
          aria-pressed={sidebarVisible}
          onClick={() => executeCommand(CommandIds.toggleSidebar)}
        />
        <IconButton
          icon={panelVisible ? 'layout-panel' : 'layout-panel-off'}
          label="Toggle Panel"
          aria-pressed={panelVisible}
          onClick={() => executeCommand(CommandIds.togglePanel)}
        />
      </div>
    </header>
  )
}

function WindowControls() {
  return (
    <div className="flex items-center gap-2 pr-1" aria-hidden>
      <span className="size-3 rounded-full bg-[#ff5f57]" />
      <span className="size-3 rounded-full bg-[#febc2e]" />
      <span className="size-3 rounded-full bg-[#28c840]" />
    </div>
  )
}
