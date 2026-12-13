import { useLayoutEffect, useRef } from 'react'
import { cx } from '@/lib/cx'
import { useOutput, type OutputLevel } from './state'

const LEVEL_CLASS: Record<OutputLevel, string> = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
}

/** The Output panel: a timestamped log of what the site has done. */
export function OutputView() {
  const lines = useOutput((state) => state.lines)
  const scrollRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scroller = scrollRef.current
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }, [lines])

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-label="Output"
      className="h-full overflow-y-auto px-5 py-2 font-mono text-[12.5px] leading-5"
    >
      {lines.length === 0 && <p className="text-fg-subtle">Nothing has been logged yet.</p>}
      {lines.map((line) => (
        <div key={line.id} className="whitespace-pre-wrap">
          <span className="text-fg-subtle">[{line.time}]</span>{' '}
          <span className={cx('font-medium', LEVEL_CLASS[line.level])}>[{line.level}]</span>{' '}
          <span className="text-accent-text">{line.channel}</span>
          <span className="text-fg-subtle">:</span> <span className="text-fg">{line.text}</span>
        </div>
      ))}
    </div>
  )
}
