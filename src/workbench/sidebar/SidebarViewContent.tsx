import { lazy, Suspense, type ComponentType } from 'react'
import type { SidebarViewId } from '@/state/layout'
import { Explorer } from './explorer/Explorer'
import { ViewHeader } from './ViewHeader'
import { VIEW_LOADERS } from './viewLoaders'
import { getSidebarView } from './views'

const VIEWS: Record<SidebarViewId, ComponentType> = {
  explorer: Explorer,
  search: lazy(VIEW_LOADERS.search),
  scm: lazy(VIEW_LOADERS.scm),
  extensions: lazy(VIEW_LOADERS.extensions),
}

/** A sidebar view. Shared by the desktop sidebar and the mobile drawer. */
export function SidebarViewContent({ view }: { view: SidebarViewId }) {
  const View = VIEWS[view]
  return (
    <Suspense fallback={<ViewHeader title={getSidebarView(view).title} />}>
      <View />
    </Suspense>
  )
}
