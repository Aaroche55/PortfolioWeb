import type { IconName } from '@/components/icons'
import type { SidebarViewId } from '@/state/layout'
import { SCM_CHANGE_COUNT } from '@/vfs'
import { CommandIds, type CommandId } from '../commandIds'

export interface SidebarViewInfo {
  id: SidebarViewId
  title: string
  icon: IconName
  /** The command that shows this view. Its keybinding appears in the tooltip. */
  command: CommandId
  /** A count shown on the activity bar icon. */
  badge?: number
}

/** The sidebar views, in activity bar order. */
export const SIDEBAR_VIEWS: readonly SidebarViewInfo[] = [
  { id: 'explorer', title: 'Explorer', icon: 'files', command: CommandIds.showExplorer },
  { id: 'search', title: 'Search', icon: 'search', command: CommandIds.showSearch },
  {
    id: 'scm',
    title: 'Source Control',
    icon: 'source-control',
    command: CommandIds.showSourceControl,
    badge: SCM_CHANGE_COUNT,
  },
  {
    id: 'extensions',
    title: 'Extensions',
    icon: 'extensions',
    command: CommandIds.showExtensions,
  },
]

export function getSidebarView(id: SidebarViewId): SidebarViewInfo {
  return SIDEBAR_VIEWS.find((view) => view.id === id) ?? SIDEBAR_VIEWS[0]!
}
