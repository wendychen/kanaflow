'use client'

import Link from 'next/link'
import type { DeckSummary } from '../vocabulary'
import { PracticeRecords } from './practice-records'
import { YearHeatmap } from './year-heatmap'
import { allSets } from '@/lib/kana-sets'
import {
  activityStore,
  countStreak,
  createWordStore,
  historyStore,
  practiceDaysStore,
  useStorageReady,
} from '@/lib/practice-storage'

const KANA_COUNT = new Set(allSets.flatMap(({ kana }) => kana.map(({ character }) => character))).size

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
        {today && <YearHeatmap today={today} days={days} activity={activityStore.get()} />}
        {ready && <PracticeRecords />}
        <Link href="/" className="primary-button mt-5 w-full sm:w-auto">Continue practice</Link>
      </div>
    </section>
  )
}
