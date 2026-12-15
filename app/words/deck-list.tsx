'use client'

import Link from 'next/link'
import type { DeckSummary } from '../vocabulary'
import { ScriptToggle } from '@/components/script-toggle'
import { createAttemptStore, createWordStore, useStorageReady, useStored, wordsScriptStore } from '@/lib/practice-storage'

export function DeckList({ decks }: { decks: DeckSummary[] }) {
  const ready = useStorageReady()
  const script = useStored(wordsScriptStore) ?? 'hiragana'

  return (
    <section className="page">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="page-title">Words</h1>
        <ScriptToggle value={script} disabled={!ready} onChange={(next) => wordsScriptStore.update(() => next)} />
      </div>
      <p className="mt-1 text-sm text-muted">Pick a kana. Each deck has up to 20 words that use it.</p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {decks.filter((deck) => deck.script === script).map(({ character, words }) => {
          const solved = ready ? createWordStore(character).get() : []
          const attempted = ready ? createAttemptStore(character).get() : []
          const correct = words.filter((word) => solved.includes(word)).length
          const answered = words.filter((word) => solved.includes(word) || attempted.includes(word)).length
          return (
            <li key={character}>
              <Link href={`/kana/${encodeURIComponent(character)}`} prefetch={false} className="panel block p-4 hover:bg-sand">
                <span lang="ja" className="font-serif text-5xl text-ink">{character}</span>
                <span className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-track" aria-hidden="true">
                  <span className="bg-correct" style={{ width: `${(correct / words.length) * 100}%` }} />
                  <span className="bg-gold" style={{ width: `${((answered - correct) / words.length) * 100}%` }} />
                </span>
                <span className="mt-2 block text-xs text-muted">
                  {ready ? answered : '–'} of {words.length} answered
                  <span className="block font-semibold text-correct">{ready ? correct : '–'} correct</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
