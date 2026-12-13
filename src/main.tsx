import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@/styles/index.css'
import { App } from '@/app/App'
import { installKeybindings } from '@/app/keybindings'
import { installRouter } from '@/app/router'
import { preloadPalette } from '@/features/palette/load'
import { prefetchAllWhenIdle } from '@/vfs'
import { registerWorkbenchCommands } from '@/workbench/commands'
import { registerEditorCommands } from '@/workbench/editor/commands'
import { installAutoReveal } from '@/workbench/editor/navigation'
import { preloadSidebarViewsWhenIdle } from '@/workbench/sidebar/viewLoaders'

// Commands exist before the first render, so the UI can read their keybindings.
registerWorkbenchCommands()
registerEditorCommands()
installKeybindings()

// Open the file named by the URL before the first render, so there is no flash of an empty editor.
installRouter()
installAutoReveal()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

prefetchAllWhenIdle()
preloadSidebarViewsWhenIdle()
if ('requestIdleCallback' in window) window.requestIdleCallback(preloadPalette, { timeout: 5000 })
