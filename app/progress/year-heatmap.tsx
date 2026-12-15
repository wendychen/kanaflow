'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { addDays, buildYear, formatDay, WEEKDAYS } from '@/lib/calendar'
import { dateKey, type Activity } from '@/lib/practice-storage'

// The selector always reaches this year, so the years ahead can be browsed.
const LAST_PLANNED_YEAR = 2028

const LEVELS = [
  { min: 0, color: 'bg-sand' },
  { min: 1, color: 'bg-[#bdd6b2]' },
  { min: 5, color: 'bg-[#8fb683]' },
  { min: 10, color: 'bg-[#5d8c54]' },
  { min: 20, color: 'bg-[#2f5a2b]' },
]

type YearHeatmapProps = { today: Date; days: string[]; activity: Activity }

export function YearHeatmap({ today, days, activity }: YearHeatmapProps) {
  const todayKey = dateKey(today)
  const thisYear = today.getFullYear()
  const [year, setYear] = useState(thisYear)
  const [selected, setSelected] = useState(todayKey)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { dayCount, weekCount, rows, months } = useMemo(() => buildYear(year), [year])
  const practiced = useMemo(() => new Set(days), [days])

  const recorded = days.map((day) => Number(day.slice(0, 4))).filter((value) => value > 2000 && value < 2200)
  const firstYear = Math.min(thisYear, ...recorded)
  const lastYear = Math.max(thisYear, LAST_PLANNED_YEAR, ...recorded)
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)

  // On narrow screens, open on today for this year and on January for any other year.
  useEffect(() => {
    const box = scrollRef.current
    if (!box) return
    const cell = year === thisYear ? box.querySelector<HTMLElement>('[data-today]') : null
    box.scrollLeft = cell ? cell.offsetLeft - box.clientWidth + cell.offsetWidth * 3 : 0
  }, [year, thisYear])

  const countFor = (key: string) => {
    const count = activity[key] ?? 0
    // Days saved before counts existed only say that practice happened.
    return count === 0 && practiced.has(key) ? 1 : count
  }
  const describe = (key: string) => {
    if (!practiced.has(key)) return `${formatDay(key)}: no practice`
    const count = activity[key]
    return count ? `${formatDay(key)}: ${count} ${count === 1 ? 'answer or write' : 'answers and writes'}` : `${formatDay(key)}: practiced`
  }

  const selectFrom = (event: React.SyntheticEvent) => {
    const key = (event.target as HTMLElement).closest<HTMLElement>('td[data-date]')?.dataset.date
    if (key) setSelected(key)
  }
  const moveSelection = (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = addDays(selected, step)
    if (next.year !== year) return
    setSelected(next.key)
    scrollRef.current?.querySelector(`[data-date="${next.key}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const showYear = (next: number) => {
    setYear(next)
    setSelected(next === thisYear ? todayKey : `${next}-01-01`)
  }

  const practicedThisYear = days.filter((day) => day.startsWith(`${year}-`)).length

  return (
    <section className="panel mt-3 p-3 sm:p-4" aria-labelledby="heatmap-title">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 id="heatmap-title" className="text-sm font-semibold">Practice calendar</h2>
          <p className="text-xs text-muted">{practicedThisYear} of {dayCount} days practiced</p>
        </div>
        <select aria-label="Year" value={year} onChange={(event) => showYear(Number(event.target.value))} className="field text-sm font-semibold">
          {years.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>

      <div
        ref={scrollRef}
        role="region"
        aria-label={`Practice in ${year}. Use the arrow keys to read each day.`}
        tabIndex={0}
        onKeyDown={moveSelection}
        onPointerOver={selectFrom}
        onClick={selectFrom}
        className="relative mt-3 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-brand"
      >
        <table className="heatmap" style={{ minWidth: `${2.25 + weekCount * 0.95}rem` }}>
          <caption className="sr-only">Practice on each day of {year}, by weekday</caption>
          <colgroup>
            <col style={{ width: '2.25rem' }} />
            {Array.from({ length: weekCount }, (_, week) => <col key={week} />)}
          </colgroup>
          <thead>
            <tr>
              <td className="sticky left-0 z-[1] bg-card" />
              {months.map(({ name, weeks }) => (
                <th key={name} scope="colgroup" colSpan={weeks} className="whitespace-nowrap pb-1 text-left text-xs font-normal text-muted">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, weekday) => (
              <tr key={weekday}>
                <th scope="row" className="sticky left-0 z-[1] bg-card text-left text-xs font-normal leading-none text-muted">{WEEKDAYS[weekday]}</th>
                {row.map((day, week) => {
                  if (!day) return <td key={week} />
                  const count = countFor(day.key)
                  const level = LEVELS.findLast(({ min }) => count >= min) ?? LEVELS[0]
                  const label = describe(day.key)
                  const ring = day.key === selected ? 'outline-2 outline-ink' : day.key === todayKey ? 'outline-2 outline-brand' : ''
                  return (
                    <td key={week} data-date={day.key} data-today={day.key === todayKey || undefined} title={label} className="p-0">
                      <div className={`aspect-square w-full rounded-[3px] ${level.color} ${ring}`} />
                      <span className="sr-only">{label}</span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <p data-selected-day aria-live="polite" className="font-semibold tabular-nums text-ink">{describe(selected)}</p>
        <p className="flex items-center gap-1">
          Less
          {LEVELS.map(({ min, color }) => <span key={min} className={`size-3 rounded-[3px] ${color}`} />)}
          More
        </p>
      </div>
    </section>
  )
}
