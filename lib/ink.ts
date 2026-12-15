/** Side length of the writing canvas's coordinate space. */
export const INK_SIZE = 160

export type Point = { x: number; y: number }

// Two base-36 digits per coordinate keep 100 handwritten cells well inside localStorage's quota.
export function encodeStroke(points: Point[]) {
  return points.map(({ x, y }) => x.toString(36).padStart(2, '0') + y.toString(36).padStart(2, '0')).join('')
}

export function decodeStroke(stroke: string) {
  const points: Point[] = []
  for (let offset = 0; offset + 4 <= stroke.length; offset += 4) {
    points.push({ x: parseInt(stroke.slice(offset, offset + 2), 36), y: parseInt(stroke.slice(offset + 2, offset + 4), 36) })
  }
  return points
}

export function paintStroke(context: CanvasRenderingContext2D, points: Point[]) {
  const [first, ...rest] = points
  if (!first) return
  context.strokeStyle = context.fillStyle = '#be3a2e'
  context.lineWidth = 4
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  if (rest.length === 0) {
    context.arc(first.x, first.y, context.lineWidth / 2, 0, Math.PI * 2)
    context.fill()
    return
  }
  context.moveTo(first.x, first.y)
  rest.forEach(({ x, y }) => context.lineTo(x, y))
  context.stroke()
}
