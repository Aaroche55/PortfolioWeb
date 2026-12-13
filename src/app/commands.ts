import { chordKey, parseChord, type KeyChord } from '@/lib/keys'

/**
 * Everything a visitor can *do* is a command. Keybindings, menus, the command
 * palette and the terminal all call commands from this one registry, so each
 * action is defined once.
 */
export interface Command {
  /** Stable id, e.g. `view.toggleSidebar`. */
  id: string
  /** Human title, e.g. "Toggle Primary Side Bar". */
  title: string
  /** Groups commands in the palette, e.g. "View". */
  category?: string
  keybinding?: KeyChord
  run: () => void
}

const commands = new Map<string, Command>()
const commandsByChord = new Map<string, Command>()

/** Registers commands and returns a function that unregisters them. */
export function registerCommands(list: readonly Command[]): () => void {
  for (const command of list) {
    if (import.meta.env.DEV && commands.has(command.id)) {
      console.warn(`Command "${command.id}" is registered twice.`)
    }
    commands.set(command.id, command)
    if (command.keybinding) {
      commandsByChord.set(chordKey(parseChord(command.keybinding)), command)
    }
  }

  return () => {
    for (const command of list) {
      if (commands.get(command.id) === command) commands.delete(command.id)
      if (command.keybinding) {
        const key = chordKey(parseChord(command.keybinding))
        if (commandsByChord.get(key) === command) commandsByChord.delete(key)
      }
    }
  }
}

export function executeCommand(id: string): boolean {
  const command = commands.get(id)
  if (!command) return false
  command.run()
  return true
}

export function getCommand(id: string): Command | undefined {
  return commands.get(id)
}

export function getCommands(): Command[] {
  return [...commands.values()]
}

/** The command bound to a chord key (see `chordKey`), if any. */
export function getCommandForChord(key: string): Command | undefined {
  return commandsByChord.get(key)
}
