import { useState, type MouseEvent } from 'react'
import { getCommand } from '@/app/commands'
import { Icon } from '@/components/Icon'
import { MenuPopup } from '@/components/Menu'
import type { IconName } from '@/components/icons'
import { cx } from '@/lib/cx'
import { formatChord } from '@/lib/keys'
import { selectSidebarOpen, useLayout } from '@/state/layout'
import { preloadSidebarView } from '../sidebar/viewLoaders'
import { SIDEBAR_VIEWS } from '../sidebar/views'
import { ACCOUNT_MENU, MANAGE_MENU } from '../title-bar/menus'

export function ActivityBar() {
  const sidebarVisible = useLayout(selectSidebarOpen)
  const sidebarView = useLayout((state) => state.sidebarView)
  const toggleView = useLayout((state) => state.toggleView)
  const [menu, setMenu] = useState<{
    id: 'account' | 'manage'
    anchor: DOMRect
    keyboard: boolean
  } | null>(null)

  function toggleMenu(id: 'account' | 'manage', event: MouseEvent<HTMLButtonElement>) {
    if (menu?.id === id) setMenu(null)
    else {
      setMenu({
        id,
        anchor: event.currentTarget.getBoundingClientRect(),
        keyboard: event.detail === 0,
      })
    }
  }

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
        <ActivityItem
          icon="account"
          label="Accounts"
          active={menu?.id === 'account'}
          onClick={(event) => toggleMenu('account', event)}
        />
        <ActivityItem
          icon="settings-gear"
          label="Manage"
          active={menu?.id === 'manage'}
          onClick={(event) => toggleMenu('manage', event)}
        />
      </div>

      {menu && (
        <MenuPopup
          key={menu.id}
          entries={menu.id === 'account' ? ACCOUNT_MENU : MANAGE_MENU}
          label={menu.id === 'account' ? 'Accounts' : 'Manage'}
          anchor={menu.anchor}
          placement="right"
          autoFocus={menu.keyboard}
          onClose={() => setMenu(null)}
        />
      )}
    </nav>
  )
}

interface ActivityItemProps {
  icon: IconName
  label: string
  active?: boolean
  badge?: number
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: () => void
}

function ActivityItem({ icon, label, active, badge, onClick, onPointerEnter }: ActivityItemProps) {
  return (
    <button
      type="button"
      aria-label={badge ? `${label}, ${badge} pending` : label}
      title={label}
      aria-pressed={active}
      data-menu-trigger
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
        <span
          aria-hidden
          className="absolute right-2 bottom-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9.5px] leading-none font-semibold text-on-accent"
        >
          {badge}
        </span>
      )}
    </button>
  )
}
