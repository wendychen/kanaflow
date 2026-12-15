import { INK_COLOR, INK_SIZE, INK_WIDTH, type Point } from './ink'

// One canvas for the whole page. It moves to whichever pad is being written on.
let canvas: HTMLCanvasElement | null = null
let busy = false

/** Returns a painter that draws only the newest segment, or null while another stroke is in progress. */
export function beginLiveStroke(layer: HTMLElement) {
  if (busy) return null
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.style.width = canvas.style.height = '100%'
  }
  const context = canvas.getContext('2d')
  if (!context) return null

  layer.append(canvas)
  const { width, height } = layer.getBoundingClientRect()
  const density = window.devicePixelRatio || 1
  // Assigning a size also clears the bitmap and resets the context.
  canvas.width = Math.round(width * density)
  canvas.height = Math.round(height * density)
  context.scale(canvas.width / INK_SIZE, canvas.height / INK_SIZE)
  context.strokeStyle = context.fillStyle = INK_COLOR
  context.lineWidth = INK_WIDTH
  context.lineCap = 'round'
  context.lineJoin = 'round'
  busy = true

  return (from: Point, to: Point) => {
    context.beginPath()
    if (from.x === to.x && from.y === to.y) {
      context.arc(to.x, to.y, INK_WIDTH / 2, 0, Math.PI * 2)
      context.fill()
    } else {
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    }
  }
}

export function endLiveStroke() {
  busy = false
}

export function removeLiveStroke(layer: HTMLElement) {
  if (canvas?.parentElement === layer) canvas.remove()
}
