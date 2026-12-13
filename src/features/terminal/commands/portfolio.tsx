import type { ReactNode } from 'react'
import { SITE } from '@/app/site'
import { Logo } from '@/components/Logo'
import { useTheme } from '@/state/theme'
import { getTheme } from '@/themes/registry'
import { getFile, PROFILE } from '@/vfs'
import { openPath } from '@/workbench/editor/navigation'
import { loadContactData, sendMessage, validateMessage } from '@/features/contact/send'
import { Cmd, Columns, Err, ExternalLink, FileLink, Line, Muted } from '../output'
import { ask } from '../prompt'
import type { TerminalCommand } from './types'

const PALETTE = [
  'bg-fg',
  'bg-error',
  'bg-success',
  'bg-warning',
  'bg-info',
  'bg-accent',
  'bg-accent-text',
  'bg-fg-subtle',
]

const CV_PATH = 'cv.pdf'

export const portfolioCommands: TerminalCommand[] = [
  {
    name: 'whoami',
    aliases: ['neofetch', 'about'],
    summary: 'Who is Aaron?',
    group: 'Portfolio',
    run: (context) => {
      const { education } = PROFILE
      const rows: [string, string][] = [
        ['Name', PROFILE.name],
        ['Role', 'Software engineering student & researcher'],
        ...(PROFILE.location ? [['Location', PROFILE.location] as [string, string]] : []),
        ...(education
          ? [
              ['Education', `${education.institution} (${education.start}–${education.end})`] as [
                string,
                string,
              ],
            ]
          : []),
        ['Focus', PROFILE.keywords.join(', ')],
        ['Status', 'open to work'],
        ['Theme', getTheme(useTheme.getState().themeId).label],
        ['Shell', `${SITE.shell} ${SITE.shellVersion}`],
      ]
      context.print(
        <div className="flex flex-wrap gap-x-6 gap-y-3 py-1">
          <Logo size={92} className="shrink-0 text-accent-text" />
          <div className="min-w-0">
            <Line className="font-semibold">
              <span className="text-success">{SITE.user}</span>
              <Muted>@</Muted>
              <span className="text-success">{SITE.host}</span>
            </Line>
            <Line>
              <Muted>{'-'.repeat(SITE.user.length + SITE.host.length + 1)}</Muted>
            </Line>
            {rows.map(([label, value]) => (
              <Line key={label}>
                <span className="font-semibold text-accent-text">{label}</span>: {value}
              </Line>
            ))}
            <Line className="mt-2 flex gap-0">
              {PALETTE.map((color) => (
                <span key={color} className={`inline-block h-3.5 w-6 ${color}`} />
              ))}
            </Line>
          </div>
        </div>,
      )
    },
  },
  {
    name: 'skills',
    summary: 'List skills, as an npm dependency tree',
    group: 'Portfolio',
    run: async (context) => {
      const { default: groups } = await import('virtual:content/skills')
      context.print(
        <div>
          <Line>
            <span className="text-fg">aaron-roche</span> <Muted>~/package.json</Muted>
          </Line>
          {groups.map((group, groupIndex) => {
            const lastGroup = groupIndex === groups.length - 1
            return (
              <div key={group.field}>
                <Line>
                  <Muted>{lastGroup ? '└─┬ ' : '├─┬ '}</Muted>
                  <span className="text-accent-text">{group.field}</span>{' '}
                  <Muted>({group.title})</Muted>
                </Line>
                {group.skills.map((skill, index) => (
                  <Line key={skill.id}>
                    <Muted>
                      {lastGroup ? '  ' : '│ '}
                      {index === group.skills.length - 1 ? '└── ' : '├── '}
                    </Muted>
                    {skill.id}
                    <Muted>@</Muted>
                    <span className="text-success">{skill.level}</span>
                  </Line>
                ))}
              </div>
            )
          })}
        </div>,
      )
    },
  },
  {
    name: 'git',
    summary: 'Career history: git log, git status',
    usage: 'git log [--oneline] | git status',
    group: 'Portfolio',
    complete: ['log', 'status', 'branch'],
    run: async (context) => {
      const [subcommand, ...rest] = context.args
      const { default: timeline } = await import('virtual:content/timeline')

      switch (subcommand) {
        case 'log': {
          if (rest.includes('--oneline')) {
            context.print(
              <div>
                {timeline.commits.map((commit, index) => (
                  <Line key={commit.hash}>
                    <span className="text-warning">{commit.hash}</span>{' '}
                    {index === 0 && (
                      <>
                        <span className="text-warning">(</span>
                        <span className="font-semibold text-info">HEAD -&gt; </span>
                        <span className="font-semibold text-success">main</span>
                        <span className="text-warning">)</span>{' '}
                      </>
                    )}
                    <FileLink path={commit.path} className="text-fg">
                      {commit.message}
                    </FileLink>
                  </Line>
                ))}
              </div>,
            )
            return
          }
          context.print(
            <div>
              {timeline.commits.map((commit, index) => (
                <div key={commit.hash} className="mb-3">
                  <Line className="text-warning">
                    commit {commit.hash}
                    {index === 0 && ' (HEAD -> main)'}
                  </Line>
                  <Line>Author: {PROFILE.name}</Line>
                  <Line>Date: {commit.dateLabel}</Line>
                  <Line>
                    {'    '}
                    <FileLink path={commit.path} className="text-fg">
                      {commit.message}
                    </FileLink>
                  </Line>
                </div>
              ))}
            </div>,
          )
          return
        }
        case 'status': {
          const modified = timeline.changes.filter((change) => change.status === 'M')
          const added = timeline.changes.filter((change) => change.status === 'A')
          context.print(
            <div>
              <Line>On branch main</Line>
              {modified.length > 0 && (
                <>
                  <Line>Changes not staged for commit:</Line>
                  {modified.map((change) => (
                    <Line key={change.label} className="text-error">
                      {'        modified:   '}
                      {change.label} <Muted>({change.detail})</Muted>
                    </Line>
                  ))}
                  <Line />
                </>
              )}
              {added.length > 0 && (
                <>
                  <Line>Untracked files:</Line>
                  {added.map((change) => (
                    <Line key={change.label} className="text-error">
                      {'        '}
                      {change.label} <Muted>({change.detail})</Muted>
                    </Line>
                  ))}
                </>
              )}
            </div>,
          )
          return
        }
        case 'branch':
          context.print(
            <Line>
              * <span className="text-success">main</span>
            </Line>,
          )
          return
        case 'push':
          context.print(<Line>Everything up-to-date</Line>)
          return
        case 'pull':
          context.print(<Line>Already up to date.</Line>)
          return
        case 'commit':
          context.print(<Line>nothing to commit, working tree clean (apart from that degree)</Line>)
          return
        case 'blame':
          context.print(<Line>{PROFILE.name} wrote every line of this. No one else to blame.</Line>)
          return
        case undefined:
          context.print(
            <Line>
              usage: <Cmd>git log</Cmd> [--oneline] | <Cmd>git status</Cmd>
            </Line>,
          )
          return
        default:
          context.print(<Err>git: '{subcommand}' is not a git command. See 'git'.</Err>)
      }
    },
  },
  {
    name: 'contact',
    summary: 'Get in touch, or send a message from here',
    group: 'Portfolio',
    run: async (context) => {
      context.print(
        <Columns
          rows={[
            ...PROFILE.links.map((link): [ReactNode, ReactNode] => [
              <span className="text-accent-text">{link.label}</span>,
              <ExternalLink href={link.url}>{link.url}</ExternalLink>,
            ]),
            ...(PROFILE.location
              ? [
                  [<span className="text-accent-text">Location</span>, PROFILE.location] as [
                    ReactNode,
                    ReactNode,
                  ],
                ]
              : []),
          ]}
        />,
      )

      const wantsToSend = await ask('Send Aaron a message from here? [y/N] ')
      if (!wantsToSend || !/^y(es)?$/i.test(wantsToSend)) {
        context.print(
          <Line className="text-fg-muted">
            No problem. You can also fill in <FileLink path="contact.sh">contact.sh</FileLink>.
          </Line>,
        )
        return
      }

      const data = await loadContactData()
      const name = await ask('Your name: ')
      if (name === null) return
      const email = await ask('Your email: ')
      if (email === null) return
      const topic = data.topics.length
        ? await ask(`Topic (${data.topics.join(' / ')}) [general]: `)
        : 'general'
      if (topic === null) return
      const message = await ask('Message: ')
      if (message === null) return

      const values = {
        name,
        email,
        topic: topic || 'general',
        message,
        website: '',
      }
      const problems = validateMessage(values, data)
      if (problems.length) {
        context.print(
          <div>
            {problems.map((problem) => (
              <Err key={problem.code}>✗ {problem.message}</Err>
            ))}
            <Line className="text-fg-muted">
              Message not sent. Run <Cmd>contact</Cmd> to try again.
            </Line>
          </div>,
        )
        return
      }

      context.print(<Line className="text-fg-muted">Sending…</Line>)
      const sent = await sendMessage(values, data)
      context.print(
        sent ? (
          <Line className="text-success">
            ✓ Message sent. Thanks, {values.name.trim()}! Aaron will be in touch.
          </Line>
        ) : (
          <Err>✗ The message couldn't be sent. The Output panel has the details.</Err>
        ),
      )
    },
  },
  {
    name: 'cv',
    aliases: ['resume'],
    summary: "Open Aaron's CV",
    group: 'Portfolio',
    run: (context) => {
      if (getFile(CV_PATH)) {
        openPath(CV_PATH)
        context.print(<Line>Opened cv.pdf.</Line>)
        return
      }
      context.print(
        <Line>
          cv: there's no CV here just yet. A fresh one is on its way. Meanwhile, try{' '}
          <Cmd>whoami</Cmd> or <Cmd>git log</Cmd>.
        </Line>,
      )
    },
  },
]
