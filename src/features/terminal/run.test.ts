// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { findCommand, TERMINAL_COMMANDS, VISIBLE_NAMES } from './commands'
import { complete, runCommandLine, splitArgs } from './run'
import { useTerminal } from './state'

beforeEach(() => {
  useTerminal.setState({ entries: [], cwd: '', history: [], mode: 'shell', question: null })
})

/** The text of everything the terminal has printed, as a visitor would read it. */
function output(): string {
  return useTerminal
    .getState()
    .entries.map((entry) =>
      entry.kind === 'output' ? renderToStaticMarkup(entry.node).replace(/<[^>]+>/g, '') : '',
    )
    .join('\n')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
}

describe('splitArgs', () => {
  it('splits on whitespace', () => {
    expect(splitArgs('cat  about.md   README.md')).toEqual(['cat', 'about.md', 'README.md'])
  })

  it('keeps quoted text together and removes the quotes', () => {
    expect(splitArgs('grep "machine learning"')).toEqual(['grep', 'machine learning'])
    expect(splitArgs("echo 'single quotes' too")).toEqual(['echo', 'single quotes', 'too'])
  })

  it('keeps empty quotes as an empty argument', () => {
    expect(splitArgs('echo ""')).toEqual(['echo', ''])
  })

  it('returns nothing for a blank line', () => {
    expect(splitArgs('   ')).toEqual([])
  })
})

describe('commands', () => {
  it('finds commands by name or alias, ignoring case', () => {
    expect(findCommand('LS')?.name).toBe('ls')
    expect(findCommand('code')?.name).toBe('open')
    expect(findCommand('resume')?.name).toBe('cv')
    expect(findCommand('nope')).toBeUndefined()
  })

  it('has no two commands sharing a name or alias', () => {
    const names = TERMINAL_COMMANDS.flatMap((command) => [command.name, ...(command.aliases ?? [])])
    expect(new Set(names).size).toBe(names.length)
  })

  it('keeps easter eggs out of the visible names', () => {
    expect(VISIBLE_NAMES).toContain('cat')
    expect(VISIBLE_NAMES).not.toContain('vim')
    expect(VISIBLE_NAMES).not.toContain('sudo')
  })
})

describe('runCommandLine', () => {
  it('runs a command with its arguments', async () => {
    await runCommandLine('echo "hello world"')
    expect(output()).toContain('hello world')
  })

  it('changes folder with cd, and reports a folder that does not exist', async () => {
    await runCommandLine('cd projects')
    expect(useTerminal.getState().cwd).toBe('projects')
    await runCommandLine('cd ..')
    expect(useTerminal.getState().cwd).toBe('')

    await runCommandLine('cd nowhere')
    expect(useTerminal.getState().cwd).toBe('')
    expect(output()).toContain('nowhere')
  })

  it('refuses to cd into a file', async () => {
    await runCommandLine('cd about.md')
    expect(useTerminal.getState().cwd).toBe('')
    expect(output()).toContain('Not a directory')
  })

  it('suggests a close command name for a typo', async () => {
    await runCommandLine('lss')
    expect(output()).toContain('command not found: lss')
    expect(output()).toContain('did you mean ls?')
  })

  it('points to help when nothing is close', async () => {
    await runCommandLine('xyzzyplugh')
    expect(output()).toContain('type help for a list of commands')
  })

  it('records history, without repeating the same command twice in a row', async () => {
    await runCommandLine('pwd')
    await runCommandLine('pwd')
    await runCommandLine('  ')
    await runCommandLine('date')
    expect(useTerminal.getState().history).toEqual(['pwd', 'date'])
  })

  it('traps the visitor in vim until they type :q', async () => {
    await runCommandLine('vim')
    expect(useTerminal.getState().mode).toBe('vim')
    await runCommandLine('exit')
    expect(useTerminal.getState().mode).toBe('vim')
    await runCommandLine(':q')
    expect(useTerminal.getState().mode).toBe('shell')
  })
})

describe('complete', () => {
  it('completes a unique command name and adds a space', () => {
    expect(complete('ca', '')).toBe('cat ')
  })

  it('lists the options when several commands match', () => {
    expect(complete('c', '')).toBe('c')
    const printed = output()
    for (const name of ['cat', 'cd', 'contact', 'cv']) expect(printed).toContain(name)
  })

  it('completes folders and files relative to the current folder', () => {
    expect(complete('cd pro', '')).toBe('cd projects/')
    expect(complete('cat projects/port', '')).toBe('cat projects/portfolio.md ')
    expect(complete('cat port', 'projects')).toBe('cat portfolio.md ')
  })

  it('only completes folders for cd', () => {
    expect(complete('cd abo', '')).toBe('cd abo')
  })

  it('completes theme names and fixed options', () => {
    expect(complete('theme ame', '')).toBe('theme amethyst ')
    expect(complete('git lo', '')).toBe('git log ')
  })

  it('leaves the input alone when nothing matches', () => {
    expect(complete('qqq', '')).toBe('qqq')
  })
})
