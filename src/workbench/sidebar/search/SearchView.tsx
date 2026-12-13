import { useDeferredValue, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import caseSensitive from '@vscode/codicons/src/icons/case-sensitive.svg?codicon'
import clearAll from '@vscode/codicons/src/icons/clear-all.svg?codicon'
import regexIcon from '@vscode/codicons/src/icons/regex.svg?codicon'
import wholeWordIcon from '@vscode/codicons/src/icons/whole-word.svg?codicon'
import searchIndex from 'virtual:content/search'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import { IconButton } from '@/components/IconButton'
import type { IconData } from '@/components/icons'
import { buildQuery, search, type LineMatch } from '@/features/search/engine'
import { useSearch, type SearchOptions } from '@/features/search/state'
import { cx } from '@/lib/cx'
import { useEditor } from '@/state/editor'
import { getFile } from '@/vfs'
import { ViewHeader } from '../ViewHeader'

const SUGGESTIONS = ['Python', 'reinforcement learning', 'React', 'robotics']

export function SearchView() {
  const query = useSearch((state) => state.query)
  const matchCase = useSearch((state) => state.matchCase)
  const wholeWord = useSearch((state) => state.wholeWord)
  const regex = useSearch((state) => state.regex)
  const collapsed = useSearch((state) => state.collapsed)
  const focusRequest = useSearch((state) => state.focusRequest)
  const { setQuery, toggleOption, toggleCollapsed, setAllCollapsed, clear } = useSearch.getState()
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<string | null>(null)

  // Typing stays responsive: results catch up with the latest query when React is idle.
  const deferredQuery = useDeferredValue(query)
  const built = buildQuery(deferredQuery, { matchCase, wholeWord, regex })
  const results = built?.regex ? search(searchIndex, built.regex) : null

  // Focus the box when the view opens, and when ⇧⌘F asks for it again.
  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [focusRequest])

  function openResult(path: string, match: LineMatch) {
    setSelected(`${path}:${match.line}`)
    useEditor.getState().openFile(path)
    useSearch.getState().requestReveal({ path, line: match.line, lineText: match.text })
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') setQuery('')
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      resultsRef.current?.querySelector<HTMLElement>('[data-result]')?.focus()
    }
  }

  function handleResultsKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = [...(resultsRef.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])]
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next = index + (event.key === 'ArrowDown' ? 1 : -1)
    if (next < 0) inputRef.current?.focus()
    else items[Math.min(next, items.length - 1)]?.focus()
  }

  return (
    <>
      <ViewHeader title="Search">
        <IconButton
          icon={clearAll}
          label="Clear Search Results"
          disabled={!query}
          onClick={clear}
        />
        <IconButton
          icon="collapse-all"
          label="Collapse All"
          disabled={!results?.files.length}
          onClick={() => setAllCollapsed(results?.files.map((file) => file.path) ?? [])}
        />
      </ViewHeader>

      <div className="shrink-0 px-3 pb-2">
        <div
          className={cx(
            'flex items-center rounded-md border bg-input pr-1 transition-colors duration-100',
            built?.error ? 'border-error' : 'border-line focus-within:border-focus',
          )}
        >
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search"
            aria-label="Search portfolio"
            spellCheck={false}
            autoComplete="off"
            className="h-[26px] min-w-0 flex-1 bg-transparent px-2 text-fg outline-none placeholder:text-fg-subtle"
          />
          <OptionToggle
            option="matchCase"
            icon={caseSensitive}
            label="Match Case"
            active={matchCase}
            onToggle={toggleOption}
          />
          <OptionToggle
            option="wholeWord"
            icon={wholeWordIcon}
            label="Match Whole Word"
            active={wholeWord}
            onToggle={toggleOption}
          />
          <OptionToggle
            option="regex"
            icon={regexIcon}
            label="Use Regular Expression"
            active={regex}
            onToggle={toggleOption}
          />
        </div>
        {built?.error && (
          <p
            role="alert"
            className="mt-1 rounded-b-md border border-t-0 border-error bg-error/10 px-2 py-1 text-[12px] text-fg"
          >
            {built.error}
          </p>
        )}
      </div>

      <div
        ref={resultsRef}
        onKeyDown={handleResultsKeyDown}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2"
      >
        {!query && <Suggestions onPick={setQuery} />}

        {results && (
          <p className="px-5 pb-1.5 text-[12px] text-fg-subtle" aria-live="polite">
            {results.matchCount === 0
              ? 'No results found.'
              : `${results.matchCount} ${results.matchCount === 1 ? 'result' : 'results'} in ${results.files.length} ${results.files.length === 1 ? 'file' : 'files'}`}
          </p>
        )}

        <ul aria-label="Search results">
          {results?.files.map((fileResult) => {
            const file = getFile(fileResult.path)
            if (!file) return null
            const isOpen = !collapsed.includes(file.path)
            return (
              <li key={file.path}>
                <button
                  type="button"
                  data-result
                  aria-expanded={isOpen}
                  onClick={() => toggleCollapsed(file.path)}
                  className="flex h-[22px] w-full items-center gap-1.5 pr-3 pl-2 text-left outline-none hover:bg-hover focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-focus pointer-coarse:h-10"
                >
                  <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} className="shrink-0" />
                  <FileIcon name={file.name} />
                  <span className="truncate text-fg">{file.name}</span>
                  {file.dir && (
                    <span className="truncate text-[11.5px] text-fg-subtle">{file.dir}</span>
                  )}
                  <span className="ml-auto shrink-0 rounded-full bg-hover px-1.5 text-[10.5px] leading-4 font-medium text-fg-muted">
                    {fileResult.matchCount}
                  </span>
                </button>
                {isOpen && (
                  <ul>
                    {fileResult.lines.map((match) => (
                      <li key={match.line}>
                        <button
                          type="button"
                          data-result
                          title={match.text.trim()}
                          onClick={() => openResult(file.path, match)}
                          className={cx(
                            'flex h-[22px] w-full items-center pr-3 pl-[38px] text-left whitespace-pre text-fg-muted outline-none focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-focus pointer-coarse:h-10',
                            selected === `${file.path}:${match.line}`
                              ? 'bg-active text-fg'
                              : 'hover:bg-hover',
                          )}
                        >
                          <span className="truncate">
                            <MatchPreview match={match} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}

interface OptionToggleProps {
  option: keyof SearchOptions
  icon: IconData
  label: string
  active: boolean
  onToggle: (option: keyof SearchOptions) => void
}

function OptionToggle({ option, icon, label, active, onToggle }: OptionToggleProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={() => onToggle(option)}
      className={cx(
        'flex size-[20px] shrink-0 items-center justify-center rounded-[4px] transition-colors duration-100',
        active
          ? 'bg-accent/25 text-fg outline outline-accent/60'
          : 'text-fg-subtle hover:bg-hover hover:text-fg',
      )}
    >
      <Icon name={icon} />
    </button>
  )
}

/** A result line, trimmed to show the match with a little context, and the match highlighted. */
function MatchPreview({ match }: { match: LineMatch }) {
  const indent = match.text.length - match.text.trimStart().length
  const firstStart = match.ranges[0]?.[0] ?? indent
  // Keep some text before the first match, but not so much that the match is cut off.
  const start = firstStart - indent > 14 ? firstStart - 8 : indent
  const text = match.text.slice(start)

  const parts: { text: string; match: boolean }[] = []
  let cursor = 0
  for (const [from, to] of match.ranges) {
    const a = Math.max(from - start, 0)
    const b = to - start
    if (b <= 0) continue
    if (a > cursor) parts.push({ text: text.slice(cursor, a), match: false })
    parts.push({ text: text.slice(a, b), match: true })
    cursor = b
  }
  parts.push({ text: text.slice(cursor), match: false })

  return (
    <>
      {start > indent && '…'}
      {parts.map((part, index) =>
        part.match ? (
          <mark key={index} className="rounded-[2px] bg-warning/30 text-fg">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  )
}

function Suggestions({ onPick }: { onPick: (query: string) => void }) {
  return (
    <div className="px-5 pt-1 text-[12px] text-fg-subtle">
      <p className="mb-2">Search every file in the portfolio. Try:</p>
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onPick(suggestion)}
            className="rounded-md border border-line bg-hover px-2 py-0.5 font-mono text-[11.5px] text-fg-muted transition-colors duration-100 hover:border-line-strong hover:text-fg"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}
