import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import { cx } from '@/lib/cx'
import { clamp } from '@/lib/math'

interface SashProps {
  /** A vertical sash is a vertical line that resizes horizontally, and vice versa. */
  orientation: 'vertical' | 'horizontal'
  /** The element being resized. During a drag, its size is written straight to its style. */
  targetRef: RefObject<HTMLElement | null>
  /** The committed size in pixels. */
  size: number
  min: number
  /** The largest allowed size, worked out when a drag starts. */
  max: () => number
  /** `1` if dragging right/down makes the target bigger, `-1` if left/up does. */
  direction: 1 | -1
  /** Called once with the final size when a drag or key press ends. */
  onResize: (size: number) => void
  /** If given, dragging well below `min` collapses the target instead. */
  onCollapse?: () => void
  /** Double-click action, usually a reset to the default size. */
  onReset?: () => void
  label: string
  className?: string
}

const KEY_STEP = 10
const KEY_STEP_LARGE = 50

/**
 * A resize handle between two regions, like VS Code's. Dragging does not
 * re-render React: the size is written directly to the target element's
 * style and only committed through `onResize` when the drag ends.
 */
export function Sash({
  orientation,
  targetRef,
  size,
  min,
  max,
  direction,
  onResize,
  onCollapse,
  onReset,
  label,
  className,
}: SashProps) {
  const vertical = orientation === 'vertical'
  const property = vertical ? 'width' : 'height'

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const target = targetRef.current
    if (event.button !== 0 || !target) return
    event.preventDefault()

    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    handle.dataset.active = ''
    document.documentElement.dataset.resizing = orientation

    const axis = vertical ? 'clientX' : 'clientY'
    const start = event[axis]
    const startSize = target.getBoundingClientRect()[property]
    const limit = Math.max(min, max())
    let next = startSize
    let collapsed = false

    const onMove = (moveEvent: globalThis.PointerEvent) => {
      const raw = startSize + (moveEvent[axis] - start) * direction
      collapsed = onCollapse !== undefined && raw < min / 2
      next = collapsed ? 0 : Math.round(clamp(raw, min, limit))
      target.style[property] = `${next}px`
    }

    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onEnd)
      handle.removeEventListener('pointercancel', onEnd)
      delete handle.dataset.active
      delete document.documentElement.dataset.resizing

      if (collapsed) {
        // Restore the last real size so it comes back when re-opened.
        target.style[property] = `${size}px`
        onCollapse?.()
      } else {
        onResize(next)
      }
    }

    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onEnd)
    handle.addEventListener('pointercancel', onEnd)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const grow = vertical ? 'ArrowRight' : 'ArrowDown'
    const shrink = vertical ? 'ArrowLeft' : 'ArrowUp'
    if (event.key !== grow && event.key !== shrink) return
    event.preventDefault()

    const step = (event.shiftKey ? KEY_STEP_LARGE : KEY_STEP) * direction
    const delta = event.key === grow ? step : -step
    onResize(clamp(size + delta, min, Math.max(min, max())))
  }

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={size}
      aria-valuemin={min}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onDoubleClick={onReset}
      className={cx(
        'group absolute z-20 touch-none outline-none',
        vertical ? 'inset-y-0 w-1.5 cursor-ew-resize' : 'inset-x-0 h-1.5 cursor-ns-resize',
        className,
      )}
    >
      {/* The visible line: appears after a short hover, and straight away while dragging or focused. */}
      <div
        className={cx(
          'absolute bg-accent opacity-0 transition-opacity duration-150',
          'group-hover:opacity-100 group-hover:delay-300 group-focus-visible:opacity-100 group-data-active:opacity-100 group-data-active:delay-0',
          vertical
            ? 'inset-y-0 left-1/2 w-0.5 -translate-x-1/2'
            : 'inset-x-0 top-1/2 h-0.5 -translate-y-1/2',
        )}
      />
    </div>
  )
}
