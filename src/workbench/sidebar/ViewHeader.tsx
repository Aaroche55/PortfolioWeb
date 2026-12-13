import type { ReactNode } from 'react'

/** The title row at the top of a sidebar view, with the view's own actions on the right. */
export function ViewHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex h-[35px] shrink-0 items-center justify-between pr-2 pl-5 select-none">
      <h2 className="truncate text-2xs font-medium tracking-[0.08em] text-fg-muted uppercase">
        {title}
      </h2>
      {children && <div className="flex items-center gap-0.5">{children}</div>}
    </div>
  )
}
