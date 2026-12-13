import { executeCommand } from '@/app/commands'
import { IconButton } from '@/components/IconButton'
import { selectActiveTab, useEditor } from '@/state/editor'
import { describeInput } from '@/state/editorInputs'
import { useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'
import { EditorIcon } from '../editor/EditorIcon'
import { CompactMenu } from '../title-bar/CompactMenu'

/** The phone's title bar: the drawer, the active file (tap to switch), search and the menu. */
export function MobileTopBar() {
  const tab = useEditor(selectActiveTab)
  const toggleSidebar = useLayout((state) => state.toggleSidebar)
  const input = tab && describeInput(tab.path)

  return (
    <header className="flex h-12 shrink-0 items-center gap-0.5 border-b border-line bg-titlebar px-1 select-none">
      <IconButton
        icon="menu"
        label="Open Explorer"
        iconSize={20}
        onClick={() => toggleSidebar(true)}
        className="size-11"
      />
      <button
        type="button"
        onClick={() => executeCommand(CommandIds.quickOpen)}
        className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-[14px]"
        aria-label={input ? `Switch file (current: ${input.name})` : 'Switch file'}
      >
        {input ? (
          <>
            <EditorIcon path={input.path} name={input.name} />
            {input.dir && <span className="shrink truncate text-fg-subtle">{input.dir} ›</span>}
            <span className="truncate font-medium text-fg">{input.name}</span>
          </>
        ) : (
          <span className="text-fg-muted">aaron-roche</span>
        )}
      </button>
      <IconButton
        icon="search"
        label="Go to File"
        iconSize={20}
        onClick={() => executeCommand(CommandIds.quickOpen)}
        className="size-11"
      />
      <CompactMenu className="size-11" />
    </header>
  )
}
