import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@/styles/index.css'
import { App } from '@/app/App'
import { installKeybindings } from '@/app/keybindings'
import { installRouter } from '@/app/router'
import { installViewport, useLayout } from '@/state/layout'
import { installOnboarding } from '@/features/onboarding/install'
import { useOutput } from '@/features/output/state'
import { preloadPalette } from '@/features/palette/load'
import { allFiles, prefetchAllWhenIdle } from '@/vfs'
import { registerWorkbenchCommands } from '@/workbench/commands'
import { registerEditorCommands } from '@/workbench/editor/commands'
import { installAutoReveal } from '@/workbench/editor/navigation'
import { preloadPreviewsWhenIdle } from '@/workbench/editor/preview/previewLoaders'
import { preloadSidebarViewsWhenIdle } from '@/workbench/sidebar/viewLoaders'

// Know the screen size before anything renders.
installViewport()
if (useLayout.getState().viewport === 'mobile') {
  void import('@/workbench/mobile/load').then((module) => module.loadMobileWorkbench())
}

// Commands exist before the first render, so the UI can read their keybindings.
registerWorkbenchCommands()
registerEditorCommands()
installKeybindings()

// Open the file named by the URL before the first render, so there is no flash of an empty editor.
installRouter()
installAutoReveal()
installOnboarding()
useOutput.getState().append('portfolio', `Workspace ready: ${allFiles.length} files loaded.`)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

prefetchAllWhenIdle()
preloadSidebarViewsWhenIdle()
preloadPreviewsWhenIdle()
if ('requestIdleCallback' in window) window.requestIdleCallback(preloadPalette, { timeout: 5000 })
