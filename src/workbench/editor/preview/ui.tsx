import type { ReactNode } from 'react'
import { BrandIcon } from '@/components/BrandIcon'
import { Icon } from '@/components/Icon'
import type { IconName } from '@/components/icons'
import { cx } from '@/lib/cx'

/** Small building blocks shared by the preview views. */

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-2xs font-semibold tracking-[0.1em] text-accent-text uppercase">
      {children}
    </p>
  )
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-fg">
      {children}
    </h1>
  )
}

export function SectionHeading({ children, detail }: { children: ReactNode; detail?: string }) {
  return (
    <h2 className="mt-9 mb-3 flex items-baseline gap-2 text-[13px] font-semibold tracking-[0.08em] text-accent-text uppercase">
      {children}
      {detail && (
        <code className="font-mono text-2xs tracking-normal text-fg-subtle normal-case">
          {detail}
        </code>
      )}
    </h2>
  )
}

export function MetaItem({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon name={icon} size={14} className="text-fg-subtle" />
      {children}
    </span>
  )
}

export function TagList({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-md border border-line bg-hover px-2 py-0.5 font-mono text-[11.5px] text-fg-muted"
        >
          {tag}
        </li>
      ))}
    </ul>
  )
}

const BADGE_TONES = {
  success: 'bg-success/12 text-success',
  info: 'bg-info/12 text-info',
  accent: 'bg-accent/15 text-accent-text',
  neutral: 'bg-hover text-fg-muted',
} as const

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof BADGE_TONES
  children: ReactNode
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium',
        BADGE_TONES[tone],
      )}
    >
      {children}
    </span>
  )
}

export function LinkButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-md border border-line bg-input px-3 py-1.5 text-[12.5px] text-fg transition-colors duration-100 hover:border-line-strong hover:bg-hover"
    >
      <BrandIcon label={label} size={14} />
      {label}
      <Icon name="link-external" size={12} className="text-fg-subtle" />
    </a>
  )
}
