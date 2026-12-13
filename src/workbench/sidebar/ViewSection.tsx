import { useState, type ReactNode } from 'react'
import { Icon } from '@/components/Icon'
import { cx } from '@/lib/cx'

interface ViewSectionProps {
  title: string
  /** Shown as a small badge, e.g. the number of items. */
  count?: number
  /** Controlled open state. Leave out to let the section manage it. */
  open?: boolean
  onToggle?: () => void
  /** Buttons shown on the right while the section is hovered or focused. */
  actions?: ReactNode
  /** Makes the section fill the remaining height, e.g. for a scrolling tree. */
  grow?: boolean
  children: ReactNode
}

/** A collapsible section in a sidebar view, like "PORTFOLIO" or "CHANGES". */
export function ViewSection({
  title,
  count,
  open,
  onToggle,
  actions,
  grow,
  children,
}: ViewSectionProps) {
  const [localOpen, setLocalOpen] = useState(true)
  const isOpen = open ?? localOpen
  const toggle = onToggle ?? (() => setLocalOpen((value) => !value))

  return (
    <section className={cx('group/section flex flex-col', grow && isOpen && 'min-h-0 flex-1')}>
      <div className="flex h-[22px] shrink-0 items-center pr-2 pl-1 select-none">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          className="flex h-full min-w-0 flex-1 items-center gap-0.5 text-2xs font-semibold tracking-[0.06em] text-fg uppercase"
        >
          <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} className="shrink-0" />
          <span className="truncate">{title}</span>
        </button>
        {actions && (
          <div className="flex items-center opacity-0 group-focus-within/section:opacity-100 group-hover/section:opacity-100">
            {actions}
          </div>
        )}
        {count !== undefined && (
          <span className="ml-1 rounded-full bg-hover px-1.5 text-[10.5px] leading-4 font-medium text-fg-muted">
            {count}
          </span>
        )}
      </div>
      {isOpen && children}
    </section>
  )
}
