import { useEditor } from '@/state/editor'
import { useExplorer } from '@/state/explorer'
import { getFile, HOME_PATH, loadFile, resolveRoute } from '@/vfs'

const SITE_NAME = 'Aaron Roche'
const HOME_TITLE = 'Aaron Roche: Software Engineer & Researcher'

/**
 * Keeps the URL and the active tab in step. There is no router library: the
 * active tab *is* the route.
 *
 * - On load, the URL decides which file is open, so shared links work.
 * - Switching tabs pushes a history entry, so Back and Forward move between files.
 * - Old URLs (e.g. `/experience`) redirect to the matching file.
 */
export function installRouter(): () => void {
  openFromLocation()
  syncLocation('replace')

  let handlingPopState = false

  const unsubscribe = useEditor.subscribe((state, previous) => {
    if (state.activePath === previous.activePath) return
    syncLocation(handlingPopState ? 'none' : 'push')
  })

  const onPopState = () => {
    handlingPopState = true
    openFromLocation()
    handlingPopState = false
    syncLocation('replace')
  }
  window.addEventListener('popstate', onPopState)

  return () => {
    unsubscribe()
    window.removeEventListener('popstate', onPopState)
  }
}

function openFromLocation() {
  const file = resolveRoute(window.location.pathname) ?? getFile(HOME_PATH)
  if (!file) return
  // Start fetching straight away, in parallel with the first render.
  void loadFile(file.path).catch(() => {})
  useEditor.getState().openFile(file.path, { pinned: true })
  useExplorer.getState().reveal(file.path)
}

function syncLocation(mode: 'push' | 'replace' | 'none') {
  const { activePath } = useEditor.getState()
  const file = activePath ? getFile(activePath) : undefined

  document.title = !file || file.path === HOME_PATH ? HOME_TITLE : `${file.title} · ${SITE_NAME}`

  const url = file?.route ?? '/'
  if (mode === 'none' || url === window.location.pathname) return
  if (mode === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}
