import { icons, type IconData, type IconName } from './icons'

interface IconProps {
  /** A registry name, or icon data imported directly (see icons.ts). */
  name: IconName | IconData
  size?: number
  className?: string
  /** Accessible name. Leave out for decorative icons, which are hidden from screen readers. */
  label?: string
}

export function Icon({ name, size = 16, className, label }: IconProps) {
  const { viewBox, body } = typeof name === 'string' ? icons[name] : name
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
