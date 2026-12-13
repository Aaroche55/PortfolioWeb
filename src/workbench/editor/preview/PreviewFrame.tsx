import type { ReactNode } from 'react'
import { useScrollMemory } from '@/hooks/useScrollMemory'

/** The scrolling, centred reading column that every preview sits in. */
export function PreviewFrame({ scrollKey, children }: { scrollKey: string; children: ReactNode }) {
  const ref = useScrollMemory<HTMLDivElement>(scrollKey)
  return (
    <div ref={ref} className="min-h-0 flex-1 overflow-y-auto">
      <article className="mx-auto w-full max-w-[780px] px-8 pt-12 pb-24 sm:px-12">
        {children}
      </article>
    </div>
  )
}
