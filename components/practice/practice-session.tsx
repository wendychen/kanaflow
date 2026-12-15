'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { RoundReview } from './round-review'
import { SessionSummary } from './session-summary'
import { WritingBox, type Help } from './writing-box'
import { ScriptToggle } from '@/components/script-toggle'
import { kanaSets } from '@/lib/kana-sets'
import {
  addRecord,
  createSessionStore,
  EMPTY_BOX,
  emptySession,
  historyStore,
  isFilled,
  preferencesStore,
  recordPracticeDay,
  ROUNDS,
  useStored,
  type Box,
} from '@/lib/practice-storage'

const ROUND_HELP: { help: Help; title: string; hint: string }[] = [
  { help: 'trace', title: 'Trace', hint: 'Write over the faint kana.' },
  { help: 'copy', title: 'Copy', hint: 'Look at the kana, then write it.' },
  { help: 'memory', title: 'From memory', hint: 'Use only the romaji and sound.' },
]

/** `deckKana` lists the kana that have a word deck. */
export function PracticeSession({ deckKana }: { deckKana: string[] }) {
  const preferences = useStored(preferencesStore)
  const script = preferences?.script ?? 'hiragana'
  const sets = kanaSets[script]
  const setIndex = Math.max(0, sets.findIndex(({ id }) => id === preferences?.group))
  const set = sets[setIndex]
  const sessionStore = useMemo(() => createSessionStore(set.id), [set.id])
  const saved = useStored(sessionStore)
  const ready = preferences !== null && saved !== null
  const session = useMemo(() => saved ?? emptySession(), [saved])
  const { round, step } = session
  const boxes = session.rounds[round] ?? []
  const emptyCount = set.kana.filter((_, index) => !isFilled(boxes[index])).length

  // Each step replaces the button that had focus, so move focus to the new heading.
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shouldFocus = useRef(false)
  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    headingRef.current?.focus()
  }, [round, step])

  const updateBox = useCallback((index: number, change: (box: Box) => Box) => {
    sessionStore.update((current) => {
      const rounds = Array.from({ length: ROUNDS }, (_, position) => current.rounds[position] ?? [])
      rounds[current.round] = set.kana.map((_, position) => {
        const box = rounds[current.round][position] ?? EMPTY_BOX
        return position === index ? change(box) : box
      })
      return { ...current, rounds }
    })
  }, [sessionStore, set])

  const addStroke = useCallback(
    (index: number, stroke: string) => updateBox(index, (box) => ({ ...box, ink: [...box.ink, stroke] })),
    [updateBox],
  )
  const undo = useCallback(
    (index: number) => updateBox(index, (box) => (box.byKeyboard ? { ...box, byKeyboard: false } : { ...box, ink: box.ink.slice(0, -1) })),
    [updateBox],
  )
  const writeWithKeyboard = useCallback(
    (index: number) => updateBox(index, (box) => ({ ...box, byKeyboard: true })),
    [updateBox],
  )

  const finishWriting = () => {
    const current = sessionStore.get()
    const written = current.rounds[current.round] ?? []
    if (current.step !== 'write' || !set.kana.every((_, index) => isFilled(written[index]))) return
    const unrecorded = set.kana.flatMap((_, index) => (current.recorded.includes(index) ? [] : [index]))
    const fromMemory = current.round === ROUNDS - 1
    historyStore.update((history) => {
      const next = { ...history }
      for (const index of unrecorded) {
        const { character } = set.kana[index]
        const { writes, recalled } = next[character] ?? { writes: 0, recalled: 0 }
        next[character] = { writes: writes + 1, recalled: recalled + (fromMemory ? 1 : 0) }
      }
      return next
    })
    recordPracticeDay(unrecorded.length)
    shouldFocus.current = true
    sessionStore.update((latest) => ({ ...latest, step: 'review', recorded: [...latest.recorded, ...unrecorded] }))
  }

  const redo = (index: number) => {
    shouldFocus.current = true
    updateBox(index, () => EMPTY_BOX)
    sessionStore.update((current) => ({ ...current, step: 'write' }))
  }

  const continueSession = () => {
    const current = sessionStore.get()
    if (current.step !== 'review') return
    if (current.round === ROUNDS - 1) {
      const name = `${script === 'hiragana' ? 'Hiragana' : 'Katakana'}, ${set.label}`
      addRecord({ kind: 'writing', name, total: set.kana.length * ROUNDS })
    }
    shouldFocus.current = true
    sessionStore.update((current) =>
      current.round === ROUNDS - 1
        ? { ...current, step: 'finished' }
        : { ...current, round: current.round + 1, step: 'write', recorded: [] },
    )
  }

  const restart = () => {
    shouldFocus.current = true
    sessionStore.update(emptySession)
  }

  const openSet = (id: string) => preferencesStore.update((current) => ({ ...current, group: id }))
  const nextSet = () => {
    const next = sets[(setIndex + 1) % sets.length]
    shouldFocus.current = true
    createSessionStore(next.id).update((current) => (current.step === 'finished' ? emptySession() : current))
    openSet(next.id)
  }

  const { help, title, hint } = ROUND_HELP[round]
  const finished = step === 'finished'
  const progress = finished ? 100 : ((round + (step === 'review' ? 1 : 0)) / ROUNDS) * 100
  const deck = set.kana.find(({ character }) => deckKana.includes(character))?.character

  return (
    <section className="page practice-page" aria-busy={!ready}>
      <div className="flex items-center justify-between gap-2">
        <ScriptToggle
          value={script}
          disabled={!ready}
          onChange={(next) => {
            // Stay on the same row when switching script.
            const group = kanaSets[next][setIndex] ?? kanaSets[next][0]
            preferencesStore.update((current) => ({ ...current, script: next, group: group.id }))
          }}
        />
        <select aria-label="Practice set" disabled={!ready} value={set.id} onChange={(event) => openSet(event.target.value)} className="field min-w-0 max-w-60 flex-1 text-sm font-semibold">
          {sets.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>

      <div className={ready ? '' : 'awaiting-saved'}>
        <div className="mt-3 lg:mt-7">
          <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
            {finished ? `${set.kana.length * ROUNDS} writes done` : step === 'review' ? 'Compare with the model' : (
              <>
                Write{' '}
                {help === 'memory'
                  ? 'from memory'
                  : <span lang="ja" className="whitespace-nowrap font-normal">{set.kana.map(({ character }) => character).join(' ')}</span>}
              </>
            )}
          </h1>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">
            {finished
              ? 'Here is your writing from all three rounds.'
              : step === 'review'
                ? `Round ${round + 1} of ${ROUNDS}. Tap any kana to redo it.`
                : `Round ${round + 1} of ${ROUNDS}: ${title.toLowerCase()}. ${hint}`}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-track" role="progressbar" aria-label="Rounds done" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="mt-3 lg:mt-8">
          {finished ? <SessionSummary set={set} session={session} /> : step === 'review' ? (
            <RoundReview set={set} boxes={boxes} onRedo={redo} />
          ) : (
            <ol className="writing-boxes" aria-label={`Round ${round + 1} writing boxes`}>
              {set.kana.map((kana, index) => (
                <WritingBox
                  key={`${set.id}-${round}-${index}`}
                  index={index}
                  kana={kana}
                  box={boxes[index] ?? EMPTY_BOX}
                  help={help}
                  onStroke={addStroke}
                  onUndo={undo}
                  onKeyboardWrite={writeWithKeyboard}
                />
              ))}
            </ol>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 lg:mt-8">
          {finished ? (
            <>
              <button type="button" className="secondary-button" onClick={restart}>Practice again</button>
              <button type="button" className={deck ? 'secondary-button' : 'primary-button'} onClick={nextSet}>Next set</button>
              {deck && (
                <Link href={`/kana/${encodeURIComponent(deck)}`} className="primary-button">
                  Practice words with <span lang="ja">{deck}</span>
                </Link>
              )}
            </>
          ) : step === 'review' ? (
            <button type="button" className="primary-button w-full sm:w-48" onClick={continueSession}>
              {round === ROUNDS - 1 ? 'Finish' : 'Next round'}
            </button>
          ) : (
            <>
              <p className="mr-auto w-24 text-xs text-muted sm:w-auto sm:text-sm" aria-live="polite">
                {emptyCount === 0 ? 'All boxes written' : `${emptyCount} ${emptyCount === 1 ? 'box' : 'boxes'} left to write`}
              </p>
              <button type="button" className="primary-button flex-1 sm:w-48 sm:flex-none" disabled={!ready || emptyCount > 0} onClick={finishWriting}>
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
