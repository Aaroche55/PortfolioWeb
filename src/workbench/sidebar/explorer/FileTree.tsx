import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import { cx } from '@/lib/cx'
import { useEditor } from '@/state/editor'
import { useExplorer } from '@/state/explorer'
import { fileTree, prefetchFile } from '@/vfs'
import type { TreeNode } from '@/vfs/types'

interface Row {
  node: TreeNode
  depth: number
  parent: string | null
}

const INDENT = 12
const BASE_PADDING = 12

/** The visible rows of the tree, top to bottom, given which folders are expanded. */
function visibleRows(nodes: readonly TreeNode[], expanded: ReadonlySet<string>): Row[] {
  const rows: Row[] = []
  const walk = (children: readonly TreeNode[], depth: number, parent: string | null) => {
    for (const node of children) {
      rows.push({ node, depth, parent })
      if (node.type === 'folder' && expanded.has(node.path))
        walk(node.children, depth + 1, node.path)
    }
  }
  walk(nodes, 0, null)
  return rows
}

function rowId(path: string): string {
  return `explorer-${path.replace(/[^a-zA-Z0-9]+/g, '-')}`
}

/**
 * The file tree, following the WAI-ARIA tree pattern: the tree takes focus as
 * one element and arrow keys move a virtual focus between rows.
 */
export function FileTree() {
  const expandedList = useExplorer((state) => state.expanded)
  const toggleFolder = useExplorer((state) => state.toggleFolder)
  const setFolderOpen = useExplorer((state) => state.setFolderOpen)
  const activePath = useEditor((state) => state.activePath)
  const openFile = useEditor((state) => state.openFile)
  const treeRef = useRef<HTMLDivElement>(null)

  // Keyboard focus follows the active file until the user moves it.
  const [focus, setFocus] = useState<{ path: string; activePath: string | null } | null>(null)
  const focusedPath = focus && focus.activePath === activePath ? focus.path : activePath
  const focusPath = (path: string) => setFocus({ path, activePath })

  const expanded = new Set(expandedList)
  const rows = visibleRows(fileTree, expanded)

  useEffect(() => {
    if (!focusedPath) return
    treeRef.current
      ?.querySelector(`#${CSS.escape(rowId(focusedPath))}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [focusedPath])

  function activate(row: Row, pinned: boolean) {
    if (row.node.type === 'folder') toggleFolder(row.node.path)
    else openFile(row.node.path, { pinned })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = rows.findIndex((row) => row.node.path === focusedPath)
    const row = rows[index]
    const moveTo = (next: number) => {
      const target = rows[Math.max(0, Math.min(rows.length - 1, next))]
      if (target) focusPath(target.node.path)
    }

    switch (event.key) {
      case 'ArrowDown':
        moveTo(index + 1)
        break
      case 'ArrowUp':
        moveTo(index === -1 ? 0 : index - 1)
        break
      case 'Home':
        moveTo(0)
        break
      case 'End':
        moveTo(rows.length - 1)
        break
      case 'ArrowRight':
        if (row?.node.type !== 'folder') return
        if (expanded.has(row.node.path)) moveTo(index + 1)
        else setFolderOpen(row.node.path, true)
        break
      case 'ArrowLeft':
        if (!row) return
        if (row.node.type === 'folder' && expanded.has(row.node.path)) {
          setFolderOpen(row.node.path, false)
        } else if (row.parent) {
          focusPath(row.parent)
        }
        break
      case 'Enter':
        if (row) activate(row, true)
        break
      case ' ':
        if (row) activate(row, false)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div
      ref={treeRef}
      role="tree"
      aria-label="Portfolio files"
      aria-activedescendant={
        focusedPath && rows.some((row) => row.node.path === focusedPath)
          ? rowId(focusedPath)
          : undefined
      }
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="group/tree pb-2 outline-none"
    >
      {rows.map((row) => {
        const { node, depth } = row
        const isFolder = node.type === 'folder'
        const isOpen = isFolder && expanded.has(node.path)
        const isActive = !isFolder && node.path === activePath

        return (
          <div
            key={node.path}
            id={rowId(node.path)}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={isFolder ? isOpen : undefined}
            aria-selected={isActive}
            data-focused={node.path === focusedPath || undefined}
            onClick={() => {
              focusPath(node.path)
              activate(row, false)
            }}
            onDoubleClick={() => {
              if (!isFolder) openFile(node.path, { pinned: true })
            }}
            onPointerEnter={isFolder ? undefined : () => prefetchFile(node.path)}
            style={{ paddingLeft: BASE_PADDING + depth * INDENT }}
            className={cx(
              'relative flex h-[22px] cursor-pointer items-center gap-1.5 pr-3 select-none pointer-coarse:h-10',
              '-outline-offset-1 outline-focus group-focus-visible/tree:data-focused:outline',
              isActive ? 'bg-active text-fg' : 'text-fg-muted hover:bg-hover hover:text-fg',
            )}
          >
            {Array.from({ length: depth }, (_, level) => (
              <span
                key={level}
                aria-hidden
                className="absolute inset-y-0 w-px bg-line"
                style={{ left: BASE_PADDING + level * INDENT + 7 }}
              />
            ))}
            {isFolder ? (
              <>
                <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} className="shrink-0" />
                <Icon
                  name={isOpen ? 'folder-opened' : 'folder'}
                  className="shrink-0 text-fg-subtle"
                />
              </>
            ) : (
              <>
                <span className="w-4 shrink-0" aria-hidden />
                <FileIcon name={node.name} />
              </>
            )}
            <span className="truncate">{node.name}</span>
          </div>
        )
      })}
    </div>
  )
}
