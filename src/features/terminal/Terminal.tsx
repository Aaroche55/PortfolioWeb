import { memo, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { SITE } from '@/app/site'
import { useLayout } from '@/state/layout'
import { displayPath } from './fs'
import { Cmd, Line, Muted } from './output'
import { cancelQuestion } from './prompt'
import { complete, runCommandLine } from './run'
import { useTerminal, type TerminalEntry } from './state'

function Prompt({ cwd, vim }: { cwd: string; vim: boolean }) {
  if (vim) return <span className="text-info">~ </span>
  return (
    <span className="shrink-0 whitespace-pre">
      <span className="text-success">
        {SITE.user}@{SITE.host}
      </span>
      <Muted>:</Muted>
      <span className="text-info">{displayPath(cwd)}</span>
      <Muted>$ </Muted>
    </span>
  )
}

/** One entry. Memoised, so printing a line never re-renders the scrollback. */
const Entry = memo(function Entry({ entry }: { entry: TerminalEntry }) {
  if (entry.kind === 'output') return <>{entry.node}</>
  return (
    <Line>
      {entry.question ? (
        <span className="text-warning">{entry.question}</span>
      ) : (
        <Prompt cwd={entry.cwd} vim={entry.vim} />
      )}
      {entry.text}
    </Line>
  )
})

function Banner() {
  return (
    <div className="mb-2">
      <Line>
        <span className="text-accent-text">
          {SITE.shell} {SITE.shellVersion}
        </span>{' '}
        <Muted>· aaron-roche&apos;s portfolio terminal</Muted>
      </Line>
      <Line className="text-fg-muted">
        Type <Cmd>help</Cmd> to see what you can do, or try <Cmd>whoami</Cmd>.
      </Line>
    </div>
  )
}

/** On phones, these run with one tap instead of typing. */
const QUICK_COMMANDS = ['help', 'whoami', 'ls', 'git log --oneline', 'skills', 'contact', 'theme']

/** The terminal playground: a small shell over the portfolio's files. */
export function Terminal() {
  const entries = useTerminal((state) => state.entries)
  const cwd = useTerminal((state) => state.cwd)
  const mode = useTerminal((state) => state.mode)
  const busy = useTerminal((state) => state.busy)
  const focusRequest = useTerminal((state) => state.focusRequest)
  const question = useTerminal((state) => state.question)
  const mobile = useLayout((state) => state.viewport === 'mobile')
  const [input, setInput] = useState('')
  // Position while browsing history with ↑/↓, and the line typed before browsing.
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // The prompt hides while a command runs, so put focus back afterwards.
  const refocusRef = useRef(false)

  // Greet once per visit.
  useEffect(() => {
    const state = useTerminal.getState()
    if (state.greeted) return
    state.markGreeted()
    state.print(<Banner />)
  }, [])

  // Follow the output, like a terminal does.
  useLayoutEffect(() => {
    const scroller = scrollRef.current
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }, [entries, busy])

  useEffect(() => {
    if (focusRequest) inputRef.current?.focus()
  }, [focusRequest])

  useEffect(() => {
    if (!busy && refocusRef.current) {
      refocusRef.current = false
      inputRef.current?.focus()
    }
  }, [busy])

  function submit() {
    const line = input
    refocusRef.current = document.activeElement === inputRef.current
    setInput('')
    setHistoryIndex(null)
    void runCommandLine(line)
  }

  function browseHistory(direction: -1 | 1) {
    const { history } = useTerminal.getState()
    if (history.length === 0) return
    if (historyIndex === null) {
      if (direction === 1) return
      setDraft(input)
      setHistoryIndex(history.length - 1)
      setInput(history[history.length - 1]!)
      return
    }
    const next = historyIndex + direction
    if (next >= history.length) {
      setHistoryIndex(null)
      setInput(draft)
    } else if (next >= 0) {
      setHistoryIndex(next)
      setInput(history[next]!)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const { echo, clear } = useTerminal.getState()
    if (event.key === 'Enter') {
      submit()
    } else if (event.key === 'ArrowUp') {
      browseHistory(-1)
    } else if (event.key === 'ArrowDown') {
      browseHistory(1)
    } else if (event.key === 'Tab') {
      if (mode === 'shell' && !question) setInput(complete(input, cwd))
    } else if (event.ctrlKey && event.key === 'l') {
      clear()
    } else if (event.ctrlKey && event.key === 'c') {
      if (window.getSelection()?.toString()) return // Let Ctrl+C copy a selection.
      setInput('')
      if (!cancelQuestion()) echo(`${input}^C`)
    } else if (event.ctrlKey && event.key === 'u') {
      setInput('')
    } else if (event.key === 'Escape' && mode === 'vim') {
      echo('')
      useTerminal
        .getState()
        .print(<Line className="text-fg-muted">Type :q and press Enter to exit Vim</Line>)
    } else {
      return
    }
    event.preventDefault()
  }

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onClick={() => {
          // Click anywhere to type, unless the visitor is selecting text to copy.
          if (!window.getSelection()?.toString()) inputRef.current?.focus()
        }}
        className="min-h-0 flex-1 overflow-y-auto px-5 py-2 font-mono text-[13px] leading-5 text-fg [font-variant-ligatures:none] max-md:px-3 pointer-coarse:text-[14px] pointer-coarse:leading-6"
      >
        <div role="log" aria-label="Terminal output" aria-live="polite">
          {entries.map((entry) => (
            <Entry key={entry.id} entry={entry} />
          ))}
        </div>
        {!busy && (
          <div className="flex">
            {question ? (
              <span className="shrink-0 whitespace-pre text-warning">{question}</span>
            ) : (
              <Prompt cwd={cwd} vim={mode === 'vim'} />
            )}
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value)
                setHistoryIndex(null)
              }}
              onKeyDown={handleKeyDown}
              aria-label="Terminal input"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              className="min-w-0 flex-1 bg-transparent caret-accent outline-none"
            />
          </div>
        )}
      </div>
      {mobile && !question && mode === 'shell' && (
        <div
          role="toolbar"
          aria-label="Command shortcuts"
          className="scrollbar-none flex shrink-0 gap-1.5 overflow-x-auto border-t border-line px-3 py-2"
        >
          {QUICK_COMMANDS.map((command) => (
            <button
              key={command}
              type="button"
              disabled={busy}
              onClick={() => void runCommandLine(command)}
              className="h-9 shrink-0 rounded-full border border-line-strong bg-hover px-3.5 font-mono text-[13px] text-fg-muted active:bg-active"
            >
              {command}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
