import type { ReactNode } from 'react'

export interface TerminalContext {
  /** Arguments after the command name, with quotes removed. */
  args: string[]
  cwd: string
  print: (node: ReactNode) => void
  setCwd: (cwd: string) => void
  /** Every command, for `help`. */
  commands: readonly TerminalCommand[]
}

export type CommandGroup = 'Navigate' | 'Portfolio' | 'Search' | 'Terminal'

export interface TerminalCommand {
  name: string
  aliases?: string[]
  /** One line for `help`. */
  summary: string
  /** e.g. `cat <file>`. */
  usage?: string
  group?: CommandGroup
  /** Easter eggs are left out of `help` and tab completion. */
  hidden?: boolean
  /** What Tab completes for this command's arguments. */
  complete?: 'path' | 'folder' | 'theme' | readonly string[]
  run: (context: TerminalContext) => void | Promise<void>
}
