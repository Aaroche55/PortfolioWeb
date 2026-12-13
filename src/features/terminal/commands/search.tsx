import { buildQuery, search } from '@/features/search/engine'
import { useSearch } from '@/features/search/state'
import { useLayout } from '@/state/layout'
import { Err, FileLink, Line, Muted } from '../output'
import type { TerminalCommand } from './types'

const MAX_GREP_LINES = 40

export const searchCommands: TerminalCommand[] = [
  {
    name: 'grep',
    summary: 'Search every file for a pattern',
    usage: 'grep [-i] [-w] <pattern>',
    group: 'Search',
    run: async (context) => {
      const flags = context.args.filter((arg) => arg.startsWith('-')).join('')
      const pattern = context.args.filter((arg) => !arg.startsWith('-')).join(' ')
      if (!pattern) {
        context.print(<Err>usage: grep [-i] [-w] &lt;pattern&gt;</Err>)
        return
      }
      const query = buildQuery(pattern, {
        matchCase: !flags.includes('i'),
        wholeWord: flags.includes('w'),
        regex: true,
      })
      if (!query?.regex) {
        context.print(<Err>grep: {query?.error ?? 'invalid pattern'}</Err>)
        return
      }

      const { default: index } = await import('virtual:content/search')
      const results = search(index, query.regex)
      const lines = results.files.flatMap((file) =>
        file.lines.map((match) => ({ path: file.path, ...match })),
      )
      if (lines.length === 0) {
        context.print(<Line className="text-fg-subtle">(no matches)</Line>)
        return
      }

      context.print(
        <div>
          {lines.slice(0, MAX_GREP_LINES).map((match) => {
            const text = match.text.trim()
            const offset = match.text.indexOf(text)
            let cursor = 0
            const parts = match.ranges.flatMap(([from, to], index) => {
              const start = from - offset
              const end = to - offset
              const piece = [
                text.slice(cursor, start),
                <span key={index} className="font-semibold text-error">
                  {text.slice(start, end)}
                </span>,
              ]
              cursor = end
              return piece
            })
            return (
              <Line key={`${match.path}:${match.line}`}>
                <FileLink path={match.path}>{match.path}</FileLink>
                <Muted>:</Muted>
                <span className="text-success">{match.line}</span>
                <Muted>:</Muted> {parts}
                {text.slice(cursor)}
              </Line>
            )
          })}
          {lines.length > MAX_GREP_LINES && (
            <Line className="text-fg-subtle">… and {lines.length - MAX_GREP_LINES} more</Line>
          )}
        </div>,
      )
    },
  },
  {
    name: 'search',
    summary: 'Search in the Search view',
    usage: 'search <text>',
    group: 'Search',
    run: (context) => {
      const text = context.args.join(' ')
      useLayout.getState().openView('search')
      useSearch.getState().setQuery(text)
      context.print(
        <Line>
          {text ? `Searching for "${text}" in the Search view.` : 'Opened the Search view.'}
        </Line>,
      )
    },
  },
]
