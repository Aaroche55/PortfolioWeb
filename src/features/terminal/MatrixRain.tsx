import { useEffect, useRef, useState } from 'react'
import { Line } from './output'

const DURATION = 4000
const FONT_SIZE = 14
const HEIGHT = 180
const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>{}[]'

/**
 * Falling green characters for a few seconds, then a message. Drawn on a
 * canvas in one animation-frame loop that stops when it's done. Skipped for
 * visitors who prefer reduced motion.
 */
export function MatrixRain({ startedAt }: { startedAt: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Remounting (e.g. reopening the panel) shouldn't replay a finished animation.
  const [finished] = useState(
    () =>
      Date.now() - startedAt > DURATION || matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || finished) return

    const ratio = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    canvas.width = width * ratio
    canvas.height = HEIGHT * ratio
    context.scale(ratio, ratio)
    context.font = `${FONT_SIZE}px ${getComputedStyle(canvas).fontFamily}`

    const columns = Math.floor(width / FONT_SIZE)
    const drops = Array.from({ length: columns }, () => Math.random() * -20)
    const color = getComputedStyle(document.documentElement).getPropertyValue('--ide-success')
    const background = getComputedStyle(document.documentElement).getPropertyValue('--ide-bg-panel')

    let frame = 0
    let last = 0
    const draw = (time: number) => {
      if (Date.now() - startedAt > DURATION) return
      frame = requestAnimationFrame(draw)
      if (time - last < 50) return // ~20 fps is plenty for this effect.
      last = time

      context.globalAlpha = 0.18
      context.fillStyle = background
      context.fillRect(0, 0, width, HEIGHT)
      context.globalAlpha = 1
      context.fillStyle = color
      drops.forEach((y, column) => {
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!
        context.fillText(glyph, column * FONT_SIZE, y * FONT_SIZE)
        drops[column] = y * FONT_SIZE > HEIGHT && Math.random() > 0.95 ? 0 : y + 1
      })
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [finished, startedAt])

  return (
    <div>
      {!finished && <canvas ref={canvasRef} className="block w-full" style={{ height: HEIGHT }} />}
      <Line className="text-success">
        Wake up, Neo… The Matrix has you. (Follow the white rabbit: try ls -a.)
      </Line>
    </div>
  )
}
