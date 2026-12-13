import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Kbd } from '@/components/Kbd'
import { cx } from '@/lib/cx'
import { useTheme } from '@/state/theme'
import { getQuickResult, type QuickItem } from './providers'
import { usePalette } from './state'

const LIST_ID = 'quick-input-list'
const optionId = (index: number) => `quick-input-option-${index}`

/**
 * The command palette, following the WAI-ARIA combobox pattern: focus stays
 * in the input and the arrow keys move the active option.
 */
export function QuickInput() {
  const picker = usePalette((state) => state.picker)
  const initialValue = usePalette((state) => state.initialValue)
  const hide = usePalette((state) => state.hide)
  const [value, setValue] = useState(initialValue)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const result = getQuickResult(picker, value)
  const { items } = result

  // The active option resets whenever the query changes, without an effect.
  const [selection, setSelection] = useState({ value, index: result.initialIndex ?? 0 })
  const activeIndex =
    selection.value === value
      ? Math.min(selection.index, Math.max(items.length - 1, 0))
      : (result.initialIndex ?? 0)
  const activeItem = items[activeIndex]
  const select = (index: number) => setSelection({ value, index })

  // Return focus to wherever it was before the palette opened.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    return () => previous?.focus?.()
  }, [])

  // Keep the active option visible, and preview it (e.g. a theme).
  useEffect(() => {
    listRef.current
      ?.querySelector(`#${optionId(activeIndex)}`)
      ?.scrollIntoView({ block: 'nearest' })
    activeItem?.preview?.()
  }, [activeIndex, activeItem])

  function close() {
    // Leaving the theme picker without choosing restores the saved theme.
    if (picker === 'theme') useTheme.getState().previewTheme(null)
    hide()
  }

  function accept(item: QuickItem | undefined) {
    if (!item) return
    if (item.fill !== undefined) {
      setValue(item.fill)
      inputRef.current?.focus()
      return
    }
    hide()
    item.run?.()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const count = items.length
    switch (event.key) {
      case 'ArrowDown':
        if (count) select((activeIndex + 1) % count)
        break
      case 'ArrowUp':
        if (count) select((activeIndex - 1 + count) % count)
        break
      case 'PageDown':
        select(Math.min(activeIndex + 10, count - 1))
        break
      case 'PageUp':
        select(Math.max(activeIndex - 10, 0))
        break
      case 'Enter':
        accept(activeItem)
        break
      case 'Escape':
        close()
        break
      case 'Tab':
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div className="fixed inset-0 z-50" onPointerDown={close}>
      <div
        role="dialog"
        aria-label={picker === 'theme' ? 'Select color theme' : 'Command palette'}
        onPointerDown={(event) => event.stopPropagation()}
        className="absolute top-[44px] left-1/2 flex w-[min(620px,calc(100vw-24px))] -translate-x-1/2 animate-[palette-in_120ms_ease-out] flex-col overflow-hidden rounded-lg border border-line-strong bg-widget shadow-widget max-md:inset-0 max-md:w-full max-md:translate-x-0 max-md:rounded-none max-md:border-0 max-md:pt-[env(safe-area-inset-top)]"
      >
        <div className="flex items-center gap-1 p-1.5">
          <input
            ref={inputRef}
            autoFocus
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls={LIST_ID}
            aria-activedescendant={activeItem ? optionId(activeIndex) : undefined}
            aria-autocomplete="list"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={result.placeholder}
            spellCheck={false}
            autoComplete="off"
            className="h-8 w-full min-w-0 rounded-md border border-focus bg-input px-2.5 text-[13px] text-fg outline-none placeholder:text-fg-subtle max-md:h-11"
          />
          <button
            type="button"
            onClick={close}
            className="h-11 shrink-0 px-3 text-[15px] text-accent-text md:hidden"
          >
            Cancel
          </button>
        </div>

        {result.message && (
          <p className="px-3.5 pb-2 text-[12.5px] text-fg-muted">{result.message}</p>
        )}

        {items.length > 0 && (
          <ul
            ref={listRef}
            id={LIST_ID}
            role="listbox"
            aria-label="Results"
            className="max-h-[min(440px,60vh)] overflow-y-auto pb-1.5 max-md:max-h-none max-md:flex-1"
          >
            {items.map((item, index) => (
              <Fragment key={item.id}>
                {item.group && (
                  <li
                    role="presentation"
                    className="flex items-center gap-2 px-3.5 pt-2 pb-1 text-[11px] font-medium tracking-[0.04em] text-fg-subtle uppercase"
                  >
                    {item.group}
                    <span className="h-px flex-1 bg-line" />
                  </li>
                )}
                <li
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === activeIndex}
                  onPointerMove={() => index !== activeIndex && select(index)}
                  onClick={() => accept(item)}
                  className={cx(
                    'mx-1.5 flex h-[26px] cursor-pointer items-center gap-2 rounded-md px-2 pointer-coarse:h-11',
                    index === activeIndex ? 'bg-accent/20 text-fg' : 'text-fg-muted',
                  )}
                >
                  {item.icon}
                  <Highlighted text={item.label} matches={item.labelMatches} className="text-fg" />
                  {item.description && (
                    <Highlighted
                      text={item.description}
                      matches={item.descriptionMatches}
                      className={cx(
                        'text-[12px]',
                        index === activeIndex ? 'text-fg-muted' : 'text-fg-subtle',
                      )}
                    />
                  )}
                  {item.keybinding && (
                    <span className="ml-auto shrink-0 pl-2">
                      <Kbd chord={item.keybinding} />
                    </span>
                  )}
                </li>
              </Fragment>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** Text with the fuzzy-matched characters picked out. */
function Highlighted({
  text,
  matches,
  className,
}: {
  text: string
  matches?: readonly number[]
  className?: string
}) {
  if (!matches?.length) return <span className={cx('truncate', className)}>{text}</span>
  const matched = new Set(matches)
  return (
    <span className={cx('truncate', className)}>
      {[...text].map((char, index) =>
        matched.has(index) ? (
          <strong key={index} className="font-semibold text-accent-text">
            {char}
          </strong>
        ) : (
          char
        ),
      )}
    </span>
  )
}
