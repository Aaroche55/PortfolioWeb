import { executeCommand } from '@/app/commands'
import { Icon } from '@/components/Icon'
import { IconButton } from '@/components/IconButton'
import { useExplorer } from '@/state/explorer'
import { CommandIds } from '../../commandIds'
import { FileTree } from './FileTree'

export function Explorer() {
  const rootOpen = useExplorer((state) => state.rootOpen)
  const toggleRoot = useExplorer((state) => state.toggleRoot)

  return (
    <div className="group/section flex flex-col">
      <div className="flex h-[22px] shrink-0 items-center pr-2 pl-1 select-none">
        <button
          type="button"
          aria-expanded={rootOpen}
          onClick={toggleRoot}
          className="flex h-full min-w-0 flex-1 items-center gap-0.5 text-2xs font-semibold tracking-[0.06em] text-fg uppercase"
        >
          <Icon name={rootOpen ? 'chevron-down' : 'chevron-right'} />
          <span className="truncate">Portfolio</span>
        </button>
        <IconButton
          icon="collapse-all"
          label="Collapse Folders in Explorer"
          iconSize={14}
          onClick={() => executeCommand(CommandIds.collapseFolders)}
          className="size-[22px] opacity-0 group-focus-within/section:opacity-100 group-hover/section:opacity-100"
        />
      </div>
      {rootOpen && <FileTree />}
    </div>
  )
}
