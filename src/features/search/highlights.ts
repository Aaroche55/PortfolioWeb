import { useDeferredValue, useEffect, useRef, type RefObject } from 'react'
import { selectSidebarOpen, useLayout } from '@/state/layout'
import { buildQuery } from './engine'
import { useSearch } from './state'

/**
 * Highlights search matches in the open editor with the CSS Custom Highlight
 * API. Nothing in the DOM changes: the browser paints the ranges, so this is
 * cheap and doesn't disturb React or the editor's own markup.
 */

const MATCH = 'search-match'
const CURRENT = 'search-current'

const supported = typeof CSS !== 'undefined' && 'highlights' in CSS

/** Elements whose text counts as one block. Matches never span two blocks. */
const BLOCK_SELECTOR =
  '.line, p, li, h1, h2, h3, h4, h5, h6, td, th, dt, dd, pre, header, a, button'

/** Finds `regex` in the text under `root`, including matches split across elements. */
function findRanges(root: HTMLElement, regex: RegExp, skipSelector?: string): Range[] {
  const nodes: { node: Text; start: number }[] = []
  let text = ''
  let block: Element | null = null

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      skipSelector && node.parentElement?.closest(skipSelector)
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  })
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const nodeBlock = node.parentElement?.closest(BLOCK_SELECTOR) ?? root
    if (nodeBlock !== block) {
      text += '\n' // A separator, so no match crosses from one block into the next.
      block = nodeBlock
    }
    nodes.push({ node, start: text.length })
    text += node.data
  }

  // Maps a position in `text` back to a text node and offset.
  const locate = (position: number, preferEnd: boolean) => {
    let low = 0
    let high = nodes.length - 1
    while (low < high) {
      const mid = (low + high + 1) >> 1
      const midStart = nodes[mid]!.start
      if (midStart < position || (!preferEnd && midStart === position)) low = mid
      else high = mid - 1
    }
    const { node, start } = nodes[low]!
    return { node, offset: Math.min(position - start, node.length) }
  }

  const ranges: Range[] = []
  for (const match of text.matchAll(regex)) {
    if (!match[0] || nodes.length === 0) continue
    const start = locate(match.index, false)
    const end = locate(match.index + match[0].length, true)
    const range = new Range()
    range.setStart(start.node, start.offset)
    range.setEnd(end.node, end.offset)
    ranges.push(range)
  }
  return ranges
}

/** Removes Markdown, JSON and shell syntax, leaving roughly the words a preview shows. */
function plainText(line: string): string {
  return line
    .replace(/^\s*(?:[-*+>#]+|\d+\.)\s*/, '')
    .replace(/^\s*"?[\w-]+"?\s*[:=]\s*/, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`"{}[\],]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

/**
 * A source line doesn't map exactly onto a formatted preview, so choose the
 * preview match whose surrounding block contains the same text as the line.
 */
function bestPreviewRange(ranges: Range[], lineText: string): Range | undefined {
  const words = plainText(lineText)
  const candidates = [words, words.slice(0, 40), words.slice(-40)].filter((part) => part.length > 3)
  return (
    ranges.find((range) => {
      const block = range.startContainer.parentElement?.closest(BLOCK_SELECTOR)
      const blockText = block?.textContent?.replace(/\s+/g, ' ').toLowerCase() ?? ''
      return candidates.some((candidate) => blockText.includes(candidate))
    }) ?? ranges[0]
  )
}

function scrollRangeIntoView(scroller: HTMLElement, range: Range) {
  const target = range.getBoundingClientRect()
  const box = scroller.getBoundingClientRect()
  if (target.top < box.top + 24 || target.bottom > box.bottom - 24) {
    scroller.scrollTop += target.top - box.top - box.height / 3
  }
  if (target.left < box.left + 60 || target.right > box.right - 24) {
    scroller.scrollLeft += target.left - box.left - box.width / 3
  }
}

function clear(name: string) {
  if (supported) CSS.highlights.delete(name)
}

interface HighlightOptions {
  path: string
  kind: 'source' | 'preview'
}

/**
 * Highlights matches for the Search view's query inside `scrollerRef`, while
 * the Search view is open, and scrolls to a result when one is clicked.
 */
export function useSearchHighlights(
  scrollerRef: RefObject<HTMLElement | null>,
  { path, kind }: HighlightOptions,
) {
  const query = useDeferredValue(useSearch((state) => state.query))
  const matchCase = useSearch((state) => state.matchCase)
  const wholeWord = useSearch((state) => state.wholeWord)
  const regexMode = useSearch((state) => state.regex)
  const reveal = useSearch((state) => state.reveal)
  // On smaller screens the drawer closes when a result opens, so the Search view counts as open.
  const searchOpen = useLayout(
    (state) =>
      state.sidebarView === 'search' && (state.viewport !== 'desktop' || selectSidebarOpen(state)),
  )
  const rangesRef = useRef<Range[]>([])

  // Paint every match.
  useEffect(() => {
    const scroller = scrollerRef.current
    const regex = searchOpen
      ? buildQuery(query, { matchCase, wholeWord, regex: regexMode })?.regex
      : undefined
    if (!supported || !scroller || !regex) {
      rangesRef.current = []
      return
    }
    const ranges = findRanges(scroller, regex, kind === 'source' ? '.ln' : undefined)
    rangesRef.current = ranges
    CSS.highlights.set(MATCH, new Highlight(...ranges))
    return () => {
      clear(MATCH)
      clear(CURRENT)
    }
  }, [scrollerRef, kind, query, matchCase, wholeWord, regexMode, searchOpen])

  // Scroll to a clicked result, and mark it as the current match.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!reveal || reveal.path !== path || !scroller) return
    useSearch.getState().consumeReveal()

    let target: Range | undefined
    if (kind === 'source') {
      const line = scroller.querySelector(`.line[data-line="${reveal.line}"]`)
      scroller.querySelector('.line.is-current')?.classList.remove('is-current')
      line?.classList.add('is-current')
      target = rangesRef.current.find((range) => line?.contains(range.startContainer))
      if (!target && line) line.scrollIntoView({ block: 'center' })
    } else {
      target = bestPreviewRange(rangesRef.current, reveal.lineText)
    }
    if (!target) return
    if (supported) CSS.highlights.set(CURRENT, new Highlight(target))
    scrollRangeIntoView(scroller, target)
  }, [scrollerRef, kind, path, reveal])
}
