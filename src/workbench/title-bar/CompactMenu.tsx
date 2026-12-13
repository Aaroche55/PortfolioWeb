import { useState, type MouseEvent } from 'react'
import { IconButton } from '@/components/IconButton'
import { MenuPopup, type MenuEntry } from '@/components/Menu'
import { cx } from '@/lib/cx'
import { MENUS } from './menus'

/** Every menu in one list, with a heading for each. */
const ENTRIES: readonly MenuEntry[] = MENUS.flatMap((menu, index) => [
  ...(index > 0 ? [{ type: 'separator' } as const] : []),
  { type: 'heading', label: menu.label } as const,
  ...menu.entries,
])

/** On smaller screens, the menu bar collapses into one button. */
export function CompactMenu({ className }: { className?: string }) {
  const [anchor, setAnchor] = useState<{ rect: DOMRect; keyboard: boolean } | null>(null)

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (anchor) setAnchor(null)
    else
      setAnchor({ rect: event.currentTarget.getBoundingClientRect(), keyboard: event.detail === 0 })
  }

  return (
    <>
      <IconButton
        icon="menu"
        label="Application Menu"
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        data-menu-trigger
        onClick={toggle}
        className={cx(anchor && 'bg-hover text-fg', className)}
      />
      {anchor && (
        <MenuPopup
          entries={ENTRIES}
          label="Application Menu"
          anchor={anchor.rect}
          placement="below"
          autoFocus={anchor.keyboard}
          onClose={() => setAnchor(null)}
        />
      )}
    </>
  )
}
