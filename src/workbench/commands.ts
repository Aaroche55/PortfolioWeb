import { registerCommands, type Command } from '@/app/commands'
import { SITE } from '@/app/site'
import { usePalette } from '@/features/palette/state'
import { useSearch } from '@/features/search/state'
import { useOutput } from '@/features/output/state'
import { useTerminal } from '@/features/terminal/state'
import { useEditor } from '@/state/editor'
import { WELCOME_PATH } from '@/state/editorInputs'
import { selectPanelOpen, useLayout } from '@/state/layout'
import { useTheme } from '@/state/theme'
import { getFile, PROFILE } from '@/vfs'
import { CommandIds } from './commandIds'
import { openPath } from './editor/navigation'

const layout = () => useLayout.getState()
const palette = () => usePalette.getState()

const CV_PATH = 'cv.pdf'

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function focusTerminal() {
  layout().openPanelTab('terminal')
  useTerminal.getState().requestFocus()
}

/** Commands that only exist when there's something for them to do. */
function optionalCommands(): Command[] {
  const commands: Command[] = PROFILE.links.map((link) => ({
    id: `${CommandIds.openLink}.${link.label.toLowerCase()}`,
    title: `Open ${link.label}`,
    category: 'Help',
    run: () => openExternal(link.url),
  }))
  if (getFile(CV_PATH)) {
    commands.push({
      id: CommandIds.openCv,
      title: 'Open CV',
      category: 'File',
      run: () => openPath(CV_PATH),
    })
  }
  return commands
}

/** Registers the layout and preferences commands. Returns an unregister function. */
export function registerWorkbenchCommands(): () => void {
  return registerCommands([
    {
      id: CommandIds.showCommands,
      title: 'Show All Commands',
      category: 'View',
      keybinding: 'mod+shift+p',
      run: () => palette().show('>'),
    },
    {
      id: CommandIds.quickOpen,
      title: 'Go to File…',
      category: 'Go',
      keybinding: 'mod+p',
      run: () => palette().show(''),
    },
    {
      id: CommandIds.gotoLine,
      title: 'Go to Line…',
      category: 'Go',
      keybinding: 'ctrl+g',
      run: () => palette().show(':'),
    },
    {
      id: CommandIds.selectTheme,
      title: 'Color Theme',
      category: 'Preferences',
      run: () => palette().show('', 'theme'),
    },
    {
      id: CommandIds.goBack,
      title: 'Go Back',
      category: 'Go',
      run: () => window.history.back(),
    },
    {
      id: CommandIds.goForward,
      title: 'Go Forward',
      category: 'Go',
      run: () => window.history.forward(),
    },
    {
      id: CommandIds.focusTerminal,
      title: 'Focus Terminal',
      category: 'Terminal',
      run: focusTerminal,
    },
    {
      id: CommandIds.clearTerminal,
      title: 'Clear Terminal',
      category: 'Terminal',
      run: () => useTerminal.getState().clear(),
    },
    {
      id: CommandIds.openContact,
      title: 'Contact Aaron',
      category: 'Help',
      run: () => openPath('contact.sh'),
    },
    {
      id: CommandIds.runContact,
      title: 'Run contact.sh',
      category: 'Terminal',
      run: () => {
        openPath('contact.sh')
        void import('@/features/contact/send').then((module) => module.runContactScript())
      },
    },
    {
      id: CommandIds.showWelcome,
      title: 'Welcome',
      category: 'Help',
      run: () => useEditor.getState().openFile(WELCOME_PATH, { pinned: true }),
    },
    {
      id: CommandIds.showProblems,
      title: 'Show Problems',
      category: 'View',
      keybinding: 'mod+shift+m',
      run: () => layout().openPanelTab('problems'),
    },
    {
      id: CommandIds.showOutput,
      title: 'Show Output',
      category: 'View',
      keybinding: 'mod+shift+u',
      run: () => layout().openPanelTab('output'),
    },
    {
      id: CommandIds.clearOutput,
      title: 'Clear Output',
      category: 'Output',
      run: () => useOutput.getState().clear(),
    },
    {
      id: CommandIds.viewSource,
      title: 'View Source on GitHub',
      category: 'Help',
      run: () => openExternal(SITE.repositoryUrl),
    },
    ...optionalCommands(),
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
      run: () => {
        const state = layout()
        if (selectPanelOpen(state) && state.panelTab === 'terminal') state.togglePanel(false)
        else focusTerminal()
      },
    },
    {
      id: CommandIds.nextTheme,
      title: 'Next Color Theme',
      category: 'Preferences',
      run: () => useTheme.getState().cycleTheme(),
    },
  ])
}
