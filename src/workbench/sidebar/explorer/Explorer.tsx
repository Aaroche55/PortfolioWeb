import { executeCommand } from '@/app/commands'
import { IconButton } from '@/components/IconButton'
import { useExplorer } from '@/state/explorer'
import { CommandIds } from '../../commandIds'
import { ViewHeader } from '../ViewHeader'
import { ViewSection } from '../ViewSection'
import { FileTree } from './FileTree'

export function Explorer() {
  const rootOpen = useExplorer((state) => state.rootOpen)
  const toggleRoot = useExplorer((state) => state.toggleRoot)

  return (
    <>
      <ViewHeader title="Explorer" />
      <ViewSection
        title="Portfolio"
        open={rootOpen}
        onToggle={toggleRoot}
        grow
        actions={
          <IconButton
            icon="collapse-all"
            label="Collapse Folders in Explorer"
            iconSize={14}
            onClick={() => executeCommand(CommandIds.collapseFolders)}
            className="size-[22px]"
          />
        }
      >
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <FileTree />
        </div>
      </ViewSection>
    </>
  )
}
