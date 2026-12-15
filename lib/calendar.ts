export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_MS = 86_400_000

export type CalendarDay = { key: string; year: number; month: number; day: number; weekday: number }

/*
 * A date's weekday does not depend on time zone, so all of this is UTC arithmetic.
 * Local-time Date math skips or repeats days around DST in some zones.
 */
export function toCalendarDay(time: number): CalendarDay {
  const date = new Date(time)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const day = date.getUTCDate()
  return {
    key: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    year,
    month,
    day,
    weekday: (date.getUTCDay() + 6) % 7, // 0 is Monday
  }
}

/** Moves a `YYYY-MM-DD` key by whole days. */
export function addDays(key: string, days: number) {
  const [year, month, day] = key.split('-').map(Number)
  return toCalendarDay(Date.UTC(year, month - 1, day + days))
}

/** `2027-01-01` becomes `2027/01/01 (Fri)`. */
export function formatDay(key: string) {
  return `${key.replaceAll('-', '/')} (${WEEKDAYS[addDays(key, 0).weekday]})`
}

/** One row per weekday, Monday first, one column per week, plus a header span for each month. */
export function buildYear(year: number) {
  const start = Date.UTC(year, 0, 1)
  const dayCount = (Date.UTC(year + 1, 0, 1) - start) / DAY_MS
  const lead = toCalendarDay(start).weekday
  const weekCount = Math.ceil((lead + dayCount) / 7)

  const rows = WEEKDAYS.map((_, weekday) =>
    Array.from({ length: weekCount }, (_, week) => {
      const offset = week * 7 + weekday - lead
      return offset >= 0 && offset < dayCount ? toCalendarDay(start + offset * DAY_MS) : null
    }),
  )
  const monthStarts = MONTHS.map((_, month) => Math.floor((lead + (Date.UTC(year, month, 1) - start) / DAY_MS) / 7))
  const months = MONTHS.map((name, month) => ({ name, weeks: (monthStarts[month + 1] ?? weekCount) - monthStarts[month] }))

  return { dayCount, weekCount, rows, months }
}
