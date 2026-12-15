'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BookOpen, PencilLine, Volume2, X } from 'lucide-react'
import {
  additionalHiraganaRows,
  additionalKatakanaRows,
  gojuonRows,
  smallKanaRows,
  voicedRows,
  type KanaScript,
  type KanaTableRow,
} from '../kana-data'
import { ScriptToggle } from '@/components/script-toggle'
import { findSetFor, readingOf } from '@/lib/kana-sets'
import { emptySession, createSessionStore, historyStore, MASTERY_RECALLS, preferencesStore, useStored } from '@/lib/practice-storage'
import { speak } from '@/lib/speech'

type Deck = { character: string; words: string[] }
type Selection = { character: string; romaji: string }
type Section = { title: string; headers?: string[]; rowNames: string[]; rows: KanaTableRow[] }

const VOWELS = ['a', 'i', 'u', 'e', 'o']

function sectionsFor(script: KanaScript): Section[] {
  return [
    { title: 'Basic kana', headers: VOWELS, rowNames: ['', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', ''], rows: gojuonRows },
    { title: 'Voiced sounds', headers: VOWELS, rowNames: ['g', 'z', 'd', 'b', 'p'], rows: voicedRows },
    { title: 'Small kana', rowNames: ['', ''], rows: smallKanaRows },
    {
      title: 'Rare kana',
      rowNames: ['', ''],
      rows: script === 'hiragana' ? additionalHiraganaRows : [...additionalHiraganaRows, ...additionalKatakanaRows],
    },
  ]
}

export default function KanaChart({ decks }: { decks: Deck[] }) {
  const [script, setScript] = useState<KanaScript>('hiragana')
  const [selected, setSelected] = useState<Selection | null>(null)
  const history = useStored(historyStore)

  const deckFor = (character: string) => decks.find((deck) => deck.character === character)
  const toneFor = (character: string) => {
    const progress = history?.[character]
    if (!progress) return ''
    return progress.recalled >= MASTERY_RECALLS ? 'bg-[#e3eedc]' : 'bg-[#f8ecc9]'
  }
  const deck = selected ? deckFor(selected.character) : undefined
  const progress = selected ? history?.[selected.character] : undefined

  const openInPractice = (character: string) => {
    const set = findSetFor(character)
    if (!set) return
    preferencesStore.update(() => ({ script: set.script, group: set.id }))
    createSessionStore(set.id).update((session) => (session.step === 'finished' ? emptySession() : session))
  }

  return (
    <div className={`page lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-6 ${selected ? 'max-lg:pb-64' : ''}`}>
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="page-title">Kana chart</h1>
          <ScriptToggle value={script} onChange={(next) => { setScript(next); setSelected(null) }} />
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-brand" />Has words</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded border border-line bg-[#f8ecc9]" />Learning</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded border border-line bg-[#e3eedc]" />Mastered</span>
        </p>

        {sectionsFor(script).map(({ title, headers, rowNames, rows }) => (
          <section key={title} className="panel mt-3 py-2 sm:p-4">
            <h2 className="px-2 font-serif text-lg font-semibold">{title}</h2>
            <table className="w-full table-fixed border-collapse" aria-label={title}>
              <colgroup>
                <col className="w-6 sm:w-10" />
                {VOWELS.map((vowel) => <col key={vowel} />)}
              </colgroup>
              {headers && (
                <thead>
                  <tr className="text-xs text-muted">
                    <td />
                    {headers.map((header) => <th key={header} scope="col" className="py-1 font-semibold">{header}</th>)}
                  </tr>
                </thead>
              )}
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={row.label}>
                    {rowNames[rowIndex]
                      ? <th scope="row" className="text-center text-xs font-semibold text-muted">{rowNames[rowIndex]}</th>
                      : <td />}
                    {row.cells.map((cell, column) => {
                      const character = cell ? (script === 'hiragana' ? cell.hiragana : cell.katakana) : null
                      if (!cell || !character) return <td key={column} />
                      const reading = readingOf({ character, romaji: cell.romaji })
                      const hasWords = Boolean(deckFor(character))
                      return (
                        <td key={column} className="p-px sm:p-1">
                          <button
                            type="button"
                            onClick={() => setSelected({ character, romaji: cell.romaji })}
                            aria-pressed={selected?.character === character}
                            aria-label={`${character} (${reading})${hasWords ? ', has words' : ''}`}
                            className={`relative flex h-14 w-full min-w-11 flex-col items-center justify-center rounded-xl border hover:bg-sand ${selected?.character === character ? 'border-brand' : 'border-transparent'} ${toneFor(character)}`}
                          >
                            <span lang="ja" className="font-serif text-2xl leading-7 text-ink">{character}</span>
                            <span className="text-xs leading-4 text-muted">{cell.romaji}</span>
                            {hasWords && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-brand" />}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </section>

      <aside
        aria-label="Selected kana"
        aria-live="polite"
        className={`panel p-4 max-lg:fixed max-lg:inset-x-2 max-lg:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] max-lg:z-10 max-lg:shadow-xl lg:sticky lg:top-8 ${selected ? '' : 'max-lg:hidden'}`}
      >
        {selected ? (
          <>
            <div className="flex items-center gap-3">
              <p lang="ja" className="font-serif text-5xl leading-none text-ink lg:text-8xl">{selected.character}</p>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{readingOf(selected)}</p>
                <p className="text-xs text-muted">
                  Written {progress?.writes ?? 0}, from memory {progress?.recalled ?? 0}
                </p>
              </div>
              <button type="button" className="icon-button lg:hidden" onClick={() => setSelected(null)} aria-label="Close">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {deck && <p lang="ja" className="mt-3 truncate text-sm text-muted">{deck.words.slice(0, 5).join('、')}</p>}
            <div className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-1">
              <button type="button" className="secondary-button px-2" onClick={() => speak(selected.character)}>
                <Volume2 className="size-4" aria-hidden="true" />Play
              </button>
              <Link href="/" className="primary-button px-2" onClick={() => openInPractice(selected.character)}>
                <PencilLine className="size-4" aria-hidden="true" />Write
              </Link>
              {deck ? (
                <Link href={`/kana/${encodeURIComponent(deck.character)}`} className="secondary-button px-2">
                  <BookOpen className="size-4" aria-hidden="true" />Words
                </Link>
              ) : (
                <p className="grid place-items-center text-center text-xs text-muted lg:py-2">No everyday words</p>
              )}
            </div>
          </>
        ) : (
          <p className="py-6 text-center text-sm text-muted">Choose a kana to hear it, write it or practice its words.</p>
        )}
      </aside>
    </div>
  )
}
