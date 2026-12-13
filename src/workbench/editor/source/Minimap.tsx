import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { useTheme } from '@/state/theme'
import { TOKEN_COLORS, type SourceContent } from '@/vfs/types'

const WIDTH = 72
const MAX_ROW_HEIGHT = 2
const PADDING_X = 6

function tokenColors(): string[] {
  const styles = getComputedStyle(document.documentElement)
  return TOKEN_COLORS.map((color) =>
    styles
      .getPropertyValue(color === 'foreground' ? '--shiki-foreground' : `--shiki-token-${color}`)
      .trim(),
  )
}

interface MinimapProps {
  source: SourceContent
  scrollRef: RefObject<HTMLDivElement | null>
  /** Height of one source line in the editor, in pixels. */
  lineHeight: number
}

/**
 * A zoomed-out picture of the file, drawn on a canvas from token data made at
 * build time. Shows the visible area, and click or drag scrolls the editor.
 * Scrolling updates the slider directly in the DOM, without re-rendering.
 */
export function Minimap({ source, scrollRef, lineHeight }: MinimapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const rowHeightRef = useRef(MAX_ROW_HEIGHT)
  const themeId = useTheme((state) => state.themeId)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const slider = sliderRef.current
    const scroller = scrollRef.current
    if (!container || !canvas || !slider || !scroller) return

    const lines = source.minimap.length

    const updateSlider = () => {
      const scale = rowHeightRef.current / lineHeight
      slider.style.transform = `translateY(${scroller.scrollTop * scale}px)`
      slider.style.height = `${Math.max(8, scroller.clientHeight * scale)}px`
    }

    const draw = () => {
      // Shrink rows to fit long files, up to the full row height for short ones.
      const rowHeight = Math.min(MAX_ROW_HEIGHT, container.clientHeight / Math.max(lines, 1))
      rowHeightRef.current = rowHeight
      const ratio = window.devicePixelRatio || 1
      const height = Math.ceil(lines * rowHeight)
      canvas.width = WIDTH * ratio
      canvas.height = height * ratio
      canvas.style.height = `${height}px`

      const context = canvas.getContext('2d')
      if (!context) return
      context.scale(ratio, ratio)
      context.globalAlpha = 0.6
      const colors = tokenColors()
      const blockHeight = Math.max(1, rowHeight * 0.75)

      source.minimap.forEach((blocks, row) => {
        for (let i = 0; i < blocks.length; i += 3) {
          const x = PADDING_X + (blocks[i] ?? 0)
          const length = blocks[i + 1] ?? 0
          const color = blocks[i + 2] ?? 0
          if (x >= WIDTH) break
          context.fillStyle = colors[color] ?? colors[0] ?? '#888'
          context.fillRect(x, row * rowHeight, Math.min(length, WIDTH - x), blockHeight)
        }
      })
      updateSlider()
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(container)
    scroller.addEventListener('scroll', updateSlider, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', updateSlider)
    }
  }, [source, scrollRef, lineHeight, themeId])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const canvas = canvasRef.current
    const scroller = scrollRef.current
    if (event.button !== 0 || !canvas || !scroller) return
    event.preventDefault()
    const target = event.currentTarget
    target.setPointerCapture(event.pointerId)

    // Centre the clicked line in the editor, and keep following the pointer.
    const scrollTo = (clientY: number) => {
      const y = clientY - canvas.getBoundingClientRect().top
      const line = y / rowHeightRef.current
      scroller.scrollTop = line * lineHeight - scroller.clientHeight / 2
    }
    scrollTo(event.clientY)

    const onMove = (moveEvent: globalThis.PointerEvent) => scrollTo(moveEvent.clientY)
    const onEnd = () => {
      target.removeEventListener('pointermove', onMove)
      target.removeEventListener('pointerup', onEnd)
      target.removeEventListener('pointercancel', onEnd)
    }
    target.addEventListener('pointermove', onMove)
    target.addEventListener('pointerup', onEnd)
    target.addEventListener('pointercancel', onEnd)
  }

  return (
    <div
      ref={containerRef}
      aria-hidden
      onPointerDown={handlePointerDown}
      className="relative hidden shrink-0 overflow-hidden lg:block"
      style={{ width: WIDTH }}
    >
      <canvas ref={canvasRef} style={{ width: WIDTH }} className="block" />
      <div
        ref={sliderRef}
        className="absolute inset-x-0 top-0 bg-fg/8 opacity-0 transition-opacity duration-150 group-hover/source:opacity-100"
      />
    </div>
  )
}
