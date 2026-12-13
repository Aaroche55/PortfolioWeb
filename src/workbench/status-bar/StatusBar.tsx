import type { ReactNode } from 'react'
import { executeCommand } from '@/app/commands'
import { countBySeverity, useProblems } from '@/features/problems/useProblems'
import { Icon } from '@/components/Icon'
import type { IconName } from '@/components/icons'
import { cx } from '@/lib/cx'
import { useCursor } from '@/state/cursor'
import { selectActiveTab, useEditor } from '@/state/editor'
import { describeInput } from '@/state/editorInputs'
import { useTheme } from '@/state/theme'
import { getTheme } from '@/themes/registry'
import { CommandIds } from '../commandIds'

export function StatusBar() {
  const themeId = useTheme((state) => state.themeId)

  return (
    <footer className="scrollbar-none flex h-6 shrink-0 items-stretch justify-between overflow-x-auto border-t border-line bg-statusbar text-[12px] whitespace-nowrap text-fg-statusbar select-none pointer-coarse:h-8">
      <div className="flex items-stretch">
        <StatusItem
          icon="code"
          title="aaronroche.ie"
          className="bg-accent px-3 text-on-accent hover:bg-accent-strong"
        />
        <StatusItem icon="git-branch" title="Current branch">
          main
        </StatusItem>
        <StatusItem icon="check" iconClassName="text-success" title="Available for opportunities">
          open to work
        </StatusItem>
        <ProblemCounts />
      </div>

      <div className="flex items-stretch">
        <span className="flex items-stretch max-md:hidden">
          <EditorStatus />
        </span>
        <StatusItem
          icon="terminal"
          title="Toggle Terminal"
          onClick={() => executeCommand(CommandIds.toggleTerminal)}
          className="px-3 md:hidden"
        />
        <StatusItem
          icon="paintcan"
          title="Change color theme"
          onClick={() => executeCommand(CommandIds.selectTheme)}
        >
          <span className="max-sm:hidden">{getTheme(themeId).label}</span>
        </StatusItem>
        <StatusItem icon="bell" title="No notifications" className="max-md:hidden" />
      </div>
    </footer>
  )
}

function ProblemCounts() {
  const { errors, warnings } = countBySeverity(useProblems())
  return (
    <button
      type="button"
      title={`${errors} errors, ${warnings} warnings`}
      onClick={() => executeCommand(CommandIds.showProblems)}
      className="flex items-center gap-1.5 px-2 transition-colors duration-100 hover:bg-hover hover:text-fg"
    >
      <Icon name="error" size={14} />
      {errors}
      <Icon name="warning" size={14} className="ml-1" />
      {warnings}
    </button>
  )
}

/** Details of the active file: cursor position or preview mode, and language. */
function EditorStatus() {
  const tab = useEditor(selectActiveTab)
  const position = useCursor((state) => state.position)
  const file = tab && describeInput(tab.path)
  if (!tab || !file || file.virtual) return null

  return (
    <>
      {tab.mode === 'preview' ? (
        <StatusItem
          icon="open-preview"
          title="Show Source"
          onClick={() => executeCommand(CommandIds.togglePreview)}
        >
          Preview
        </StatusItem>
      ) : (
        position && (
          <StatusItem title="Cursor position">
            Ln {position.line}, Col {position.column}
          </StatusItem>
        )
      )}
      <StatusItem title="Language mode">{file.language}</StatusItem>
    </>
  )
}

interface StatusItemProps {
  icon?: IconName
  title: string
  children?: ReactNode
  onClick?: () => void
  className?: string
  iconClassName?: string
}

function StatusItem({ icon, title, children, onClick, className, iconClassName }: StatusItemProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={children ? undefined : title}
      onClick={onClick}
      className={cx(
        'flex shrink-0 items-center gap-1.5 px-2 transition-colors duration-100 hover:bg-hover hover:text-fg',
        className,
      )}
    >
      {icon && <Icon name={icon} size={14} className={iconClassName} />}
      {children}
    </button>
  )
}
