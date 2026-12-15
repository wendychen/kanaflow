'use client'

import { memo, useLayoutEffect, useRef } from 'react'
import { Check, Undo2, Volume2 } from 'lucide-react'
import { InkDrawing } from './ink-drawing'
import { encodeStroke, INK_SIZE, type Point } from '@/lib/ink'
import { readingOf, type Kana } from '@/lib/kana-sets'
import { beginLiveStroke, endLiveStroke, removeLiveStroke } from '@/lib/live-canvas'
import { isFilled, type Box } from '@/lib/practice-storage'
import { speak } from '@/lib/speech'

/** How much help a round gives. */
export type Help = 'trace' | 'copy' | 'memory'

type WritingBoxProps = {
  index: number
  kana: Kana
  box: Box
  help: Help
  onStroke: (index: number, stroke: string) => void
  onUndo: (index: number) => void
  onKeyboardWrite: (index: number) => void
}

export const WritingBox = memo(function WritingBox({ index, kana, box, help, onStroke, onUndo, onKeyboardWrite }: WritingBoxProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const activeStroke = useRef<{ pointerId: number; points: Point[]; paint: (from: Point, to: Point) => void } | null>(null)
  const filled = isFilled(box)
  const reading = readingOf(kana)
  const name = help === 'memory' ? reading : `${kana.character} (${reading})`

  // Swap live ink for saved SVG in the same frame, so a finished stroke never flickers.
  useLayoutEffect(() => {
    if (!activeStroke.current && layerRef.current) removeLiveStroke(layerRef.current)
  }, [box.ink])
  // A box can unmount mid-stroke, and must not keep the shared canvas busy.
  useLayoutEffect(() => () => {
    if (activeStroke.current) endLiveStroke()
  }, [])

  const pointAt = (event: React.PointerEvent<HTMLDivElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    const scale = (value: number, size: number) => Math.round(Math.min(INK_SIZE, Math.max(0, value * (INK_SIZE / size))))
    return { x: scale(event.clientX - rect.left, rect.width), y: scale(event.clientY - rect.top, rect.height) }
  }

  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!layerRef.current || event.button !== 0) return
    const paint = beginLiveStroke(layerRef.current)
    if (!paint) return
    const position = pointAt(event)
    activeStroke.current = { pointerId: event.pointerId, points: [position], paint }
    event.currentTarget.setPointerCapture(event.pointerId)
    paint(position, position)
  }

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const stroke = activeStroke.current
    if (stroke?.pointerId !== event.pointerId) return
    const position = pointAt(event)
    const previous = stroke.points[stroke.points.length - 1]
    if (Math.hypot(position.x - previous.x, position.y - previous.y) < 2) return
    stroke.points.push(position)
    stroke.paint(previous, position)
  }

  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    const stroke = activeStroke.current
    if (stroke?.pointerId !== event.pointerId) return
    activeStroke.current = null
    endLiveStroke()
    onStroke(index, encodeStroke(stroke.points))
  }

  // Keyboard and switch users cannot draw, so Enter or Space counts as writing.
  const writeWithKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!event.repeat) onKeyboardWrite(index)
  }

  return (
    <li data-box className="writing-box">
      <div className="writing-box-tools">
        <p className="writing-box-label">
          {help !== 'memory' && <span lang="ja" className="font-serif text-lg text-ink md:text-2xl">{kana.character}</span>}
          <span className={help === 'memory' ? 'text-sm font-bold text-ink' : 'mt-0.5 text-xs text-muted'}>{reading}</span>
        </p>
        <button type="button" className="icon-button" onClick={() => speak(kana.character)} aria-label={`Play ${name}`}>
          <Volume2 className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="icon-button" onClick={() => onUndo(index)} disabled={!filled} aria-label={`Undo in ${name}`}>
          <Undo2 className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className={`writing-pad ${filled ? 'border-gold' : 'border-line'}`}>
        {help === 'trace' && <span lang="ja" aria-hidden="true" className="guide-kana">{kana.character}</span>}
        <InkDrawing ink={box.ink} />
        <div ref={layerRef} className="pointer-events-none absolute inset-0" />
        <div
          data-pad
          role="button"
          tabIndex={0}
          aria-label={`Write ${name}${filled ? ', written' : ''}. With a keyboard, press Enter.`}
          className="relative size-full touch-none select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          onKeyDown={writeWithKeyboard}
        />
        {box.byKeyboard && <Check className="pointer-events-none absolute right-1.5 top-1.5 size-5 text-correct" aria-hidden="true" />}
      </div>
    </li>
  )
})
