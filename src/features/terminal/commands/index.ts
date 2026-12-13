import { fileCommands } from './files'
import { funCommands } from './fun'
import { portfolioCommands } from './portfolio'
import { searchCommands } from './search'
import { shellCommands } from './shell'
import type { TerminalCommand } from './types'

export const TERMINAL_COMMANDS: readonly TerminalCommand[] = [
  ...fileCommands,
  ...portfolioCommands,
  ...searchCommands,
  ...shellCommands,
  ...funCommands,
]

const byName = new Map<string, TerminalCommand>()
for (const command of TERMINAL_COMMANDS) {
  byName.set(command.name, command)
  for (const alias of command.aliases ?? []) byName.set(alias, command)
}

export function findCommand(name: string): TerminalCommand | undefined {
  return byName.get(name.toLowerCase())
}

/** Names Tab can complete and "did you mean" can suggest: no easter eggs. */
export const VISIBLE_NAMES = TERMINAL_COMMANDS.filter((command) => !command.hidden).map(
  (command) => command.name,
)
