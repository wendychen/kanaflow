import { useSyncExternalStore } from 'react'

export const PREFIX = 'kanaflow:v1:'
const listeners = new Set<() => void>()
// The cache is the source of truth for this tab, so practice keeps working when storage is full or blocked.
const cache = new Map<string, unknown>()
let saveFailed = false

let version = 0

function notify() {
  version += 1
  listeners.forEach((listener) => listener())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === null) cache.clear()
    else if (event.key.startsWith(PREFIX)) cache.delete(event.key)
    else return
    notify()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

type Store<T> = { get: () => T; update: (change: (current: T) => T) => void }

function createStore<T>(name: string, parse: (value: unknown) => T): Store<T> {
  const key = PREFIX + name

  const get = () => {
    if (!cache.has(key)) {
      let saved: unknown = null
      try {
        saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      } catch {
        // Blocked storage or damaged data: start empty.
      }
      cache.set(key, parse(saved))
    }
    return cache.get(key) as T
  }

  const update = (change: (current: T) => T) => {
    const next = change(get())
    cache.set(key, next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      saveFailed = false
    } catch {
      saveFailed = true
    }
    notify()
  }

  return { get, update }
}

/** Returns null during server rendering and hydration, before saved data can be read. */
export function useStored<T>(store: Store<T>) {
  return useSyncExternalStore<T | null>(subscribe, store.get, () => null)
}

/** For reading a list of stores: false during hydration, and re-renders after any change. */
export function useStorageReady() {
  return useSyncExternalStore(subscribe, () => version, () => -1) >= 0
}

export function useSaveFailed() {
  return useSyncExternalStore(subscribe, () => saveFailed, () => false)
}

/** Call after writing to localStorage directly, as import does. */
export function reloadStorage() {
  cache.clear()
  notify()
}

function asObject(value: unknown) {
  return (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>
}

function asStrings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export const preferencesStore = createStore('preferences', (value) => {
  const { script, group, muted } = asObject(value)
  return {
    // The 100-box version saved the Japanese name.
    script: script === 'katakana' || script === 'カタカナ' ? 'katakana' as const : 'hiragana' as const,
    group: typeof group === 'string' ? group : '',
    // Also honors anyone who muted the 100-box version.
    muted: muted === true,
  }
})

export const ROUNDS = 3

/** `byKeyboard` marks a box that was completed with Enter instead of drawing. */
export type Box = { ink: string[]; byKeyboard: boolean }
export type Session = {
  round: number
  step: 'write' | 'review' | 'finished'
  /** rounds[round][position in the set] */
  rounds: Box[][]
  /** Positions already added to history, so redoing a box after Done never counts twice. */
  recorded: number[]
}

export const EMPTY_BOX: Box = { ink: [], byKeyboard: false }

export function isFilled(box: Box | undefined) {
  return Boolean(box && (box.ink.length || box.byKeyboard))
}

export function emptySession(): Session {
  return { round: 0, step: 'write', rounds: [], recorded: [] }
}

export function createSessionStore(setId: string) {
  return createStore<Session>(`session:${setId}`, (value) => {
    const { round, step, rounds, recorded } = asObject(value)
    return {
      round: Number.isInteger(round) ? Math.min(ROUNDS - 1, Math.max(0, round as number)) : 0,
      step: step === 'review' || step === 'finished' ? step : 'write',
      rounds: Array.isArray(rounds)
        ? Array.from(rounds.slice(0, ROUNDS), (boxes) =>
            Array.isArray(boxes)
              ? Array.from(boxes, (box) => {
                  const { ink, byKeyboard } = asObject(box)
                  return { ink: asStrings(ink), byKeyboard: byKeyboard === true }
                })
              : [],
          )
        : [],
      recorded: Array.isArray(recorded) ? recorded.filter((item): item is number => Number.isInteger(item)) : [],
    }
  })
}

/** Times each kana was written, and how many of those were from memory. */
export type KanaHistory = Record<string, { writes: number; recalled: number }>

export const historyStore = createStore<KanaHistory>('history', (value) =>
  Object.fromEntries(Object.entries(asObject(value)).map(([character, entry]) => {
    const { writes, recalled } = asObject(entry)
    return [character, {
      writes: typeof writes === 'number' ? writes : 0,
      recalled: typeof recalled === 'number' ? recalled : 0,
    }]
  })),
)

export const migrationStore = createStore('migrated:v2', (value) => value === true)

// The 100-box version's saved sets. Read once by lib/migrate-practice.ts and never written.
export type CellProgress = { ink: string[]; done: boolean }
export type SetProgress = { round: number; cells: Record<number, CellProgress> }

/** `id` is the first character of the set, so saved work survives sets being inserted or reordered. */
export function createSetStore(id: string) {
  return createStore<SetProgress>(`set:${id}`, (value) => {
    const { round, cells } = asObject(value)
    return {
      round: Number.isSafeInteger(round) ? round as number : 0,
      cells: Object.fromEntries(Object.entries(asObject(cells)).map(([index, cell]) => {
        const { ink, done } = asObject(cell)
        return [index, { ink: asStrings(ink), done: done === true }]
      })),
    }
  })
}

export function createWordStore(character: string) {
  return createStore(`words:${character}`, asStrings)
}

/** Words answered at least once, right or wrong. */
export function createAttemptStore(character: string) {
  return createStore(`attempted:${character}`, asStrings)
}

/** Which script the Words page last showed. */
export const wordsScriptStore = createStore('words-script', (value) =>
  value === 'katakana' ? 'katakana' as const : 'hiragana' as const,
)

export type QuizAnswer = { result: 'correct' | 'missed' | 'revealed'; firstTry: boolean }
/** The run in progress. It is cleared when the run finishes. Solved words are kept separately, for good. */
export type Quiz = { started: boolean; answers: Record<string, QuizAnswer> }

export function createQuizStore(character: string) {
  return createStore<Quiz>(`quiz:${character}`, (value) => {
    const { started, answers } = asObject(value)
    return {
      started: started === true,
      answers: Object.fromEntries(Object.entries(asObject(answers)).map(([kana, answer]) => {
        const { result, firstTry } = asObject(answer)
        return [kana, {
          result: result === 'correct' || result === 'revealed' ? result : 'missed',
          firstTry: firstTry === true,
        } as QuizAnswer]
      })),
    }
  })
}

type RecordBase = { id: string; at: string; name: string; total: number }
export type WordsRecord = RecordBase & {
  kind: 'words'
  correct: number
  firstTry: number
  review: { kana: string; romaji: string; revealed: boolean }[]
}
export type WritingRecord = RecordBase & { kind: 'writing' }
export type PracticeRecord = WordsRecord | WritingRecord

// About 250 bytes each, so this stays well inside localStorage's quota.
export const MAX_RECORDS = 3000

export function parseRecords(value: unknown): PracticeRecord[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item): PracticeRecord[] => {
    const { id, at, name, total, kind, correct, firstTry, review } = asObject(item)
    if (typeof id !== 'string' || typeof at !== 'string' || typeof name !== 'string' || typeof total !== 'number') return []
    if (Number.isNaN(Date.parse(at))) return []
    if (kind === 'writing') return [{ id, at, name, total, kind }]
    if (kind !== 'words' || typeof correct !== 'number' || typeof firstTry !== 'number') return []
    return [{
      id, at, name, total, kind, correct, firstTry,
      review: (Array.isArray(review) ? review : []).flatMap((entry) => {
        const { kana, romaji, revealed } = asObject(entry)
        return typeof kana === 'string' && typeof romaji === 'string' ? [{ kana, romaji, revealed: revealed === true }] : []
      }),
    }]
  })
}

/** Finished quizzes and writing sessions, oldest first. */
export const recordsStore = createStore('records', parseRecords)

export function addRecord(record: Omit<WordsRecord, 'id' | 'at'> | Omit<WritingRecord, 'id' | 'at'>) {
  const now = new Date()
  // Not crypto.randomUUID, which is missing on plain http, such as a phone opening a LAN address.
  const id = `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  const saved = { ...record, id, at: now.toISOString() } as PracticeRecord
  recordsStore.update((records) => [...records, saved].slice(-MAX_RECORDS))
  return saved
}

export const tokyoViewStore = createStore('tokyo', (value) => {
  const { tour, stop } = asObject(value)
  return {
    tour: tour === 'living' ? 'living' as const : 'travel' as const,
    stop: Number.isInteger(stop) ? Math.max(0, stop as number) : 0,
  }
})

export const practiceDaysStore = createStore('days', asStrings)

// Local calendar date, not UTC: a streak must roll over at the learner's midnight.
export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Answers and writes on each local date, for the heatmap. */
export type Activity = Record<string, number>

export const activityStore = createStore<Activity>('activity', (value) =>
  Object.fromEntries(Object.entries(asObject(value)).filter((entry): entry is [string, number] => typeof entry[1] === 'number')),
)

export function recordPracticeDay(count = 1) {
  const today = dateKey(new Date())
  if (count > 0) activityStore.update((activity) => ({ ...activity, [today]: (activity[today] ?? 0) + count }))
  if (!practiceDaysStore.get().includes(today)) practiceDaysStore.update((days) => [...days, today])
}

export function countStreak(days: string[], now = new Date()) {
  const practiced = new Set(days)
  // Noon avoids landing on a skipped or repeated hour when stepping across DST changes.
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  if (!practiced.has(dateKey(day))) day.setDate(day.getDate() - 1)

  let streak = 0
  while (practiced.has(dateKey(day))) {
    streak += 1
    day.setDate(day.getDate() - 1)
  }
  return streak
}
