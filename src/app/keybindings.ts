import { eventChordKey } from '@/lib/keys'
import { getCommandForChord } from './commands'

/**
 * Installs the one global keydown listener that dispatches keybindings to
 * commands. Returns a function that removes it.
 */
export function installKeybindings(target: Window = window): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing || event.repeat) return
    // Every global binding uses a modifier, so plain typing is never intercepted.
    if (!event.ctrlKey && !event.metaKey && !event.altKey) return

    const command = getCommandForChord(eventChordKey(event))
    if (!command) return

    event.preventDefault()
    event.stopPropagation()
    command.run()
  }

  target.addEventListener('keydown', onKeyDown, { capture: true })
  return () => target.removeEventListener('keydown', onKeyDown, { capture: true })
}
