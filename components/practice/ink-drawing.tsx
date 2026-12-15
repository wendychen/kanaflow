import { memo } from 'react'
import { INK_COLOR, INK_SIZE, INK_WIDTH, inkToPath } from '@/lib/ink'

export const InkDrawing = memo(function InkDrawing({ ink }: { ink: string[] }) {
  if (ink.length === 0) return null
  return (
    <svg viewBox={`0 0 ${INK_SIZE} ${INK_SIZE}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <path data-ink d={inkToPath(ink)} fill="none" stroke={INK_COLOR} strokeWidth={INK_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
})
