import timeline from 'virtual:content/timeline'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import { cx } from '@/lib/cx'
import type { TimelineCommit } from '@/vfs/types'
import { openPath } from '../../editor/navigation'
import { ViewHeader } from '../ViewHeader'
import { ViewSection } from '../ViewSection'

const STATUS_STYLES = {
  M: { label: 'Modified', className: 'text-warning' },
  A: { label: 'Added', className: 'text-success' },
} as const

/** Dot colours in the graph, one per kind of commit. */
const KIND_STYLES: Record<TimelineCommit['kind'], { label: string; dot: string }> = {
  experience: { label: 'Role', dot: 'bg-accent border-accent' },
  project: { label: 'Project', dot: 'bg-sidebar border-info' },
  education: { label: 'Education', dot: 'bg-success border-success' },
}

/** The career as version control: work in progress as changes, history as a commit graph. */
export function SourceControlView() {
  const { commits, changes } = timeline

  return (
    <>
      <ViewHeader title="Source Control" />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-3">
        <ViewSection title="Changes" count={changes.length}>
          <ul className="pb-2">
            {changes.map((change) => {
              const status = STATUS_STYLES[change.status]
              return (
                <li key={change.label}>
                  <button
                    type="button"
                    onClick={() => openPath(change.path)}
                    title={`${change.label}: ${change.detail} (${status.label})`}
                    className="flex h-[22px] w-full items-center gap-1.5 pr-3 pl-5 text-left hover:bg-hover"
                  >
                    <FileIcon name={change.label} />
                    <span className="shrink-0 text-fg">{change.label}</span>
                    <span className="truncate text-[11.5px] text-fg-subtle">{change.detail}</span>
                    <span
                      className={cx(
                        'ml-auto shrink-0 pl-2 font-mono text-[12px] font-semibold',
                        status.className,
                      )}
                      aria-label={status.label}
                    >
                      {change.status}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </ViewSection>

        <ViewSection title="Graph" count={commits.length}>
          <ol aria-label="Career history, newest first">
            {commits.map((commit, index) => (
              <CommitRow
                key={commit.hash}
                commit={commit}
                isHead={index === 0}
                isFirst={index === 0}
                isLast={index === commits.length - 1}
              />
            ))}
          </ol>
        </ViewSection>
      </div>
    </>
  )
}

interface CommitRowProps {
  commit: TimelineCommit
  isHead: boolean
  isFirst: boolean
  isLast: boolean
}

function CommitRow({ commit, isHead, isFirst, isLast }: CommitRowProps) {
  const kind = KIND_STYLES[commit.kind]
  // "feat(dell): join Dell…" → type "feat(dell)" and subject "join Dell…"
  const [, type = '', subject = commit.message] = /^([\w()-]+):\s*(.*)$/.exec(commit.message) ?? []

  return (
    <li>
      <button
        type="button"
        onClick={() => openPath(commit.path)}
        title={`${commit.message}\n${kind.label} · ${commit.dateLabel} · ${commit.hash}`}
        className="group flex w-full items-stretch gap-2 pr-3 pl-3 text-left hover:bg-hover"
      >
        {/* The graph: a line through every commit, with a dot for this one. */}
        <span className="relative w-4 shrink-0" aria-hidden>
          <span
            className={cx(
              'absolute left-1/2 w-0.5 -translate-x-1/2 bg-line-strong',
              isFirst ? 'top-1/2' : 'top-0',
              isLast ? 'bottom-1/2' : 'bottom-0',
            )}
          />
          <span
            className={cx(
              'absolute top-1/2 left-1/2 size-[9px] -translate-1/2 rounded-full border-2',
              kind.dot,
              isHead && 'ring-2 ring-accent/35',
            )}
          />
        </span>

        <span className="min-w-0 flex-1 py-1.5">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-fg">
              <span className="text-fg-subtle">{type}: </span>
              {subject}
            </span>
            {isHead && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-accent/15 px-1.5 text-[10.5px] leading-4 font-medium text-accent-text">
                <Icon name="git-branch" size={11} />
                main
              </span>
            )}
          </span>
          <span className="flex items-center gap-1.5 text-[11.5px] text-fg-subtle">
            <span className="font-mono text-accent-text/80">{commit.hash}</span>
            <span aria-hidden>·</span>
            <span className="truncate">{commit.dateLabel}</span>
          </span>
        </span>
      </button>
    </li>
  )
}
