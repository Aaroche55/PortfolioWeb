import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@/styles/index.css'
import { App } from '@/app/App'
import { installKeybindings } from '@/app/keybindings'
import { registerWorkbenchCommands } from '@/workbench/commands'

// Commands exist before the first render, so the UI can read their keybindings.
registerWorkbenchCommands()
installKeybindings()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
