import { icons, type IconName } from './icons'

interface IconProps {
  name: IconName
  size?: number
  className?: string
  /** Accessible name. Leave out for decorative icons, which are hidden from screen readers. */
  label?: string
}

export function Icon({ name, size = 16, className, label }: IconProps) {
  const { viewBox, body } = icons[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="currentColor"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      // Trusted, build-time markup from the codicons package.
      dangerouslySetInnerHTML={{ __html: body }}
    />
  )
}
