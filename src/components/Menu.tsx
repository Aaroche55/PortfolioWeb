import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { executeCommand, getCommand } from '@/app/commands'
import { cx } from '@/lib/cx'
import { formatChord, type KeyChord } from '@/lib/keys'

export type MenuEntry =
  /** Runs a registered command. Its title and keybinding come from the registry. */
  | { type: 'command'; command: string; label?: string }
  | { type: 'action'; label: string; run: () => void; keybinding?: KeyChord }
  | { type: 'link'; label: string; href: string }
  | { type: 'separator' }
  /** A small label above a group of items. */
  | { type: 'heading'; label: string }

interface ResolvedItem {
  label: string
  heading?: boolean
  keybinding?: KeyChord
  href?: string
  run?: () => void
}

/** Commands that aren't registered (e.g. "Open CV" with no CV) are left out. */
function resolve(entries: readonly MenuEntry[]): (ResolvedItem | 'separator')[] {
  const items = entries.flatMap((entry): (ResolvedItem | 'separator')[] => {
    if (entry.type === 'separator') return ['separator']
    if (entry.type === 'heading') return [{ label: entry.label, heading: true }]
    if (entry.type === 'link') return [{ label: entry.label, href: entry.href }]
    if (entry.type === 'action') return [entry]
    const command = getCommand(entry.command)
    if (!command) return []
    return [
      {
        label: entry.label ?? command.title,
        keybinding: command.keybinding,
        run: () => executeCommand(command.id),
      },
    ]
  })
  // Drop separators at the ends or next to each other, which removals can leave behind.
  return items.filter(
    (item, index) =>
      item !== 'separator' ||
      (index > 0 && index < items.length - 1 && items[index - 1] !== 'separator'),
  )
}

interface MenuPopupProps {
  entries: readonly MenuEntry[]
  label: string
  /** The element the menu opens from. */
  anchor: DOMRect
  /** `below` for menu bars; `right` opens beside the anchor, aligned to its bottom. */
  placement: 'below' | 'right'
  /** Move focus to the first item, e.g. when opened from the keyboard. */
  autoFocus?: boolean
  onClose: (options?: { restoreFocus: boolean }) => void
  /** ← / → in a menu bar, to move to the neighbouring menu. */
  onNavigate?: (direction: -1 | 1) => void
}

/**
 * A dropdown menu following the WAI-ARIA menu pattern. Arrow keys move
 * between items, Escape closes, and clicking outside dismisses it.
 */
export function MenuPopup({
  entries,
  label,
  anchor,
  placement,
  autoFocus,
  onClose,
  onNavigate,
}: MenuPopupProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const items = resolve(entries)
  const [left, setLeft] = useState(placement === 'below' ? anchor.left : anchor.right + 4)

  // Keep the menu on screen once its width is known.
  useLayoutEffect(() => {
    const width = menuRef.current?.offsetWidth ?? 0
    setLeft((value) => Math.max(8, Math.min(value, window.innerWidth - width - 8)))
  }, [])

  useEffect(() => {
    if (autoFocus) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [autoFocus])

  // Dismiss on a click outside, or when the window loses focus.
  const dismiss = useEffectEvent(() => onClose())
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element
      // Menu bar triggers handle their own clicks.
      if (menuRef.current?.contains(target) || target.closest('[data-menu-trigger]')) return
      dismiss()
    }
    const onBlur = () => dismiss()
    document.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const menuItems = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
    ]
    const index = menuItems.indexOf(document.activeElement as HTMLElement)
    const focusAt = (next: number) =>
      menuItems[(next + menuItems.length) % menuItems.length]?.focus()

    switch (event.key) {
      case 'ArrowDown':
        focusAt(index + 1)
        break
      case 'ArrowUp':
        focusAt(index === -1 ? -1 : index - 1)
        break
      case 'Home':
        focusAt(0)
        break
      case 'End':
        focusAt(-1)
        break
      case 'ArrowLeft':
      case 'ArrowRight':
        if (!onNavigate) return
        onNavigate(event.key === 'ArrowLeft' ? -1 : 1)
        break
      case 'Escape':
        onClose({ restoreFocus: true })
        break
      case 'Tab':
        onClose()
        return
      default:
        return
    }
    event.preventDefault()
  }

  const position =
    placement === 'below'
      ? { top: anchor.bottom + 2, left }
      : { bottom: window.innerHeight - anchor.bottom, left }

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={label}
      onKeyDown={handleKeyDown}
      style={position}
      className="fixed z-50 max-h-[calc(100dvh-16px)] min-w-[230px] animate-[menu-in_100ms_ease-out] overflow-y-auto rounded-lg border border-line-strong bg-widget p-1 text-[13px] shadow-widget select-none"
    >
      {items.map((item, index) =>
        item === 'separator' ? (
          <div key={`separator-${index}`} role="separator" className="mx-2 my-1 h-px bg-line" />
        ) : item.heading ? (
          <div
            key={`heading-${item.label}`}
            role="presentation"
            className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-fg-subtle uppercase"
          >
            {item.label}
          </div>
        ) : (
          <MenuItem key={item.label} item={item} onClose={onClose} />
        ),
      )}
    </div>
  )
}

function MenuItem({ item, onClose }: { item: ResolvedItem; onClose: MenuPopupProps['onClose'] }) {
  const className = cx(
    'flex h-7 w-full items-center gap-6 rounded-md px-2.5 text-left text-fg outline-none pointer-coarse:h-10',
    'hover:bg-accent/20 focus-visible:bg-accent/20',
  )
  const content = (
    <>
      <span className="truncate">{item.label}</span>
      {item.keybinding && (
        <span className="ml-auto shrink-0 text-[12px] text-fg-subtle">
          {formatChord(item.keybinding)}
        </span>
      )}
    </>
  )

  if (item.href) {
    return (
      <a
        role="menuitem"
        tabIndex={-1}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onClose()}
        className={className}
      >
        {content}
      </a>
    )
  }
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={() => {
        onClose()
        item.run?.()
      }}
      className={className}
    >
      {content}
    </button>
  )
}
