import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { openPath } from '@/workbench/editor/navigation'
import { colorForFile } from './colors'

/** Small pieces for building terminal output. */

/** A line of output. Text keeps its spacing, like a real terminal. */
export function Line({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cx('min-h-5 whitespace-pre-wrap', className)}>{children}</div>
}

export function Muted({ children }: { children: ReactNode }) {
  return <span className="text-fg-subtle">{children}</span>
}

export function Err({ children }: { children: ReactNode }) {
  return <Line className="text-error">{children}</Line>
}

/** An inline command, e.g. in hints like "try `help`". */
export function Cmd({ children }: { children: ReactNode }) {
  return <span className="text-accent-text">{children}</span>
}

/** Text that opens a file when clicked. Coloured by file type unless `className` says otherwise. */
export function FileLink({
  path,
  children,
  className,
}: {
  path: string
  children: ReactNode
  className?: string
}) {
  const name = path.split('/').pop() ?? path
  return (
    <button
      type="button"
      onClick={() => openPath(path)}
      className={cx('cursor-pointer text-left hover:underline', className ?? colorForFile(name))}
    >
      {children}
    </button>
  )
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-info underline decoration-info/40 underline-offset-2 hover:decoration-info"
    >
      {children}
    </a>
  )
}

/** Two aligned columns, e.g. for `help`. */
export function Columns({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <div className="grid grid-cols-[max-content_1fr] gap-x-6">
      {rows.map(([left, right], index) => (
        <div key={index} className="contents">
          <div>{left}</div>
          <div className="text-fg-muted">{right}</div>
        </div>
      ))}
    </div>
  )
}
