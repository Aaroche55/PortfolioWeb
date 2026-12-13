import { SITE } from '@/app/site'
import type { MenuEntry } from '@/components/Menu'
import { PROFILE } from '@/vfs'
import { openPath } from '../editor/navigation'
import { CommandIds } from '../commandIds'

const separator = { type: 'separator' } as const
const command = (id: string, label?: string): MenuEntry => ({ type: 'command', command: id, label })

const profileLinks: MenuEntry[] = PROFILE.links.map((link) => ({
  type: 'link',
  label: link.label,
  href: link.url,
}))

export interface MenuDefinition {
  id: string
  label: string
  entries: readonly MenuEntry[]
}

/** The title bar menus. Items point at registered commands, so labels and shortcuts stay in sync. */
export const MENUS: readonly MenuDefinition[] = [
  {
    id: 'file',
    label: 'File',
    entries: [
      command(CommandIds.quickOpen, 'Go to File…'),
      separator,
      command(CommandIds.closeEditor),
      command(CommandIds.closeAllEditors),
      separator,
      command(CommandIds.openCv),
      command(CommandIds.openContact),
    ],
  },
  {
    id: 'view',
    label: 'View',
    entries: [
      command(CommandIds.showCommands, 'Command Palette…'),
      command(CommandIds.selectTheme, 'Color Theme…'),
      separator,
      command(CommandIds.showExplorer, 'Explorer'),
      command(CommandIds.showSearch, 'Search'),
      command(CommandIds.showSourceControl, 'Source Control'),
      command(CommandIds.showExtensions, 'Extensions'),
      separator,
      command(CommandIds.toggleSidebar),
      command(CommandIds.togglePanel),
      command(CommandIds.toggleMaximizedPanel),
      command(CommandIds.showProblems, 'Problems'),
      command(CommandIds.showOutput, 'Output'),
      separator,
      command(CommandIds.togglePreview),
    ],
  },
  {
    id: 'go',
    label: 'Go',
    entries: [
      command(CommandIds.goBack, 'Back'),
      command(CommandIds.goForward, 'Forward'),
      separator,
      command(CommandIds.quickOpen, 'Go to File…'),
      command(CommandIds.gotoLine, 'Go to Line…'),
      separator,
      command(CommandIds.nextEditor, 'Next Editor'),
      command(CommandIds.previousEditor, 'Previous Editor'),
    ],
  },
  {
    id: 'terminal',
    label: 'Terminal',
    entries: [
      command(CommandIds.focusTerminal, 'New Terminal'),
      command(CommandIds.toggleTerminal),
      command(CommandIds.clearTerminal),
      separator,
      command(CommandIds.runContact),
    ],
  },
  {
    id: 'help',
    label: 'Help',
    entries: [
      command(CommandIds.showWelcome),
      command(CommandIds.showCommands, 'Show All Commands'),
      separator,
      ...profileLinks,
      { type: 'link', label: 'View Source on GitHub', href: SITE.repositoryUrl },
      separator,
      {
        type: 'action',
        label: 'About This Portfolio',
        run: () => openPath('projects/portfolio.md'),
      },
    ],
  },
]

/** The Accounts button in the activity bar. */
export const ACCOUNT_MENU: readonly MenuEntry[] = [
  ...profileLinks,
  separator,
  command(CommandIds.openContact),
]

/** The Manage (gear) button in the activity bar. */
export const MANAGE_MENU: readonly MenuEntry[] = [
  command(CommandIds.showCommands, 'Command Palette…'),
  command(CommandIds.selectTheme, 'Color Theme…'),
  separator,
  command(CommandIds.focusTerminal, 'Open Terminal'),
]
