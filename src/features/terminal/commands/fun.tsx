import { openPath } from '@/workbench/editor/navigation'
import { MatrixRain } from '../MatrixRain'
import { Cmd, Err, Line, Muted } from '../output'
import { useTerminal } from '../state'
import type { TerminalCommand } from './types'

/** Easter eggs. None of these appear in `help`. */

const COFFEE = String.raw`
      ( (
       ) )
    ........
    |      |]
    \      /
     '----'`

const FORTUNES = [
  'There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.',
  "It works on my machine. Fine, we'll ship your machine.",
  'A reinforcement learning agent walks into a bar. Then into it again. Then again. Reward: -1.',
  "!false: it's funny because it's true.",
  'Debugging is like being the detective in a crime movie where you are also the murderer.',
  'The best thing about a boolean is that even if you are wrong, you are only off by a bit.',
]

function cow(text: string): string {
  const message = text || 'Moo. Try `help`.'
  const border = '-'.repeat(message.length + 2)
  return [
    ` ${'_'.repeat(message.length + 2)}`,
    `< ${message} >`,
    ` ${border}`,
    '        \\   ^__^',
    '         \\  (oo)\\_______',
    '            (__)\\       )\\/\\',
    '                ||----w |',
    '                ||     ||',
  ].join('\n')
}

export const funCommands: TerminalCommand[] = [
  {
    name: 'sudo',
    summary: 'Superuser powers',
    hidden: true,
    run: (context) => {
      if (context.args.join(' ').toLowerCase() === 'hire aaron') {
        context.print(
          <div>
            <Line className="text-success">[sudo] permission granted. Excellent decision.</Line>
            <Line>Opening contact.sh…</Line>
          </div>,
        )
        openPath('contact.sh')
        return
      }
      context.print(
        <Line>
          aaron is not in the sudoers file. This incident will be reported.{' '}
          <Muted>(Try sudo hire aaron.)</Muted>
        </Line>,
      )
    },
  },
  {
    name: 'rm',
    summary: 'Remove files',
    hidden: true,
    run: (context) => {
      const nuke = context.args.some((arg) => /^-\w*r/.test(arg)) && context.args.includes('/')
      context.print(
        nuke ? (
          <Err>rm: it took a while to build this. The portfolio is read-only. 🙂</Err>
        ) : (
          <Err>rm: cannot remove: Permission denied</Err>
        ),
      )
    },
  },
  {
    name: 'coffee',
    aliases: ['brew'],
    summary: 'Make coffee',
    hidden: true,
    run: (context) =>
      context.print(
        <div>
          <pre className="text-warning">{COFFEE}</pre>
          <Line>Brewing… done. Back to work.</Line>
        </div>,
      ),
  },
  {
    name: 'matrix',
    summary: 'Follow the white rabbit',
    hidden: true,
    run: (context) => context.print(<MatrixRain startedAt={Date.now()} />),
  },
  {
    name: 'vim',
    aliases: ['vi', 'nvim'],
    summary: 'The editor of legends',
    hidden: true,
    run: (context) => {
      useTerminal.getState().setMode('vim')
      context.print(
        <div className="text-fg-muted">
          {[
            '',
            '',
            'VIM - Vi IMproved',
            '',
            "You're in vim now. Good luck getting out.",
            '',
            '',
          ].map((line, index) => (
            <Line key={index}>
              <span className="text-info">~</span>
              {line && `            ${line}`}
            </Line>
          ))}
        </div>,
      )
    },
  },
  {
    name: 'emacs',
    summary: 'The other editor',
    hidden: true,
    run: (context) =>
      context.print(
        <Line>
          emacs: not installed. Have you tried <Cmd>vim</Cmd>? (No one ever leaves.)
        </Line>,
      ),
  },
  {
    name: 'hello',
    aliases: ['hi', 'hey'],
    summary: 'Say hello',
    hidden: true,
    run: (context) =>
      context.print(
        <Line>
          Hi there! 👋 Type <Cmd>help</Cmd> to look around, or <Cmd>whoami</Cmd> to meet Aaron.
        </Line>,
      ),
  },
  {
    name: 'ping',
    summary: 'Check the connection',
    hidden: true,
    run: (context) =>
      context.print(
        <div>
          <Line>PING aaronroche.ie: 56 data bytes</Line>
          {[0.42, 0.38, 0.4].map((time, seq) => (
            <Line key={seq}>
              64 bytes from aaronroche.ie: icmp_seq={seq} ttl=64 time={time} ms
            </Line>
          ))}
          <Line className="text-success">All good. Aaron is reachable: try contact.</Line>
        </div>,
      ),
  },
  {
    name: '42',
    summary: 'The answer',
    hidden: true,
    run: (context) => context.print(<Line>The answer to life, the universe and everything.</Line>),
  },
  {
    name: 'npm',
    aliases: ['pnpm', 'yarn'],
    summary: 'Package manager',
    hidden: true,
    run: (context) => {
      const [subcommand, ...rest] = context.args
      if (subcommand === 'install' || subcommand === 'i' || subcommand === 'add') {
        const name = rest[0] ?? 'everything'
        context.print(
          <Line>
            added 1 package: <span className="text-success">{name}</span>. Aaron learns fast.
          </Line>,
        )
      } else if (subcommand === 'run' || subcommand === 'start') {
        context.print(
          <div>
            <Line className="text-fg-subtle">&gt; aaron-roche@4.0.0 {rest[0] ?? 'start'}</Line>
            <Line>Already running at https://aaronroche.ie 🚀</Line>
          </div>,
        )
      } else if (subcommand === 'ls' || subcommand === 'list') {
        context.print(
          <Line>
            Try <Cmd>skills</Cmd>.
          </Line>,
        )
      } else {
        context.print(<Line>Usage: npm install &lt;skill&gt; · npm start · npm ls</Line>)
      }
    },
  },
  {
    name: 'fortune',
    summary: 'A random developer joke',
    hidden: true,
    run: (context) =>
      context.print(
        <Line className="text-warning">
          {FORTUNES[Math.floor(Math.random() * FORTUNES.length)]}
        </Line>,
      ),
  },
  {
    name: 'cowsay',
    summary: 'A cow says something',
    hidden: true,
    run: (context) => context.print(<pre>{cow(context.args.join(' '))}</pre>),
  },
]
