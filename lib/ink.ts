/** Side length of the writing pad's coordinate space. */
export const INK_SIZE = 160
export const INK_COLOR = '#be3a2e'
export const INK_WIDTH = 4

export type Point = { x: number; y: number }

// Two base-36 digits per coordinate keep 100 handwritten cells well inside localStorage's quota.
export function encodeStroke(points: Point[]) {
  return points.map(({ x, y }) => x.toString(36).padStart(2, '0') + y.toString(36).padStart(2, '0')).join('')
}

function decodeStroke(stroke: string) {
  const points: Point[] = []
  for (let offset = 0; offset + 4 <= stroke.length; offset += 4) {
    points.push({ x: parseInt(stroke.slice(offset, offset + 2), 36), y: parseInt(stroke.slice(offset + 2, offset + 4), 36) })
  }
  return points
}

/** Saved ink is one SVG path per pad, so resting pads need no canvas bitmap. */
export function inkToPath(strokes: string[]) {
  return strokes.map((stroke) => {
    const [first, ...rest] = decodeStroke(stroke)
    if (!first) return ''
    // A zero-length segment with round caps draws the dot for a tap.
    const segments = rest.length ? rest.map(({ x, y }) => `L${x} ${y}`).join('') : 'h0'
    return `M${first.x} ${first.y}${segments}`
  }).join('')
}
