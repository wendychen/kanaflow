import { MAX_RECORDS, parseRecords, PREFIX, reloadStorage } from './practice-storage'

const APP = 'kanaflow'
const VERSION = 1
export const MAX_BACKUP_BYTES = 5_000_000

// Anything else in an imported file is ignored, including keys that belong to other apps.
const BACKED_UP = /^(records|days|activity|history|preferences|words-script|(words|attempted|quiz|session):[ぁ-ゖァ-ヺ])$/

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [])
const count = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)
const DATE = /^\d{4}-\d{2}-\d{2}$/

function readSaved(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null')
  } catch {
    return null
  }
}

export function createBackup() {
  const data: Record<string, unknown> = {}
  for (const fullKey of Object.keys(localStorage)) {
    if (!fullKey.startsWith(PREFIX)) continue
    const key = fullKey.slice(PREFIX.length)
    if (BACKED_UP.test(key)) data[key] = readSaved(key)
  }
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: new Date().toISOString(), data }, null, 1)
}

/*
 * Import only ever adds, so restoring an old file cannot lose newer progress and importing twice
 * changes nothing. Lists are joined, counters keep the higher value, and for an unfinished quiz,
 * session or preference this browser's copy wins.
 */
function merge(key: string, mine: unknown, theirs: unknown): unknown {
  if (key === 'records') {
    const byId = new Map([...parseRecords(theirs), ...parseRecords(mine)].map((record) => [record.id, record]))
    return [...byId.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-MAX_RECORDS)
  }
  if (key === 'days') return [...new Set([...strings(mine), ...strings(theirs)])].filter((day) => DATE.test(day)).sort()
  if (key.startsWith('words:') || key.startsWith('attempted:')) return [...new Set([...strings(mine), ...strings(theirs)])]
  if (key === 'activity') {
    const merged: Record<string, number> = {}
    for (const source of [mine, theirs]) {
      for (const [day, value] of Object.entries(isObject(source) ? source : {})) {
        if (DATE.test(day)) merged[day] = Math.max(merged[day] ?? 0, count(value))
      }
    }
    return merged
  }
  if (key === 'history') {
    const merged = new Map<string, { writes: number; recalled: number }>()
    for (const source of [mine, theirs]) {
      for (const [character, value] of Object.entries(isObject(source) ? source : {})) {
        if (!isObject(value)) continue
        const previous = merged.get(character)
        merged.set(character, {
          writes: Math.max(previous?.writes ?? 0, count(value.writes)),
          recalled: Math.max(previous?.recalled ?? 0, count(value.recalled)),
        })
      }
    }
    return Object.fromEntries(merged)
  }
  return mine ?? theirs
}

/** Returns how many records were new. Throws a message fit to show the learner, and then changes nothing. */
export function importBackup(text: string) {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (!isObject(file) || file.app !== APP || !isObject(file.data)) throw new Error('That file is not a ことばの森 backup.')
  if (file.version !== VERSION) throw new Error('That backup comes from a different version of the app.')

  const before = parseRecords(readSaved('records'))
  const writes = Object.entries(file.data)
    .filter(([key]) => BACKED_UP.test(key))
    .map(([key, theirs]) => [PREFIX + key, JSON.stringify(merge(key, readSaved(key), theirs))] as const)

  let previous: (readonly [string, string | null])[] = []
  try {
    previous = writes.map(([key]) => [key, localStorage.getItem(key)] as const)
    for (const [key, value] of writes) localStorage.setItem(key, value)
  } catch {
    try {
      for (const [key, value] of previous) {
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
      }
    } catch {
      // Storage is blocked altogether, so nothing was written to roll back.
    }
    throw new Error('This browser has no room to save that backup, so nothing was changed.')
  }
  reloadStorage()

  const known = new Set(before.map(({ id }) => id))
  return parseRecords(readSaved('records')).filter(({ id }) => !known.has(id)).length
}
