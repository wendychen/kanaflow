'use client'

import Link from 'next/link'
import type { DeckSummary } from '../vocabulary'
import { allSets } from '@/lib/kana-sets'
import {
  countStreak,
  createWordStore,
  dateKey,
  historyStore,
  practiceDaysStore,
  useStorageReady,
} from '@/lib/practice-storage'

const KANA_COUNT = new Set(allSets.flatMap(({ kana }) => kana.map(({ character }) => character))).size
const DAYS_SHOWN = 14

export function ProgressOverview({ decks }: { decks: DeckSummary[] }) {
  const ready = useStorageReady()
  const history = ready ? historyStore.get() : {}
  const days = ready ? practiceDaysStore.get() : []
  const entries = Object.values(history)

  const practiced = entries.filter((entry) => entry.writes > 0).length
  const writes = entries.reduce((sum, entry) => sum + entry.writes, 0)
  // A word can be in several decks, so count each one once.
  const wordStats = (script: DeckSummary['script']) => {
    const own = decks.filter((deck) => deck.script === script)
    const solved = ready ? own.flatMap(({ character, words }) => createWordStore(character).get().filter((word) => words.includes(word))) : []
    return { value: new Set(solved).size, detail: `of ${new Set(own.flatMap(({ words }) => words)).size} words solved` }
  }

  // Dates depend on the visitor's time zone, so they are only worked out in the browser.
  const today = ready ? new Date() : null
  const recentDays = Array.from({ length: DAYS_SHOWN }, (_, index) =>
    today && new Date(today.getFullYear(), today.getMonth(), today.getDate() - (DAYS_SHOWN - 1 - index), 12),
  )

  const stats = [
    { label: 'Day streak', value: countStreak(days), detail: `${days.length} practice days in total` },
    { label: 'Kana practiced', value: practiced, detail: `of ${KANA_COUNT} kana` },
    { label: 'Hiragana words', ...wordStats('hiragana') },
    { label: 'Katakana words', ...wordStats('katakana') },
    { label: 'Kana written', value: writes, detail: 'times in total' },
  ]

  return (
    <section className="page">
      <h1 className="page-title">Progress</h1>
      <p className="mt-1 text-sm text-muted">Saved in this browser only.</p>
      <div className={ready ? '' : 'invisible'}>
        <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {stats.map(({ label, value, detail }) => (
            <div key={label} className="panel p-4">
              <dt className="text-xs font-semibold text-muted">{label}</dt>
              <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
              <dd className="mt-1 text-xs text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
        <section className="panel mt-3 p-4">
          <h2 className="text-sm font-semibold">Last {DAYS_SHOWN} days</h2>
          <ol className="mt-3 grid grid-cols-7 gap-1.5 sm:grid-cols-14">
            {recentDays.map((date, index) => {
              const practiced = date ? days.includes(dateKey(date)) : false
              return (
                <li key={index} className={`grid h-11 place-items-center rounded-lg text-xs tabular-nums ${practiced ? 'bg-correct font-bold text-card' : 'bg-sand text-muted'}`}>
                  {date ? date.getDate() : ''}
                  <span className="sr-only">{practiced ? ': practiced' : ': no practice'}</span>
                </li>
              )
            })}
          </ol>
        </section>
        <Link href="/" className="primary-button mt-5 w-full sm:w-auto">Continue practice</Link>
      </div>
    </section>
  )
}
