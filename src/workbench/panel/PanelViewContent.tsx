import { lazy, Suspense, type ComponentType } from 'react'
import { loadTerminal } from '@/features/terminal/load'
import type { PanelTabId } from '@/state/layout'

// Each view's code loads the first time it's shown, separately from the main bundle.
const VIEWS: Record<PanelTabId, ComponentType> = {
  problems: lazy(() =>
    import('@/features/problems/ProblemsView').then((m) => ({ default: m.ProblemsView })),
  ),
  output: lazy(() =>
    import('@/features/output/OutputView').then((m) => ({ default: m.OutputView })),
  ),
  terminal: lazy(loadTerminal),
}

/** The content of a panel tab. Shared by the docked panel and the mobile bottom sheet. */
export function PanelViewContent({ tab }: { tab: PanelTabId }) {
  const View = VIEWS[tab]
  return (
    <Suspense fallback={null}>
      <View />
    </Suspense>
  )
}
