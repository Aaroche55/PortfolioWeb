import { registerCommands } from '@/app/commands'
import { useEditor } from '@/state/editor'
import { useExplorer } from '@/state/explorer'
import { useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'

const editor = () => useEditor.getState()

/** Registers editor and Explorer commands. Returns an unregister function. */
export function registerEditorCommands(): () => void {
  return registerCommands([
    {
      id: CommandIds.togglePreview,
      title: 'Toggle Preview and Source',
      category: 'View',
      keybinding: 'mod+shift+v',
      run: () => {
        const { activePath, toggleMode } = editor()
        if (activePath) toggleMode(activePath)
      },
    },
    {
      id: CommandIds.closeEditor,
      title: 'Close Editor',
      category: 'View',
      // ⌘W/Ctrl+W close the browser tab and can't be overridden.
      keybinding: 'alt+w',
      run: () => {
        const { activePath, closeTab } = editor()
        if (activePath) closeTab(activePath)
      },
    },
    {
      id: CommandIds.closeAllEditors,
      title: 'Close All Editors',
      category: 'View',
      run: () => editor().closeAll(),
    },
    {
      id: CommandIds.nextEditor,
      title: 'Open Next Editor',
      category: 'View',
      // Ctrl+Tab switches browser tabs, so use Alt+] like a bracket "next".
      keybinding: 'alt+]',
      run: () => editor().cycleTab(1),
    },
    {
      id: CommandIds.previousEditor,
      title: 'Open Previous Editor',
      category: 'View',
      keybinding: 'alt+[',
      run: () => editor().cycleTab(-1),
    },
    {
      id: CommandIds.collapseFolders,
      title: 'Collapse Folders in Explorer',
      category: 'Explorer',
      run: () => useExplorer.getState().collapseAll(),
    },
    {
      id: CommandIds.revealActiveFile,
      title: 'Reveal Active File in Explorer',
      category: 'Explorer',
      run: () => {
        const { activePath } = editor()
        if (!activePath) return
        useLayout.getState().openView('explorer')
        useExplorer.getState().reveal(activePath)
      },
    },
  ])
}
