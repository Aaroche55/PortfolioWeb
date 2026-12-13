import { useEffect, useRef } from 'react'
import { BrandIcon } from '@/components/BrandIcon'
import { Icon } from '@/components/Icon'
import { IconButton } from '@/components/IconButton'
import { cx } from '@/lib/cx'
import { useLayout, type SidebarViewId } from '@/state/layout'
import { PROFILE } from '@/vfs'
import { SidebarViewContent } from '../sidebar/SidebarViewContent'
import { SIDEBAR_VIEWS } from '../sidebar/views'
import { useSwipe } from './useSwipe'

const SHORT_TITLES: Record<SidebarViewId, string> = {
  explorer: 'Files',
  search: 'Search',
  scm: 'History',
  extensions: 'Skills',
}

/**
 * The sidebar, as a drawer that slides in from the left. It holds all four
 * sidebar views; picking a file closes it (see installAutoReveal).
 */
export function Drawer() {
  const open = useLayout((state) => state.drawerOpen)
  const view = useLayout((state) => state.sidebarView)
  const openView = useLayout((state) => state.openView)
  const toggleSidebar = useLayout((state) => state.toggleSidebar)
  const panelRef = useRef<HTMLElement>(null)
  const close = () => toggleSidebar(false)

  // Swiping left closes it.
  useSwipe(panelRef, { onSwipe: (direction) => direction === -1 && close(), enabled: open })

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') useLayout.getState().toggleSidebar(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <>
      <div
        aria-hidden
        onClick={close}
        className={cx(
          'fixed inset-0 z-40 bg-[rgb(0_0_0/0.45)] transition-opacity duration-200',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        ref={panelRef}
        aria-label="Explorer"
        aria-modal={open}
        role="dialog"
        tabIndex={-1}
        inert={!open}
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[min(86vw,360px)] flex-col border-r border-line bg-sidebar shadow-widget outline-none',
          'pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex shrink-0 items-center gap-1 border-b border-line p-1.5">
          <div role="tablist" aria-label="Views" className="flex flex-1 gap-1">
            {SIDEBAR_VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === view}
                onClick={() => openView(item.id)}
                className={cx(
                  'flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 text-[11px] transition-colors duration-100',
                  item.id === view ? 'bg-active text-fg' : 'text-fg-subtle',
                )}
              >
                <Icon name={item.icon} size={20} />
                {SHORT_TITLES[item.id]}
              </button>
            ))}
          </div>
          <IconButton
            icon="close"
            label="Close"
            iconSize={18}
            onClick={close}
            className="size-11"
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <SidebarViewContent view={view} />
        </div>

        {PROFILE.links.length > 0 && (
          <footer className="flex shrink-0 items-center gap-2 border-t border-line px-3 py-2">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center gap-2 rounded-md px-3 text-[13px] text-fg-muted hover:bg-hover hover:text-fg"
              >
                <BrandIcon label={link.label} />
                {link.label}
              </a>
            ))}
          </footer>
        )}
      </aside>
    </>
  )
}
