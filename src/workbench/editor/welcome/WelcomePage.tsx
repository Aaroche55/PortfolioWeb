import circleOutline from '@vscode/codicons/src/icons/circle-large.svg?codicon'
import mail from '@vscode/codicons/src/icons/mail.svg?codicon'
import passFilled from '@vscode/codicons/src/icons/pass-filled.svg?codicon'
import type { ReactNode } from 'react'
import { executeCommand, getCommand } from '@/app/commands'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import type { IconData, IconName } from '@/components/icons'
import { Kbd } from '@/components/Kbd'
import { Logo } from '@/components/Logo'
import { useOnboarding, WALKTHROUGH_STEPS, type WalkthroughStep } from '@/features/onboarding/state'
import { useScrollMemory } from '@/hooks/useScrollMemory'
import { cx } from '@/lib/cx'
import { useEditor } from '@/state/editor'
import { WELCOME_PATH } from '@/state/editorInputs'
import { useLayout } from '@/state/layout'
import { getFile, HOME_PATH, PROFILE, resolveRoute } from '@/vfs'
import { CommandIds, type CommandId } from '../../commandIds'
import { openPath } from '../navigation'

const STEPS: Record<
  WalkthroughStep,
  { title: string; description: string; command?: CommandId; run?: () => void }
> = {
  'open-file': {
    title: 'Open a file from the Explorer',
    description: 'Every part of the portfolio is a file. Click one in the sidebar.',
    run: () => useLayout.getState().openView('explorer'),
  },
  'quick-open': {
    title: 'Jump to any file',
    description: 'Start typing a file name, and fuzzy matching does the rest.',
    command: CommandIds.quickOpen,
  },
  commands: {
    title: 'Run a command',
    description: 'Everything you can do here is a command, with a shortcut.',
    command: CommandIds.showCommands,
  },
  search: {
    title: 'Search everything',
    description: 'Find any word across every file, with live highlights.',
    command: CommandIds.showSearch,
  },
  terminal: {
    title: 'Try the terminal',
    description: 'Type help to see what it can do. There are a few secrets too.',
    command: CommandIds.focusTerminal,
  },
  theme: {
    title: 'Pick a colour theme',
    description: 'Five themes, previewed live as you browse them.',
    command: CommandIds.selectTheme,
  },
}

/** The Welcome tab: where to start, recent files, and a short walkthrough. */
export function WelcomePage() {
  const scrollRef = useScrollMemory<HTMLDivElement>(`${WELCOME_PATH}:preview`)
  const recent = useEditor((state) => state.recent)
  const completed = useOnboarding((state) => state.completed)
  const showOnStartup = useOnboarding((state) => state.showOnStartup)
  const setShowOnStartup = useOnboarding((state) => state.setShowOnStartup)

  const recentFiles = recent.flatMap((path) => getFile(path) ?? []).slice(0, 6)
  const experience = resolveRoute('/experience')
  const projects = resolveRoute('/projects')
  const cv = getFile('cv.pdf')

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      role="region"
      aria-label="Welcome"
      className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-focus"
    >
      <div className="mx-auto w-full max-w-[1000px] px-5 pt-8 pb-16 sm:px-12 sm:pt-14">
        <header className="flex items-center gap-5">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-text">
            <Logo size={40} />
          </span>
          <div>
            <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.02em] text-fg">
              {PROFILE.name}
            </h1>
            <p className="mt-1 text-[15px] text-fg-muted">{PROFILE.tagline}</p>
          </div>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div className="space-y-10">
            <Section title="Start">
              <ul className="space-y-1">
                <StartLink icon="info" onClick={() => openPath(HOME_PATH)}>
                  Read the README
                </StartLink>
                {experience && (
                  <StartLink icon="folder" onClick={() => openPath(experience.path)}>
                    Browse my experience
                  </StartLink>
                )}
                {projects && (
                  <StartLink icon="folder" onClick={() => openPath(projects.path)}>
                    See my projects
                  </StartLink>
                )}
                {cv && (
                  <StartLink icon="file-pdf" onClick={() => openPath(cv.path)}>
                    Download my CV
                  </StartLink>
                )}
                <StartLink icon={mail} onClick={() => openPath('contact.sh')}>
                  Get in touch
                </StartLink>
                <StartLink icon="terminal" onClick={() => executeCommand(CommandIds.focusTerminal)}>
                  Open the terminal
                </StartLink>
              </ul>
            </Section>

            <Section title="Recent">
              {recentFiles.length === 0 ? (
                <p className="text-[13px] text-fg-subtle">Files you open will show up here.</p>
              ) : (
                <ul className="space-y-1">
                  {recentFiles.map((file) => (
                    <li key={file.path}>
                      <button
                        type="button"
                        onClick={() => openPath(file.path)}
                        className="flex items-center gap-2 text-[13.5px] text-accent-text hover:underline"
                      >
                        <FileIcon name={file.name} />
                        {file.name}
                        {file.dir && <span className="text-fg-subtle">{file.dir}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          <Walkthrough completed={completed} />
        </div>

        <label className="mt-14 flex w-fit cursor-pointer items-center gap-2 text-[13px] text-fg-muted select-none">
          <input
            type="checkbox"
            checked={showOnStartup}
            onChange={(event) => setShowOnStartup(event.target.checked)}
            className="size-3.5 accent-accent"
          />
          Show the welcome page on startup
        </label>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-[13px] font-semibold tracking-[0.08em] text-accent-text uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

function StartLink({
  icon,
  onClick,
  children,
}: {
  icon: IconName | IconData
  onClick: () => void
  children: ReactNode
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2.5 py-0.5 text-[14px] text-accent-text hover:underline"
      >
        <Icon name={icon} className="shrink-0" />
        {children}
      </button>
    </li>
  )
}

function Walkthrough({ completed }: { completed: readonly WalkthroughStep[] }) {
  const done = WALKTHROUGH_STEPS.filter((step) => completed.includes(step)).length

  return (
    <section className="rounded-xl border border-line bg-hover/30 p-5">
      <h2 className="text-[16px] font-semibold text-fg">Get to know the portfolio</h2>
      <p className="mt-1 text-[13px] text-fg-muted">
        It works like a code editor. Here's what you can do.
      </p>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-strong">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${(done / WALKTHROUGH_STEPS.length) * 100}%` }}
          />
        </div>
        <span className="text-[12px] text-fg-subtle">
          {done} of {WALKTHROUGH_STEPS.length}
        </span>
      </div>

      <ul className="mt-4 space-y-1">
        {WALKTHROUGH_STEPS.map((id) => {
          const step = STEPS[id]
          const isDone = completed.includes(id)
          const keybinding = step.command ? getCommand(step.command)?.keybinding : undefined
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => (step.command ? executeCommand(step.command) : step.run?.())}
                className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-100 hover:bg-hover"
              >
                <Icon
                  name={isDone ? passFilled : circleOutline}
                  className={cx('mt-0.5 shrink-0', isDone ? 'text-success' : 'text-fg-subtle')}
                />
                <span className="min-w-0 flex-1">
                  <span className={cx('block text-[14px]', isDone ? 'text-fg-muted' : 'text-fg')}>
                    {step.title}
                  </span>
                  <span className="block text-[12.5px] text-fg-subtle">{step.description}</span>
                </span>
                {keybinding && (
                  <span className="mt-0.5 shrink-0">
                    <Kbd chord={keybinding} />
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
