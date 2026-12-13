import { getCommand } from '@/app/commands'
import { Kbd } from '@/components/Kbd'
import { Logo } from '@/components/Logo'
import { CommandIds } from '../commandIds'

/** Shortcuts shown when no file is open. Unregistered commands are skipped. */
const HINTS = [
  CommandIds.showCommands,
  CommandIds.quickOpen,
  CommandIds.toggleTerminal,
  CommandIds.toggleSidebar,
  CommandIds.showSearch,
]

/** The empty-editor screen: the site mark plus a few useful shortcuts. */
export function Watermark() {
  const hints = HINTS.map((id) => getCommand(id)).filter((command) => command?.keybinding)

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 p-8 select-none">
      <div className="flex flex-col items-center gap-3">
        <Logo size={88} className="text-fg-subtle/40" />
        <div className="text-center">
          <p className="text-[15px] font-medium text-fg-muted">Aaron Roche</p>
          <p className="text-[12px] text-fg-subtle">Software Engineer & Researcher</p>
        </div>
      </div>

      <dl className="grid grid-cols-[auto_auto] items-center gap-x-4 gap-y-2.5 text-[12px] pointer-coarse:hidden">
        {hints.map(
          (command) =>
            command?.keybinding && (
              <div key={command.id} className="contents">
                <dt className="text-right text-fg-subtle">{command.title}</dt>
                <dd>
                  <Kbd chord={command.keybinding} />
                </dd>
              </div>
            ),
        )}
      </dl>
    </div>
  )
}
