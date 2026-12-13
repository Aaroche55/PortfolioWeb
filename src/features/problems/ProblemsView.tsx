import { useState } from 'react'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import type { IconName } from '@/components/icons'
import { useSearch } from '@/features/search/state'
import { cx } from '@/lib/cx'
import { useEditor } from '@/state/editor'
import { getFile } from '@/vfs'
import type { Problem } from '@/vfs/types'
import { useProblems } from './useProblems'

const SEVERITY: Record<Problem['severity'], { icon: IconName; className: string; label: string }> =
  {
    error: { icon: 'error', className: 'text-error', label: 'Error' },
    warning: { icon: 'warning', className: 'text-warning', label: 'Warning' },
    info: { icon: 'info', className: 'text-info', label: 'Info' },
  }

const NO_FILE = 'workspace'

/** Opens the file a problem is about, in the source view at its line. */
function revealProblem(problem: Problem) {
  if (!problem.path || !getFile(problem.path)) return
  useEditor.getState().openFile(problem.path, { mode: 'source', pinned: true })
  if (problem.line) {
    useSearch.getState().requestReveal({ path: problem.path, line: problem.line, lineText: '' })
  }
}

/** The Problems panel, grouped by file, like the editor's own. */
export function ProblemsView() {
  const problems = useProblems()
  const [collapsed, setCollapsed] = useState<string[]>([])

  const groups = new Map<string, Problem[]>()
  for (const problem of problems) {
    const key = problem.path ?? NO_FILE
    groups.set(key, [...(groups.get(key) ?? []), problem])
  }

  if (problems.length === 0) {
    return <p className="px-5 py-2 text-[12.5px] text-fg-subtle">No problems have been detected.</p>
  }

  return (
    <ul className="h-full overflow-y-auto py-1 text-[13px]" aria-label="Problems">
      {[...groups].map(([key, items]) => {
        const file = key === NO_FILE ? undefined : getFile(key)
        const open = !collapsed.includes(key)
        return (
          <li key={key}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() =>
                setCollapsed((value) =>
                  open ? [...value, key] : value.filter((item) => item !== key),
                )
              }
              className="flex h-[22px] w-full items-center gap-1.5 px-3 text-left hover:bg-hover"
            >
              <Icon name={open ? 'chevron-down' : 'chevron-right'} className="shrink-0" />
              {file ? <FileIcon name={file.name} /> : <Icon name="files" className="shrink-0" />}
              <span className="text-fg">{file?.name ?? 'Workspace'}</span>
              {file?.dir && <span className="text-[12px] text-fg-subtle">{file.dir}</span>}
              <span className="ml-1 rounded-full bg-hover px-1.5 text-[10.5px] leading-4 font-medium text-fg-muted">
                {items.length}
              </span>
            </button>
            {open && (
              <ul>
                {items.map((problem) => {
                  const severity = SEVERITY[problem.severity]
                  return (
                    <li key={`${problem.code}:${problem.message}`}>
                      <button
                        type="button"
                        onClick={() => revealProblem(problem)}
                        disabled={!problem.path}
                        className={cx(
                          'flex min-h-[22px] w-full items-center gap-2 py-0.5 pr-4 pl-[42px] text-left',
                          problem.path && 'hover:bg-hover',
                        )}
                      >
                        <Icon
                          name={severity.icon}
                          label={severity.label}
                          className={cx('shrink-0', severity.className)}
                        />
                        <span className="text-fg">{problem.message}</span>
                        <span className="shrink-0 text-fg-subtle">career-lint({problem.code})</span>
                        {problem.line && (
                          <span className="shrink-0 text-fg-subtle">[Ln {problem.line}]</span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )
}
