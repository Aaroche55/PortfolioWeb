import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type WheelEvent,
} from 'react'
import { executeCommand, getCommand } from '@/app/commands'
import { Icon } from '@/components/Icon'
import { IconButton } from '@/components/IconButton'
import { cx } from '@/lib/cx'
import { formatChord } from '@/lib/keys'
import { selectActiveTab, useEditor, type EditorTab } from '@/state/editor'
import { describeInput } from '@/state/editorInputs'
import { prefetchFile } from '@/vfs'
import { CommandIds } from '../commandIds'
import { EditorIcon } from './EditorIcon'

export function EditorTabs() {
  const tabs = useEditor((state) => state.tabs)
  const activeTab = useEditor(selectActiveTab)
  const stripRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  // Keep the active tab in view, e.g. after opening a file from the Explorer.
  useEffect(() => {
    stripRef.current
      ?.querySelector('[role="tab"][aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeTab?.path])

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    // Let a normal mouse wheel scroll the tab strip sideways.
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX))
      event.currentTarget.scrollLeft += event.deltaY
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    useEditor.getState().cycleTab(event.key === 'ArrowRight' ? 1 : -1)
    requestAnimationFrame(() =>
      stripRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus(),
    )
  }

  function handleDragOver(event: DragEvent<HTMLElement>, index: number) {
    if (!dragging) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    const { left, width } = event.currentTarget.getBoundingClientRect()
    setDropIndex(event.clientX > left + width / 2 ? index + 1 : index)
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    if (dragging && dropIndex !== null) {
      const from = tabs.findIndex((tab) => tab.path === dragging)
      useEditor.getState().moveTab(dragging, from < dropIndex ? dropIndex - 1 : dropIndex)
    }
    endDrag()
  }

  function endDrag() {
    setDragging(null)
    setDropIndex(null)
  }

  return (
    <div className="flex h-[35px] shrink-0 bg-tabs select-none pointer-coarse:h-11">
      <div
        ref={stripRef}
        role="tablist"
        aria-label="Open editors"
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className="scrollbar-none flex min-w-0 flex-1 overflow-x-auto"
      >
        {tabs.map((tab, index) => (
          <Tab
            key={tab.path}
            tab={tab}
            active={tab.path === activeTab?.path}
            dropBefore={dropIndex === index}
            dropAfter={dropIndex === tabs.length && index === tabs.length - 1}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', tab.path)
              setDragging(tab.path)
            }}
            onDragOver={(event) => handleDragOver(event, index)}
            onDrop={handleDrop}
            onDragEnd={endDrag}
          />
        ))}
        <div className="min-w-4 flex-1 border-b border-line" />
      </div>
      {activeTab && <EditorActions tab={activeTab} />}
    </div>
  )
}

interface TabProps {
  tab: EditorTab
  active: boolean
  dropBefore: boolean
  dropAfter: boolean
  onDragStart: (event: DragEvent<HTMLDivElement>) => void
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
  onDragEnd: () => void
}

function Tab({ tab, active, dropBefore, dropAfter, ...dragHandlers }: TabProps) {
  const openFile = useEditor((state) => state.openFile)
  const closeTab = useEditor((state) => state.closeTab)
  const pinTab = useEditor((state) => state.pinTab)
  const file = describeInput(tab.path)
  if (!file) return null

  // The close button is a sibling of the tab, not inside it: a button nested
  // in another interactive element is unreachable for assistive technology.
  return (
    <div
      role="presentation"
      title={file.virtual ? file.title : file.path}
      draggable
      {...dragHandlers}
      onClick={() => openFile(tab.path)}
      onDoubleClick={() => pinTab(tab.path)}
      onMouseDown={(event) => {
        if (event.button === 1) event.preventDefault() // Stop middle-click autoscroll.
      }}
      onAuxClick={(event) => {
        if (event.button === 1) closeTab(tab.path)
      }}
      onPointerEnter={file.virtual ? undefined : () => prefetchFile(tab.path)}
      className={cx(
        'group relative flex h-full shrink-0 cursor-pointer items-center border-r border-r-line pr-1.5',
        'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-accent',
        active
          ? 'bg-tab-active text-fg before:opacity-100'
          : 'border-b border-b-line text-fg-muted before:opacity-0 hover:bg-hover hover:text-fg',
      )}
    >
      {(dropBefore || dropAfter) && (
        <span
          aria-hidden
          className={cx(
            'absolute inset-y-1 z-10 w-0.5 bg-accent',
            dropBefore ? '-left-px' : '-right-px',
          )}
        />
      )}
      <div
        role="tab"
        aria-selected={active}
        aria-keyshortcuts="Delete Alt+W"
        tabIndex={active ? 0 : -1}
        onKeyDown={(event) => {
          if (event.key === 'Delete' || event.key === 'Backspace') closeTab(tab.path)
          if (event.key === 'Enter' || event.key === ' ') openFile(tab.path)
        }}
        className="flex h-full items-center gap-1.5 pr-1.5 pl-3 outline-none focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-focus"
      >
        <EditorIcon path={tab.path} name={file.name} />
        <span className={cx('max-w-[180px] truncate', !tab.pinned && 'pr-0.5 italic')}>
          {file.name}
        </span>
      </div>
      {/* Mouse only: keyboard users close tabs with Delete or Alt+W, and a tab list
          may only contain tabs. */}
      <span
        aria-hidden
        title={`Close (${formatChord('alt+w')})`}
        onClick={(event) => {
          event.stopPropagation()
          closeTab(tab.path)
        }}
        className={cx(
          'flex size-5 items-center justify-center rounded text-fg-muted hover:bg-hover hover:text-fg',
          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 pointer-coarse:hidden',
        )}
      >
        <Icon name="close" size={14} />
      </span>
    </div>
  )
}

function EditorActions({ tab }: { tab: EditorTab }) {
  const file = describeInput(tab.path)
  if (!file) return null
  const { preview, source } = file.capabilities
  const keybinding = getCommand(CommandIds.togglePreview)?.keybinding
  const shortcut = keybinding ? ` (${formatChord(keybinding)})` : ''

  return (
    <div className="flex items-center gap-0.5 border-b border-line px-2">
      {tab.path === 'contact.sh' && (
        <IconButton
          icon="play"
          label="Run contact.sh"
          onClick={() => executeCommand(CommandIds.runContact)}
          className="text-success hover:text-success"
        />
      )}
      {preview && source && (
        <IconButton
          icon={tab.mode === 'preview' ? 'code' : 'open-preview'}
          label={tab.mode === 'preview' ? `Show Source${shortcut}` : `Open Preview${shortcut}`}
          onClick={() => executeCommand(CommandIds.togglePreview)}
        />
      )}
    </div>
  )
}
