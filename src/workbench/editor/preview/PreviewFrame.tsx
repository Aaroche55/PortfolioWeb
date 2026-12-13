import type { ReactNode } from 'react'
import { useSearchHighlights } from '@/features/search/highlights'
import { useScrollMemory } from '@/hooks/useScrollMemory'

/** The scrolling, centred reading column that every preview sits in. */
export function PreviewFrame({ path, children }: { path: string; children: ReactNode }) {
  const ref = useScrollMemory<HTMLDivElement>(`${path}:preview`)
  useSearchHighlights(ref, { path, kind: 'preview' })
  return (
    <div
      ref={ref}
      tabIndex={0}
      role="region"
      aria-label={`${path} preview`}
      className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-focus"
    >
      <article className="mx-auto w-full max-w-[780px] px-5 pt-8 pb-24 sm:px-12 sm:pt-12">
        {children}
      </article>
    </div>
  )
}
