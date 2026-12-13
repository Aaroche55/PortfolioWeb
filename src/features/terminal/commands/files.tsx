import { Fragment } from 'react'
import { useLayout } from '@/state/layout'
import { loadFile } from '@/vfs'
import { openPath, revealFolder } from '@/workbench/editor/navigation'
import { childrenOf, displayPath, getNode, HIDDEN_FILE, resolvePath } from '../fs'
import { Listing, Tree } from '../Listing'
import { Cmd, Err, FileLink, Line } from '../output'
import type { TerminalCommand, TerminalContext } from './types'

const EASTER_EGG = [
  'You found the easter egg. 🥚',
  '',
  'Not many people run ls -a on a portfolio.',
  'Curiosity like that deserves a reply: run `contact` to say hello.',
]

/** Resolves an argument to a node, printing the error a shell would if it can't. */
function lookup(context: TerminalContext, command: string, argument: string | undefined) {
  const path = resolvePath(context.cwd, argument ?? '')
  const node = path === null ? undefined : getNode(path)
  if (!node || path === null) {
    context.print(
      <Err>
        {command}: {argument}: No such file or directory
      </Err>,
    )
    return undefined
  }
  return { path, node }
}

export const fileCommands: TerminalCommand[] = [
  {
    name: 'ls',
    summary: 'List the files in a folder',
    usage: 'ls [-a] [folder]',
    group: 'Navigate',
    complete: 'folder',
    run: (context) => {
      const showHidden = context.args.some((arg) => /^-\w*a/.test(arg))
      const target = context.args.find((arg) => !arg.startsWith('-'))
      const found = lookup(context, 'ls', target)
      if (!found) return
      if (found.node.type === 'file') {
        context.print(<Listing nodes={[found.node]} hidden={false} />)
        return
      }
      context.print(
        <Listing nodes={childrenOf(found.path)} hidden={showHidden && found.path === ''} />,
      )
    },
  },
  {
    name: 'cd',
    summary: 'Change folder',
    usage: 'cd [folder]',
    group: 'Navigate',
    complete: 'folder',
    run: (context) => {
      const found = lookup(context, 'cd', context.args[0] ?? '~')
      if (!found) return
      if (found.node.type !== 'folder') {
        context.print(<Err>cd: {context.args[0]}: Not a directory</Err>)
        return
      }
      context.setCwd(found.path)
    },
  },
  {
    name: 'pwd',
    summary: 'Print the current folder',
    group: 'Navigate',
    run: (context) => context.print(<Line>{displayPath(context.cwd)}</Line>),
  },
  {
    name: 'tree',
    summary: 'Show every file and folder',
    group: 'Navigate',
    complete: 'folder',
    run: (context) => {
      const found = lookup(context, 'tree', context.args[0])
      if (!found) return
      context.print(
        <div>
          <Line className="font-semibold text-accent-text">{displayPath(found.path)}</Line>
          <Tree nodes={childrenOf(found.path)} />
        </div>,
      )
    },
  },
  {
    name: 'cat',
    summary: 'Print a file',
    usage: 'cat <file>',
    group: 'Navigate',
    complete: 'path',
    run: async (context) => {
      const argument = context.args[0]
      if (!argument) {
        context.print(<Err>cat: missing file operand</Err>)
        return
      }
      if (resolvePath(context.cwd, argument) === HIDDEN_FILE) {
        context.print(
          <div className="text-warning">
            {EASTER_EGG.map((line, index) => (
              <Line key={index}>{line}</Line>
            ))}
          </div>,
        )
        return
      }
      const found = lookup(context, 'cat', argument)
      if (!found) return
      if (found.node.type === 'folder') {
        context.print(<Err>cat: {argument}: Is a directory</Err>)
        return
      }
      const content = await loadFile(found.path)
      if (!content.source) {
        context.print(
          <Line>
            cat: {argument}: binary file. Try <Cmd>open {argument}</Cmd> instead.
          </Line>,
        )
        return
      }
      context.print(
        <div
          className="whitespace-pre"
          // Trusted HTML, highlighted from the site's own content at build time.
          dangerouslySetInnerHTML={{ __html: content.source.lines.join('\n') }}
        />,
      )
    },
  },
  {
    name: 'open',
    aliases: ['code'],
    summary: 'Open a file in the editor',
    usage: 'open <file>',
    group: 'Navigate',
    complete: 'path',
    run: (context) => {
      const found = lookup(context, 'open', context.args[0] ?? '.')
      if (!found) return
      if (found.node.type === 'folder') {
        revealFolder(found.path || null)
        useLayout.getState().toggleSidebar(true)
        context.print(<Line>Showing {displayPath(found.path)} in the Explorer.</Line>)
        return
      }
      openPath(found.path)
      context.print(
        <Line>
          Opened{' '}
          <Fragment>
            <FileLink path={found.path}>{found.node.name}</FileLink>
          </Fragment>
          .
        </Line>,
      )
    },
  },
]
