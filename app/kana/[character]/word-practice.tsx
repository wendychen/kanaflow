'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Volume2, X } from 'lucide-react'
import type { VocabularyWord } from '../../vocabulary'
import { createAttemptStore, createWordStore, recordPracticeDay, useStored } from '@/lib/practice-storage'
import { normalizeRomaji } from '@/lib/romaji'
import { speak } from '@/lib/speech'
import { useAutoplay } from '@/lib/use-autoplay'

type WordPracticeProps = { character: string; words: VocabularyWord[]; availableKana: string[] }

function EmptyDeck({ character, availableKana }: Omit<WordPracticeProps, 'words'>) {
  return (
    <section className="page">
      <h1 className="page-title">
        No words with <span lang="ja" className="font-normal">{character}</span>
      </h1>
      <p className="mt-2 text-sm text-muted">This kana has no everyday word worth learning yet. Practice writing it, or choose a kana with words:</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {availableKana.map((kana) => (
          <li key={kana}>
            <Link href={`/kana/${encodeURIComponent(kana)}`} prefetch={false} lang="ja" className="secondary-button min-w-12 font-serif text-xl font-normal">
              {kana}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function WordPractice({ character, words, availableKana }: WordPracticeProps) {
  if (words.length === 0) return <EmptyDeck character={character} availableKana={availableKana} />
  return <WordDeck character={character} words={words} />
}

function WordDeck({ character, words }: Omit<WordPracticeProps, 'availableKana'>) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [incorrect, setIncorrect] = useState<Record<number, boolean>>({})
  const wordStore = useMemo(() => createWordStore(character), [character])
  const learnedWords = useStored(wordStore)
  const attemptStore = useMemo(() => createAttemptStore(character), [character])
  const attemptedWords = useStored(attemptStore)
  const [celebration, setCelebration] = useState('')
  const [audioMessage, setAudioMessage] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const answerInputRefs = useRef<Array<HTMLInputElement | null>>([])
  const carouselRef = useRef<HTMLOListElement | null>(null)
  const celebrationTimer = useRef<number | undefined>(undefined)

  const correctCount = words.filter(({ kana }) => learnedWords?.includes(kana)).length
  // Progress counts answers, right or wrong. Solved words count too, as they predate the attempt store.
  const answeredCount = words.filter(({ kana }) => attemptedWords?.includes(kana) || learnedWords?.includes(kana)).length

  useEffect(() => () => {
    window.clearTimeout(celebrationTimer.current)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  /** Returns whether the word is solved. Reads the store directly because Enter, blur and click can fire before a re-render. */
  const checkAnswer = (index: number) => {
    const word = words[index]
    if (!word) return false
    if (wordStore.get().includes(word.kana)) return true
    const answer = normalizeRomaji(answers[index] ?? '')
    if (!answer) return false

    const acceptedAnswers = [word.romaji, ...(word.alternatives ?? [])]
    const isCorrect = acceptedAnswers.some((acceptedAnswer) => normalizeRomaji(acceptedAnswer) === answer)
    setIncorrect((current) => ({ ...current, [index]: !isCorrect }))
    const isFirstAttempt = !attemptStore.get().includes(word.kana)
    if (isFirstAttempt) attemptStore.update((attempted) => [...attempted, word.kana])

    let message = ''
    if (isCorrect) {
      wordStore.update((learned) => [...learned, word.kana])
      recordPracticeDay()
      message = 'Correct!'
    }
    const solved = wordStore.get()
    const attempted = attemptStore.get()
    if (isCorrect && words.every(({ kana }) => solved.includes(kana))) message = `All ${words.length} correct!`
    else if (isFirstAttempt && words.every(({ kana }) => attempted.includes(kana) || solved.includes(kana))) message = `All ${words.length} answered!`
    if (message) {
      setCelebration(message)
      window.clearTimeout(celebrationTimer.current)
      celebrationTimer.current = window.setTimeout(() => setCelebration(''), 1800)
    }
    return isCorrect
  }

  useAutoplay(words[activeIndex].kana, activeIndex, carouselRef)

  const submit = (index: number) => {
    // preventScroll keeps the page still. The carousel handles the sideways move.
    const target = checkAnswer(index) ? index + 1 : index
    answerInputRefs.current[target]?.focus({ preventScroll: true })
  }

  const goToSlide = (index: number) => {
    const carousel = carouselRef.current
    if (!carousel) return
    const nextIndex = Math.min(Math.max(index, 0), words.length - 1)
    setActiveIndex(nextIndex)
    carousel.scrollTo({ left: nextIndex * carousel.clientWidth, behavior: 'smooth' })
  }

  return (
    <section className="page">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title">
          Words with <span lang="ja" className="font-normal">{character}</span>
        </h1>
        <Link href="/words" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4">
          All decks
        </Link>
      </div>

      <div className="mb-3 mt-1 flex h-1.5 overflow-hidden rounded-full bg-track lg:mb-6 lg:mt-3" role="progressbar" aria-label="Words answered" aria-valuemin={0} aria-valuemax={words.length} aria-valuenow={answeredCount} aria-valuetext={`${answeredCount} answered, ${correctCount} correct`}>
        <div className="h-full bg-correct transition-all" style={{ width: `${(correctCount / words.length) * 100}%` }} />
        <div className="h-full bg-gold transition-all" style={{ width: `${((answeredCount - correctCount) / words.length) * 100}%` }} />
      </div>

      <div className="word-stage">
        <div className="word-controls">
          {/* Always rendered at a fixed height: feedback recolors this block, so the card never moves. */}
          <div className={`relative h-12 min-w-0 flex-1 rounded-xl border transition-colors duration-300 ${celebration ? 'border-[#e7b33b] bg-[#f8df9c]' : 'border-line bg-sand'}`}>
            <div className={`absolute inset-0 flex flex-col items-center justify-center whitespace-nowrap tabular-nums text-muted ${celebration ? 'invisible' : ''}`}>
              <p className="text-sm font-semibold leading-5" aria-live="polite">Card {activeIndex + 1} of {words.length}</p>
              <p className="text-xs leading-4">
                {learnedWords ? answeredCount : '–'} answered · <span className="font-semibold text-correct">{learnedWords ? correctCount : '–'} correct</span>
              </p>
            </div>
            <p className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-sm font-bold text-ink" role="status">{celebration}</p>
          </div>
          <button type="button" onClick={() => goToSlide(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous word" className="icon-button border border-line bg-card">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => goToSlide(activeIndex + 1)} disabled={activeIndex === words.length - 1} aria-label="Next word" className="icon-button border border-line bg-card">
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        <ol
          ref={carouselRef}
          onScroll={(event) => {
            const carousel = event.currentTarget
            if (carousel.clientWidth === 0) return
            const nextIndex = Math.round(carousel.scrollLeft / carousel.clientWidth)
            setActiveIndex((current) => (current === nextIndex ? current : nextIndex))
          }}
          aria-label="Word cards"
          className="relative flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {words.map((word, index) => {
            // Until the learner types again, a missed word stays marked, including after a reload.
            const isMissed = incorrect[index] ?? attemptedWords?.includes(word.kana)
            const result = learnedWords?.includes(word.kana) ? 'correct' : isMissed ? 'incorrect' : undefined
            const inputId = `romaji-answer-${index}`
            const feedbackId = `romaji-feedback-${index}`
            const fieldTone = result === 'correct'
              ? 'border-correct bg-[#f2f8ee]'
              : result === 'incorrect'
                ? 'border-missed bg-[#fff4ef]'
                : ''

            return (
              <li key={word.kana} className="min-w-0 flex-[0_0_100%] snap-center">
                <article className="word-card">
                  <figure className="relative mx-auto aspect-[4/5] w-[var(--photo)] overflow-hidden bg-sand md:w-full">
                    {word.imageUrl ? <Image
                      src={word.imageUrl}
                      alt={word.meaning}
                      fill
                      sizes="(max-width: 448px) 100vw, 416px"
                      loading={index < 3 ? 'eager' : 'lazy'}
                      // The slight zoom hides dark edge lines baked into the さ photos.
                      className="scale-[1.03] object-cover"
                    /> : (
                      <div data-placeholder className="word-placeholder">
                        <span lang="ja" aria-hidden="true" style={{ fontSize: `${Math.min(30, 84 / word.kana.length)}cqw` }}>{word.kana}</span>
                      </div>
                    )}
                  </figure>
                  <div className="word-answer min-w-0 p-3 md:px-6 md:pb-4 md:pt-20">
                    <div className="flex min-w-0 items-center gap-2">
                      <span lang="ja" className={`min-w-0 max-w-[70%] break-all font-serif text-2xl text-ink lg:text-4xl ${/[\u30a1-\u30fa]/.test(word.kana) ? 'font-normal' : 'font-semibold'}`}>{word.kana}</span>
                      <span data-meaning className="min-w-0 flex-1 truncate text-sm text-muted">{word.meaning}</span>
                      <button
                        type="button"
                        onClick={() => setAudioMessage(speak(word.kana) ? '' : 'This browser can’t play audio.')}
                        aria-label={`Play ${word.kana}`}
                        className="icon-button border border-line text-brand"
                      >
                        <Volume2 className="size-5" aria-hidden="true" />
                      </button>
                    </div>
                    <form
                      className="mt-2 flex gap-2 md:mt-5"
                      onSubmit={(event) => {
                        event.preventDefault()
                        submit(index)
                      }}
                    >
                      <label htmlFor={inputId} className="sr-only">Romaji for {word.kana}</label>
                      <input
                        ref={(input) => {
                          answerInputRefs.current[index] = input
                        }}
                        id={inputId}
                        type="text"
                        value={answers[index] ?? (result === 'correct' ? word.romaji : '')}
                        disabled={learnedWords === null}
                        onFocus={() => goToSlide(index)}
                        onChange={(event) => {
                          setAnswers((current) => ({ ...current, [index]: event.target.value }))
                          setIncorrect((current) => ({ ...current, [index]: false }))
                        }}
                        onKeyDown={(event) => {
                          // Enter that confirms an IME conversion must not submit.
                          if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
                        }}
                        onBlur={() => checkAnswer(index)}
                        readOnly={result === 'correct'}
                        aria-invalid={result === 'incorrect'}
                        aria-describedby={feedbackId}
                        autoCapitalize="none"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder="Type romaji"
                        className={`field h-12 w-full min-w-0 flex-1 text-base placeholder:text-muted ${fieldTone}`}
                      />
                      <button type="submit" className="primary-button w-20 shrink-0 px-2">
                        {result === 'correct' ? 'Next' : 'Check'}
                      </button>
                    </form>
                    <p id={feedbackId} className={`mt-1 h-5 truncate text-xs leading-5 ${result === 'correct' ? 'text-correct' : 'text-missed'}`} aria-live="polite">
                      {result === 'correct' && <><Check className="mr-1 inline size-4" aria-hidden="true" />Correct</>}
                      {result === 'incorrect' && <><X className="mr-1 inline size-4" aria-hidden="true" />Not quite. Try again.</>}
                    </p>
                  </div>
                </article>
              </li>
            )
          })}
        </ol>
      </div>
      {/* Below the card, so it cannot push the card down. */}
      {audioMessage && <p className="mt-3 text-center text-xs text-muted" role="status">{audioMessage}</p>}
    </section>
  )
}
