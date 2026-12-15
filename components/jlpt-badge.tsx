import type { JlptLevel } from '@/lib/jlpt-levels'

const COLORS: Record<JlptLevel, string> = {
  5: 'bg-[#e3eedc] text-[#2f5a2b]',
  4: 'bg-[#dcebea] text-[#1f5552]',
  3: 'bg-[#f8ecc9] text-[#5f4710]',
  2: 'bg-[#f6dfd0] text-[#7a3417]',
  1: 'bg-[#eed9e2] text-[#6b2442]',
}

export function JlptBadge({ level }: { level: JlptLevel }) {
  return (
    <span title="Estimated JLPT level" className={`inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-xs font-bold leading-4 ${COLORS[level]}`}>
      N{level}
    </span>
  )
}
