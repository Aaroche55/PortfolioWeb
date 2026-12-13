import { useRef, useState, type KeyboardEvent } from 'react'
import { MenuPopup } from '@/components/Menu'
import { cx } from '@/lib/cx'
import { MENUS } from './menus'

interface OpenMenu {
  index: number
  anchor: DOMRect
  /** Opened from the keyboard, so focus moves into the menu. */
  keyboard: boolean
}

/**
 * The File, View, Go, Terminal and Help menus. Once one is open, hovering
 * another switches to it, and ← / → move between them, like a desktop menu bar.
 */
export function MenuBar() {
  const [open, setOpen] = useState<OpenMenu | null>(null)
  const triggers = useRef<(HTMLButtonElement | null)[]>([])

  function openAt(index: number, keyboard: boolean) {
    const trigger = triggers.current[(index + MENUS.length) % MENUS.length]
    if (!trigger) return
    setOpen({
      index: (index + MENUS.length) % MENUS.length,
      anchor: trigger.getBoundingClientRect(),
      keyboard,
    })
  }

  function close(restoreFocus = false) {
    if (restoreFocus && open) triggers.current[open.index]?.focus()
    setOpen(null)
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openAt(index, true)
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      triggers.current[
        (index + (event.key === 'ArrowRight' ? 1 : -1) + MENUS.length) % MENUS.length
      ]?.focus()
    }
  }

  const current = open ? MENUS[open.index] : undefined

  return (
    <nav aria-label="Menu" role="menubar" className="flex items-center">
      {MENUS.map((menu, index) => (
        <button
          key={menu.id}
          ref={(element) => {
            triggers.current[index] = element
          }}
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={open?.index === index}
          data-menu-trigger
          onClick={(event) => (open?.index === index ? close() : openAt(index, event.detail === 0))}
          onPointerEnter={() => {
            if (open && open.index !== index) openAt(index, false)
          }}
          onKeyDown={(event) => handleTriggerKeyDown(event, index)}
          className={cx(
            'h-6 rounded-md px-2 transition-colors duration-100',
            open?.index === index
              ? 'bg-hover text-fg'
              : 'text-fg-muted hover:bg-hover hover:text-fg',
          )}
        >
          {menu.label}
        </button>
      ))}

      {open && current && (
        <MenuPopup
          key={current.id}
          entries={current.entries}
          label={current.label}
          anchor={open.anchor}
          placement="below"
          autoFocus={open.keyboard}
          onClose={(options) => close(options?.restoreFocus)}
          onNavigate={(direction) => openAt(open.index + direction, true)}
        />
      )}
    </nav>
  )
}
