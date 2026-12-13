import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import { Icon } from './Icon'
import type { IconData, IconName } from './icons'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName | IconData
  /** Used as the accessible name and the tooltip. */
  label: string
  iconSize?: number
}

/** A small square toolbar button with an icon. */
export function IconButton({ icon, label, iconSize = 16, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex size-[26px] shrink-0 items-center justify-center rounded-md text-fg-muted',
        'transition-colors duration-100 hover:bg-hover hover:text-fg',
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={iconSize} />
    </button>
  )
}
