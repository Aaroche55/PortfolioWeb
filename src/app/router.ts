import { useOnboarding } from '@/features/onboarding/state'
import { useEditor } from '@/state/editor'
import { describeInput, resolveVirtualRoute, WELCOME_PATH } from '@/state/editorInputs'
import { useExplorer } from '@/state/explorer'
import { HOME_PATH, loadFile, resolveRoute } from '@/vfs'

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
  // Arriving at `/` (rather than a shared link) shows the Welcome tab, unless turned off.
  if (window.location.pathname === '/' && useOnboarding.getState().showOnStartup) {
    useEditor.getState().openFile(WELCOME_PATH, { pinned: true })
  }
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
  const virtual = resolveVirtualRoute(window.location.pathname)
  if (virtual) {
    useEditor.getState().openFile(virtual, { pinned: true })
    return
  }
  const path = resolveRoute(window.location.pathname)?.path ?? HOME_PATH
  // Start fetching straight away, in parallel with the first render.
  void loadFile(path).catch(() => {})
  useEditor.getState().openFile(path, { pinned: true })
  useExplorer.getState().reveal(path)
}

function syncLocation(mode: 'push' | 'replace' | 'none') {
  const { activePath } = useEditor.getState()
  const input = activePath ? describeInput(activePath) : undefined

  document.title = !input || input.path === HOME_PATH ? HOME_TITLE : `${input.title} · ${SITE_NAME}`

  const url = input?.route ?? '/'
  if (mode === 'none' || url === window.location.pathname) return
  if (mode === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}
