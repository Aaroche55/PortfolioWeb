import { useEditor } from '@/state/editor'
import { useExplorer } from '@/state/explorer'
import { useLayout } from '@/state/layout'

/** Opens a file in a pinned tab, e.g. from a link. */
export function openPath(path: string): void {
  useEditor.getState().openFile(path, { pinned: true })
}

/** Shows a folder in the Explorer, expanding it. */
export function revealFolder(path: string | null): void {
  useLayout.getState().openView('explorer')
  const explorer = useExplorer.getState()
  if (path) {
    explorer.reveal(`${path}/`)
    explorer.setFolderOpen(path, true)
  } else if (!explorer.rootOpen) {
    explorer.toggleRoot()
  }
}

/**
 * Keeps the Explorer showing the active file, like VS Code's
 * "explorer.autoReveal". Returns an unsubscribe function.
 */
export function installAutoReveal(): () => void {
  return useEditor.subscribe((state, previous) => {
    const layout = useLayout.getState()
    if (state.activePath !== previous.activePath && layout.viewport !== 'desktop') {
      layout.toggleSidebar(false)
    }
    if (
      state.activePath &&
      state.activePath !== previous.activePath &&
      !state.activePath.startsWith('@')
    ) {
      useExplorer.getState().reveal(state.activePath)
    }
  })
}
