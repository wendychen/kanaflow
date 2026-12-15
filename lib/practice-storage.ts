import { useSyncExternalStore } from 'react'

const PREFIX = 'kanaflow:v1:'
const listeners = new Set<() => void>()
// The cache is the source of truth for this tab, so practice keeps working when storage is full or blocked.
const cache = new Map<string, unknown>()
let saveFailed = false

function notify() {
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

export function useSaveFailed() {
  return useSyncExternalStore(subscribe, () => saveFailed, () => false)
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
    script: script === 'カタカナ' ? 'カタカナ' as const : 'ひらがな' as const,
    group: typeof group === 'string' ? group : '',
    muted: muted === true,
  }
})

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

export const practiceDaysStore = createStore('days', asStrings)

// Local calendar date, not UTC: a streak must roll over at the learner's midnight.
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function recordPracticeDay() {
  const today = dateKey(new Date())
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
