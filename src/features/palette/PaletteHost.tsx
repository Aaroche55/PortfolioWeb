import { lazy, Suspense } from 'react'
import { loadQuickInput } from './load'
import { usePalette } from './state'

const QuickInput = lazy(loadQuickInput)

/** Mounts the palette while it is open. */
export function PaletteHost() {
  const open = usePalette((state) => state.open)
  const session = usePalette((state) => state.session)
  if (!open) return null
  return (
    <Suspense fallback={null}>
      <QuickInput key={session} />
    </Suspense>
  )
}
