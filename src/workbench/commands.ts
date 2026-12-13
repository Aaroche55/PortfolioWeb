import { registerCommands } from '@/app/commands'
import { useSearch } from '@/features/search/state'
import { useLayout } from '@/state/layout'
import { useTheme } from '@/state/theme'
import { CommandIds } from './commandIds'

const layout = () => useLayout.getState()

/** Registers the layout and preferences commands. Returns an unregister function. */
export function registerWorkbenchCommands(): () => void {
  return registerCommands([
    {
      id: CommandIds.toggleSidebar,
      title: 'Toggle Primary Side Bar',
      category: 'View',
      keybinding: 'mod+b',
      run: () => layout().toggleSidebar(),
    },
    {
      id: CommandIds.togglePanel,
      title: 'Toggle Panel',
      category: 'View',
      keybinding: 'mod+j',
      run: () => layout().togglePanel(),
    },
    {
      id: CommandIds.toggleMaximizedPanel,
      title: 'Toggle Maximized Panel',
      category: 'View',
      run: () => layout().togglePanelMaximized(),
    },
    {
      id: CommandIds.showExplorer,
      title: 'Show Explorer',
      category: 'View',
      keybinding: 'mod+shift+e',
      run: () => layout().openView('explorer'),
    },
    {
      id: CommandIds.showSearch,
      title: 'Show Search',
      category: 'View',
      keybinding: 'mod+shift+f',
      run: () => {
        layout().openView('search')
        useSearch.getState().requestFocus()
      },
    },
    {
      id: CommandIds.clearSearch,
      title: 'Clear Search Results',
      category: 'Search',
      run: () => useSearch.getState().clear(),
    },
    {
      id: CommandIds.showSourceControl,
      title: 'Show Source Control',
      category: 'View',
      keybinding: 'ctrl+shift+g',
      run: () => layout().openView('scm'),
    },
    {
      id: CommandIds.showExtensions,
      title: 'Show Extensions',
      category: 'View',
      keybinding: 'mod+shift+x',
      run: () => layout().openView('extensions'),
    },
    {
      id: CommandIds.toggleTerminal,
      title: 'Toggle Terminal',
      category: 'Terminal',
      keybinding: 'ctrl+`',
      run: () => layout().togglePanelTab('terminal'),
    },
    {
      id: CommandIds.nextTheme,
      title: 'Next Color Theme',
      category: 'Preferences',
      run: () => useTheme.getState().cycleTheme(),
    },
  ])
}
