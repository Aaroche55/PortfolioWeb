import { useLayout } from '@/state/layout'
import { useTheme } from '@/state/theme'
import { isThemeId, THEMES } from '@/themes/registry'
import { Cmd, Columns, Err, Line, Muted } from '../output'
import { useTerminal } from '../state'
import type { CommandGroup, TerminalCommand } from './types'

const GROUP_ORDER: CommandGroup[] = ['Navigate', 'Portfolio', 'Search', 'Terminal']

export const shellCommands: TerminalCommand[] = [
  {
    name: 'help',
    aliases: ['man', '?'],
    summary: 'List commands, or explain one',
    usage: 'help [command]',
    group: 'Terminal',
    run: (context) => {
      const visible = context.commands.filter((command) => !command.hidden)
      const topic = context.args[0]
      if (topic) {
        const command = context.commands.find(
          (item) => item.name === topic || item.aliases?.includes(topic),
        )
        if (!command || command.hidden) {
          context.print(<Err>help: no help for '{topic}'. Some things are best discovered.</Err>)
          return
        }
        context.print(
          <div>
            <Line>
              <Cmd>{command.usage ?? command.name}</Cmd>
            </Line>
            <Line className="text-fg-muted">{command.summary}</Line>
            {command.aliases && (
              <Line>
                <Muted>Also: {command.aliases.join(', ')}</Muted>
              </Line>
            )}
          </div>,
        )
        return
      }

      context.print(
        <div className="space-y-2">
          {GROUP_ORDER.map((group) => (
            <div key={group}>
              <Line className="font-semibold text-fg">{group}</Line>
              <Columns
                rows={visible
                  .filter((command) => command.group === group)
                  .map((command) => [<Cmd>{command.usage ?? command.name}</Cmd>, command.summary])}
              />
            </div>
          ))}
          <Line className="text-fg-subtle">
            Tab completes, ↑ ↓ browse history, Ctrl+L clears. Some commands are hidden.
          </Line>
        </div>,
      )
    },
  },
  {
    name: 'clear',
    aliases: ['cls'],
    summary: 'Clear the terminal',
    group: 'Terminal',
    run: () => useTerminal.getState().clear(),
  },
  {
    name: 'history',
    summary: 'Show previous commands',
    group: 'Terminal',
    run: (context) => {
      const { history } = useTerminal.getState()
      context.print(
        <div>
          {history.map((command, index) => (
            <Line key={index}>
              <Muted>{String(index + 1).padStart(4)}</Muted> {command}
            </Line>
          ))}
        </div>,
      )
    },
  },
  {
    name: 'theme',
    summary: 'List or change the colour theme',
    usage: 'theme [name]',
    group: 'Terminal',
    complete: 'theme',
    run: (context) => {
      const { themeId, setTheme } = useTheme.getState()
      const requested = context.args[0]?.toLowerCase()
      if (!requested) {
        context.print(
          <div>
            {THEMES.map((theme) => (
              <Line key={theme.id}>
                {theme.id === themeId ? <span className="text-success">* </span> : '  '}
                {theme.id} <Muted>({theme.kind})</Muted>
              </Line>
            ))}
          </div>,
        )
        return
      }
      if (!isThemeId(requested)) {
        context.print(
          <Err>
            theme: unknown theme '{requested}'. Try: {THEMES.map((theme) => theme.id).join(', ')}
          </Err>,
        )
        return
      }
      setTheme(requested)
      context.print(<Line>Theme set to {requested}.</Line>)
    },
  },
  {
    name: 'echo',
    summary: 'Print some text',
    usage: 'echo <text>',
    group: 'Terminal',
    run: (context) => context.print(<Line>{context.args.join(' ')}</Line>),
  },
  {
    name: 'date',
    summary: 'Show the date and time',
    group: 'Terminal',
    run: (context) =>
      context.print(
        <Line>
          {new Date().toLocaleString('en-IE', { dateStyle: 'full', timeStyle: 'short' })}
        </Line>,
      ),
  },
  {
    name: 'exit',
    aliases: ['logout'],
    summary: 'Close the terminal',
    group: 'Terminal',
    run: () => useLayout.getState().togglePanel(false),
  },
]
