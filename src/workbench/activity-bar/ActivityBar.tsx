import { executeCommand, getCommand } from '@/app/commands'
import { Icon } from '@/components/Icon'
import type { IconName } from '@/components/icons'
import { cx } from '@/lib/cx'
import { formatChord } from '@/lib/keys'
import { useLayout } from '@/state/layout'
import { CommandIds } from '../commandIds'
import { preloadSidebarView } from '../sidebar/viewLoaders'
import { SIDEBAR_VIEWS } from '../sidebar/views'

export function ActivityBar() {
  const sidebarVisible = useLayout((state) => state.sidebarVisible)
  const sidebarView = useLayout((state) => state.sidebarView)
  const toggleView = useLayout((state) => state.toggleView)

  return (
    <nav
      aria-label="Views"
      className="flex w-12 shrink-0 flex-col justify-between border-r border-line bg-activitybar select-none"
    >
      <div className="flex flex-col">
        {SIDEBAR_VIEWS.map((view) => {
          const keybinding = getCommand(view.command)?.keybinding
          return (
            <ActivityItem
              key={view.id}
              icon={view.icon}
              label={keybinding ? `${view.title} (${formatChord(keybinding)})` : view.title}
              active={sidebarVisible && sidebarView === view.id}
              badge={view.badge}
              onClick={() => toggleView(view.id)}
              onPointerEnter={() => preloadSidebarView(view.id)}
            />
          )
        })}
      </div>

      <div className="flex flex-col">
        <ActivityItem icon="account" label="Accounts" />
        <ActivityItem
          icon="settings-gear"
          label="Manage"
          onClick={() => executeCommand(CommandIds.nextTheme)}
        />
      </div>
    </nav>
  )
}

interface ActivityItemProps {
  icon: IconName
  label: string
  active?: boolean
  badge?: number
  onClick?: () => void
  onPointerEnter?: () => void
}

function ActivityItem({ icon, label, active, badge, onClick, onPointerEnter }: ActivityItemProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      onPointerEnter={onPointerEnter}
      className={cx(
        'relative flex h-12 w-12 items-center justify-center transition-colors duration-100',
        'before:absolute before:inset-y-2.5 before:left-0 before:w-0.5 before:rounded-r before:bg-accent before:transition-opacity',
        active
          ? 'text-fg before:opacity-100'
          : 'text-fg-subtle before:opacity-0 hover:text-fg-muted',
      )}
    >
      <Icon name={icon} size={24} />
      {!!badge && (
        <span className="absolute right-2 bottom-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9.5px] leading-none font-semibold text-on-accent">
          {badge}
        </span>
      )}
    </button>
  )
}
