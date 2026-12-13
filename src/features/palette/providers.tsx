import type { ReactNode } from 'react'
import { executeCommand, getCommands } from '@/app/commands'
import { FileIcon } from '@/components/FileIcon'
import { useSearch } from '@/features/search/state'
import { useEditor } from '@/state/editor'
import { useTheme } from '@/state/theme'
import { THEMES } from '@/themes/registry'
import { allFiles, fileCapabilities, getFile, peekFile } from '@/vfs'
import { fuzzyMatch } from './fuzzy'
import { usePalette, type PickerKind } from './state'

export interface QuickItem {
  id: string
  label: string
  labelMatches?: readonly number[]
  description?: string
  descriptionMatches?: readonly number[]
  icon?: ReactNode
  keybinding?: string
  /** A heading shown above this item, e.g. "recently opened". */
  group?: string
  /** Runs when the item is chosen. The palette closes first. */
  run?: () => void
  /** Instead of running, replace the input with this (used by the help list). */
  fill?: string
  /** Runs when the item becomes active, e.g. to preview a theme. */
  preview?: () => void
}

export interface QuickResult {
  items: QuickItem[]
  placeholder: string
  /** Shown above the list, e.g. to explain an empty result. */
  message?: string
  /** Which item is active when the list first appears. */
  initialIndex?: number
}

export const PREFIXES = {
  commands: '>',
  line: ':',
  help: '?',
} as const

export function getQuickResult(picker: PickerKind, value: string): QuickResult {
  if (picker === 'theme') return themeItems(value)
  if (value.startsWith(PREFIXES.commands)) return commandItems(value.slice(1).trim())
  if (value.startsWith(PREFIXES.line)) return lineItems(value.slice(1).trim())
  if (value.startsWith(PREFIXES.help)) return helpItems()
  return fileItems(value.trim())
}

function fileItems(query: string): QuickResult {
  const placeholder = 'Search files by name (type > for commands, : to go to a line, ? for help)'
  const fileItem = (path: string, extra: Partial<QuickItem> = {}): QuickItem => {
    const file = getFile(path)!
    return {
      id: `file:${path}`,
      label: file.name,
      description: file.dir || undefined,
      icon: <FileIcon name={file.name} />,
      run: () => useEditor.getState().openFile(path, { pinned: true }),
      ...extra,
    }
  }

  if (!query) {
    const recent = useEditor.getState().recent.filter((path) => getFile(path))
    const others = allFiles.filter((file) => !recent.includes(file.path))
    return {
      placeholder,
      items: [
        ...recent.map((path, index) =>
          fileItem(path, { group: index === 0 ? 'recently opened' : undefined }),
        ),
        ...others.map((file, index) =>
          fileItem(file.path, { group: index === 0 && recent.length ? 'files' : undefined }),
        ),
      ],
    }
  }

  interface ScoredFile {
    file: (typeof allFiles)[number]
    score: number
    labelMatches?: number[]
    descriptionMatches?: number[]
  }
  const scored = allFiles.flatMap((file): ScoredFile[] => {
    // Matching the name counts for more than matching anywhere in the path.
    const byName = fuzzyMatch(query, file.name)
    if (byName) return [{ file, score: byName.score + 100, labelMatches: byName.matches }]
    const byPath = fuzzyMatch(query, file.path)
    if (!byPath) return []
    const nameStart = file.path.length - file.name.length
    return [
      {
        file,
        score: byPath.score,
        labelMatches: byPath.matches.filter((i) => i >= nameStart).map((i) => i - nameStart),
        descriptionMatches: byPath.matches.filter((i) => i < file.dir.length),
      },
    ]
  })
  scored.sort((a, b) => b.score - a.score)

  return {
    placeholder,
    message: scored.length ? undefined : 'No matching files.',
    items: scored.map(({ file, labelMatches, descriptionMatches }) =>
      fileItem(file.path, { labelMatches, descriptionMatches }),
    ),
  }
}

function commandItems(query: string): QuickResult {
  const placeholder = 'Type the name of a command to run'
  const { recentCommands, recordCommand } = usePalette.getState()
  const commands = getCommands().filter((command) => command.id !== 'workbench.showCommands')

  const toItem = (
    command: (typeof commands)[number],
    extra: Partial<QuickItem> = {},
  ): QuickItem => ({
    id: `command:${command.id}`,
    label: command.category ? `${command.category}: ${command.title}` : command.title,
    keybinding: command.keybinding,
    run: () => {
      recordCommand(command.id)
      executeCommand(command.id)
    },
    ...extra,
  })

  if (!query) {
    const recent = recentCommands.flatMap((id) => commands.filter((command) => command.id === id))
    const others = commands
      .filter((command) => !recentCommands.includes(command.id))
      .sort((a, b) => toItem(a).label.localeCompare(toItem(b).label))
    return {
      placeholder,
      items: [
        ...recent.map((command, i) =>
          toItem(command, { group: i === 0 ? 'recently used' : undefined }),
        ),
        ...others.map((command, i) =>
          toItem(command, { group: i === 0 && recent.length ? 'other commands' : undefined }),
        ),
      ],
    }
  }

  const scored = commands.flatMap((command) => {
    const item = toItem(command)
    const match = fuzzyMatch(query, item.label)
    return match ? [{ item: { ...item, labelMatches: match.matches }, score: match.score }] : []
  })
  scored.sort((a, b) => b.score - a.score)
  return {
    placeholder,
    message: scored.length ? undefined : 'No matching commands.',
    items: scored.map(({ item }) => item),
  }
}

function lineItems(query: string): QuickResult {
  const placeholder = 'Type a line number to go to'
  const { activePath } = useEditor.getState()
  const file = activePath ? getFile(activePath) : undefined
  const lineCount = activePath ? peekFile(activePath)?.source?.lines.length : undefined

  if (!file || !fileCapabilities(file).source || !lineCount) {
    return { placeholder, items: [], message: 'Open a text file to go to a line.' }
  }

  const line = Number.parseInt(query, 10)
  if (!query || Number.isNaN(line)) {
    return {
      placeholder,
      items: [],
      message: `Type a line number between 1 and ${lineCount} to go to in ${file.name}.`,
    }
  }

  const target = Math.min(Math.max(line, 1), lineCount)
  return {
    placeholder,
    items: [
      {
        id: `line:${target}`,
        label: `Go to line ${target}`,
        description: file.name,
        run: () => {
          useEditor.getState().openFile(file.path, { mode: 'source' })
          useSearch.getState().requestReveal({ path: file.path, line: target, lineText: '' })
        },
      },
    ],
  }
}

function themeItems(query: string): QuickResult {
  const { themeId, setTheme, previewTheme } = useTheme.getState()
  const items = THEMES.flatMap((theme) => {
    const match = fuzzyMatch(query, theme.label)
    if (!match) return []
    return [
      {
        id: `theme:${theme.id}`,
        label: theme.label,
        labelMatches: match.matches,
        description: theme.id === themeId ? `${theme.kind} · current` : theme.kind,
        icon: (
          <span
            aria-hidden
            className="size-3.5 shrink-0 rounded-full border border-line-strong"
            style={{ background: theme.chrome }}
          />
        ),
        preview: () => previewTheme(theme.id),
        run: () => setTheme(theme.id),
      },
    ]
  })
  return {
    placeholder: 'Select Color Theme (use ↑↓ to preview)',
    items,
    initialIndex: Math.max(
      0,
      items.findIndex((item) => item.id === `theme:${themeId}`),
    ),
    message: items.length ? undefined : 'No matching themes.',
  }
}

function helpItems(): QuickResult {
  return {
    placeholder: 'Choose what to do',
    items: [
      { id: 'help:files', label: '…', description: 'Go to File', fill: '' },
      {
        id: 'help:commands',
        label: PREFIXES.commands,
        description: 'Show and Run Commands',
        fill: PREFIXES.commands,
      },
      { id: 'help:line', label: PREFIXES.line, description: 'Go to Line', fill: PREFIXES.line },
      { id: 'help:help', label: PREFIXES.help, description: 'Help', fill: PREFIXES.help },
    ],
  }
}
