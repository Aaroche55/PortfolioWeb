import { useEffect, type RefObject } from 'react'

interface SwipeOptions {
  /** Called with -1 for a swipe left and 1 for a swipe right. */
  onSwipe: (direction: -1 | 1, startX: number) => void
  enabled?: boolean
}

const MIN_DISTANCE = 70
const MAX_DURATION = 600

/** True if the touch started inside something that scrolls sideways, like a wide table. */
function startsInHorizontalScroller(target: EventTarget | null, root: HTMLElement): boolean {
  for (
    let element = target as HTMLElement | null;
    element && element !== root;
    element = element.parentElement
  ) {
    if (element.scrollWidth > element.clientWidth + 1) {
      const overflow = getComputedStyle(element).overflowX
      if (overflow === 'auto' || overflow === 'scroll') return true
    }
  }
  return false
}

/**
 * Detects a quick, mostly horizontal swipe. Listeners are passive, so
 * vertical scrolling is never delayed.
 */
export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  { onSwipe, enabled = true }: SwipeOptions,
) {
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    let start: { x: number; y: number; time: number } | null = null

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      start =
        event.touches.length === 1 && touch && !startsInHorizontalScroller(event.target, element)
          ? { x: touch.clientX, y: touch.clientY, time: event.timeStamp }
          : null
    }
    const onTouchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      if (!start || !touch) return
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      const quick = event.timeStamp - start.time < MAX_DURATION
      if (quick && Math.abs(dx) > MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2) {
        onSwipe(dx < 0 ? -1 : 1, start.x)
      }
      start = null
    }

    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchend', onTouchEnd)
    }
  }, [ref, onSwipe, enabled])
}
