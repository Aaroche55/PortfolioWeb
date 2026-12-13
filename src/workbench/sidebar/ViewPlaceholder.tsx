import { Icon } from '@/components/Icon'
import type { SidebarViewInfo } from './views'

const COMING_IN: Record<SidebarViewInfo['id'], string> = {
  explorer: 'The file tree arrives in Phase 2.',
  search: 'Full-text search arrives in Phase 3.',
  scm: 'Career history as a git log arrives in Phase 3.',
  extensions: 'Skills as extensions arrive in Phase 3.',
}

/** Temporary content for sidebar views that are not built yet. */
export function ViewPlaceholder({ view }: { view: SidebarViewInfo }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 pt-10 text-center text-fg-subtle">
      <Icon name={view.icon} size={32} />
      <p className="text-[12px] leading-5">{COMING_IN[view.id]}</p>
    </div>
  )
}
