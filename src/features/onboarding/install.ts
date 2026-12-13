import { usePalette } from '@/features/palette/state'
import { useSearch } from '@/features/search/state'
import { useTerminal } from '@/features/terminal/state'
import { useEditor } from '@/state/editor'
import { useTheme } from '@/state/theme'
import { getFile, HOME_PATH } from '@/vfs'
import { useOnboarding } from './state'

/**
 * Ticks off walkthrough steps as the visitor does them, by watching the
 * other stores. Nothing else needs to know the walkthrough exists.
 */
export function installOnboarding(): () => void {
  const complete = useOnboarding.getState().complete

  const subscriptions = [
    useEditor.subscribe((state, previous) => {
      const path = state.activePath
      if (path && path !== previous.activePath && path !== HOME_PATH && getFile(path)) {
        complete('open-file')
      }
    }),
    usePalette.subscribe((state, previous) => {
      if (!state.open || previous.open || state.picker !== 'quick') return
      complete(state.initialValue.startsWith('>') ? 'commands' : 'quick-open')
    }),
    useSearch.subscribe((state, previous) => {
      if (state.query && !previous.query) complete('search')
    }),
    useTerminal.subscribe((state, previous) => {
      if (state.history.length > previous.history.length) complete('terminal')
    }),
    useTheme.subscribe((state, previous) => {
      if (state.themeId !== previous.themeId) complete('theme')
    }),
  ]

  return () => subscriptions.forEach((unsubscribe) => unsubscribe())
}
