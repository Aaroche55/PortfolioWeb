import { SITE } from '@/app/site'
import { THEMES } from '@/themes/registry'
import { findCommand, TERMINAL_COMMANDS, VISIBLE_NAMES } from './commands'
import type { TerminalContext } from './commands/types'
import { childrenOf, resolvePath } from './fs'
import { Cmd, Err, Line, Muted } from './output'
import { answerQuestion } from './prompt'
import { useTerminal } from './state'

/** Splits a command line into words, keeping quoted text together. */
export function splitArgs(line: string): string[] {
  const words: string[] = []
  for (const match of line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)) {
    words.push(match[1] ?? match[2] ?? match[3] ?? '')
  }
  return words
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]!
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]!
}

let vimAttempts = 0

function runVim(line: string) {
  const { print, setMode } = useTerminal.getState()
  if ([':q', ':q!', ':wq', ':x', ':wq!', 'ZZ'].includes(line)) {
    setMode('shell')
    vimAttempts = 0
    print(<Line className="text-success">Phew. You escaped Vim. Most people never do.</Line>)
    return
  }
  vimAttempts++
  print(
    <Line className="text-error">
      E492: Not an editor command: {line || '(nothing)'}
      {vimAttempts >= 3 && <Muted> · psst: type :q and press Enter</Muted>}
    </Line>,
  )
}

/** Runs one line typed at the prompt. */
export async function runCommandLine(input: string): Promise<void> {
  const store = useTerminal.getState()
  const line = input.trim()
  store.echo(input)

  if (answerQuestion(line)) return

  if (store.mode === 'vim') {
    runVim(line)
    return
  }
  if (!line) return
  store.pushHistory(line)

  const [name = '', ...args] = splitArgs(line)
  const command = findCommand(name)
  if (!command) {
    const suggestion = VISIBLE_NAMES.map((candidate) => ({
      candidate,
      distance: editDistance(name.toLowerCase(), candidate),
    })).sort((a, b) => a.distance - b.distance)[0]
    store.print(
      <Line>
        <span className="text-error">
          {SITE.shell}: command not found: {name}
        </span>
        {suggestion && suggestion.distance <= 2 ? (
          <Muted>
            {' '}
            · did you mean <Cmd>{suggestion.candidate}</Cmd>?
          </Muted>
        ) : (
          <Muted>
            {' '}
            · type <Cmd>help</Cmd> for a list of commands
          </Muted>
        )}
      </Line>,
    )
    return
  }

  const context: TerminalContext = {
    args,
    cwd: store.cwd,
    print: store.print,
    setCwd: store.setCwd,
    commands: TERMINAL_COMMANDS,
  }

  store.setBusy(true)
  try {
    await command.run(context)
  } catch (error) {
    store.print(
      <Err>
        {name}: {(error as Error).message}
      </Err>,
    )
  } finally {
    store.setBusy(false)
  }
}

function commonPrefix(words: string[]): string {
  if (words.length === 0) return ''
  let prefix = words[0]!
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1)
  }
  return prefix
}

/**
 * Tab completion. Completes as far as all candidates agree; when that adds
 * nothing and there are several, lists them, like a real shell.
 */
export function complete(input: string, cwd: string): string {
  const { print, echo } = useTerminal.getState()
  const words = input.split(' ')
  const partial = words.at(-1) ?? ''
  const isCommand = words.length === 1

  let candidates: string[]
  let base = partial
  let prefix = ''

  if (isCommand) {
    candidates = VISIBLE_NAMES.filter((name) => name.startsWith(partial))
  } else {
    const mode = findCommand(words[0] ?? '')?.complete
    if (mode === 'theme') {
      candidates = THEMES.map((theme) => theme.id).filter((id) => id.startsWith(partial))
    } else if (Array.isArray(mode)) {
      candidates = mode.filter((option) => option.startsWith(partial))
    } else if (mode === 'path' || mode === 'folder') {
      const slash = partial.lastIndexOf('/')
      prefix = partial.slice(0, slash + 1)
      base = partial.slice(slash + 1)
      const folder = resolvePath(cwd, prefix || '.')
      candidates =
        folder === null
          ? []
          : childrenOf(folder)
              .filter((node) => mode === 'path' || node.type === 'folder')
              .map((node) => (node.type === 'folder' ? `${node.name}/` : node.name))
              .filter((name) => name.startsWith(base))
    } else {
      candidates = []
    }
  }

  if (candidates.length === 0) return input
  const completed = candidates.length === 1 ? candidates[0]! : commonPrefix(candidates)
  const needsSpace = candidates.length === 1 && !completed.endsWith('/')
  const next = [...words.slice(0, -1), prefix + completed].join(' ') + (needsSpace ? ' ' : '')

  if (candidates.length > 1 && completed === base) {
    echo(input)
    print(<Line className="text-fg-muted">{candidates.join('    ')}</Line>)
  }
  return next
}
