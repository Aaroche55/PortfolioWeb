import type { ReactNode } from 'react'
import type { TreeNode } from '@/vfs/types'
import { HIDDEN_FILE } from './fs'
import { FileLink, Line, Muted } from './output'

/** `ls` output: names in a row, folders in bold, files clickable. */
export function Listing({ nodes, hidden }: { nodes: TreeNode[]; hidden: boolean }) {
  return (
    <Line>
      {hidden && <span className="mr-4 text-fg-subtle">{HIDDEN_FILE}</span>}
      {nodes.map((node) => (
        <span key={node.path} className="mr-4 inline-block">
          {node.type === 'folder' ? (
            <span className="font-semibold text-accent-text">{node.name}/</span>
          ) : (
            <FileLink path={node.path}>{node.name}</FileLink>
          )}
        </span>
      ))}
    </Line>
  )
}

function treeLines(nodes: readonly TreeNode[], prefix = ''): ReactNode[] {
  return nodes.flatMap((node, index) => {
    const last = index === nodes.length - 1
    const branch = `${prefix}${last ? '└── ' : '├── '}`
    const line = (
      <Line key={node.path}>
        <Muted>{branch}</Muted>
        {node.type === 'folder' ? (
          <span className="font-semibold text-accent-text">{node.name}/</span>
        ) : (
          <FileLink path={node.path}>{node.name}</FileLink>
        )}
      </Line>
    )
    return node.type === 'folder'
      ? [line, ...treeLines(node.children, `${prefix}${last ? '    ' : '│   '}`)]
      : [line]
  })
}

/** `tree` output: every file and folder under a folder. */
export function Tree({ nodes }: { nodes: readonly TreeNode[] }) {
  return <>{treeLines(nodes)}</>
}
