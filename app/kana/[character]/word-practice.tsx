'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Eye, Volume2, VolumeX, X } from 'lucide-react'
import type { VocabularyWord } from '../../vocabulary'
import { QuizResult } from './quiz-result'
import {
  addRecord,
  createAttemptStore,
  createQuizStore,
  createWordStore,
  preferencesStore,
  recordPracticeDay,
  useStored,
  type QuizAnswer,
  type WordsRecord,
} from '@/lib/practice-storage'
import { currentAnswers, quizScore, summarizeQuiz } from '@/lib/quiz'
import { JlptBadge } from '@/components/jlpt-badge'
import type { JlptLevel } from '@/lib/jlpt-levels'
import { normalizeRomaji } from '@/lib/romaji'
import { speak } from '@/lib/speech'
import { useAutoplay } from '@/lib/use-autoplay'

type WordPracticeProps = { character: string; words: (VocabularyWord & { level?: JlptLevel })[]; availableKana: string[] }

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
  return <DeckSession key={character} character={character} words={words} />
}

/** The quiz, then its result. WordDeck remounts for each run, so typing and scroll position reset too. */
function DeckSession({ character, words }: Omit<WordPracticeProps, 'availableKana'>) {
  const [result, setResult] = useState<WordsRecord | null>(null)
  if (result) return <QuizResult result={result} onRestart={() => setResult(null)} />
  return <WordDeck character={character} words={words} onFinish={setResult} />
}

type WordDeckProps = Omit<WordPracticeProps, 'availableKana'> & { onFinish: (result: WordsRecord) => void }

function WordDeck({ character, words, onFinish }: WordDeckProps) {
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

  const quizStore = useMemo(() => createQuizStore(character), [character])
  const quiz = useStored(quizStore)
  const run = quiz && learnedWords && attemptedWords ? currentAnswers(quiz, learnedWords, attemptedWords) : null
  const { answered: answeredCount, correct: correctCount } = quizScore(words, run ?? {})
  const allAnswered = run !== null && answeredCount === words.length

  // A link such as /kana/え#えき opens on that word's card.
  useEffect(() => {
    let name = ''
    try {
      name = decodeURIComponent(window.location.hash.slice(1))
    } catch {
      return
    }
    const index = words.findIndex(({ kana }) => kana === name)
    const carousel = carouselRef.current
    if (index < 0 || !carousel) return
    setActiveIndex(index)
    carousel.scrollTo({ left: index * carousel.clientWidth, behavior: 'instant' })
  }, [words])

  useEffect(() => () => {
    window.clearTimeout(celebrationTimer.current)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  // These read the stores directly, because Enter, blur and click can fire before a re-render.
  const readRun = () => currentAnswers(quizStore.get(), wordStore.get(), attemptStore.get())

  const celebrate = (message: string) => {
    setCelebration(message)
    window.clearTimeout(celebrationTimer.current)
    celebrationTimer.current = window.setTimeout(() => setCelebration(''), 1800)
  }

  const finish = () => {
    const current = readRun()
    // Also guards against a second tab that already finished this run.
    if (quizScore(words, current).answered < words.length) return
    const record = addRecord(summarizeQuiz(character, words, current)) as WordsRecord
    recordPracticeDay(0)
    quizStore.update(() => ({ started: true, answers: {} }))
    onFinish(record)
  }

  const saveAnswer = (kana: string, answer: QuizAnswer) => {
    const next = { ...readRun(), [kana]: answer }
    quizStore.update(() => ({ started: true, answers: next }))
    // With nothing left to retry, the result opens by itself.
    if (quizScore(words, next).resolved === words.length) finish()
  }

  /** Returns whether the card is settled: correct or revealed. */
  const checkAnswer = (index: number) => {
    const word = words[index]
    if (!word) return false
    const current = readRun()
    const previous = current[word.kana]
    if (previous && previous.result !== 'missed') return true
    const answer = normalizeRomaji(answers[index] ?? '')
    if (!answer) return false

    const acceptedAnswers = [word.romaji, ...(word.alternatives ?? [])]
    const isCorrect = acceptedAnswers.some((acceptedAnswer) => normalizeRomaji(acceptedAnswer) === answer)
    setIncorrect((latest) => ({ ...latest, [index]: !isCorrect }))
    if (isCorrect) {
      if (!wordStore.get().includes(word.kana)) wordStore.update((learned) => [...learned, word.kana])
      recordPracticeDay()
      celebrate('Correct!')
    } else if (!previous && quizScore(words, current).answered === words.length - 1) {
      celebrate(`All ${words.length} answered!`)
    }
    if (isCorrect || !previous) {
      saveAnswer(word.kana, { result: isCorrect ? 'correct' : 'missed', firstTry: isCorrect && !previous })
    }
    return isCorrect
  }

  const reveal = (index: number) => {
    const word = words[index]
    setAnswers((current) => ({ ...current, [index]: word.romaji }))
    saveAnswer(word.kana, { result: 'revealed', firstTry: false })
    speak(word.kana)
    answerInputRefs.current[index]?.focus({ preventScroll: true })
  }

  const preferences = useStored(preferencesStore)
  const autoplay = preferences !== null && !preferences.muted
  useAutoplay(words[activeIndex].kana, activeIndex, autoplay, carouselRef)

  const toggleAutoplay = () => {
    if (autoplay && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    preferencesStore.update((current) => ({ ...current, muted: !current.muted }))
  }

  const submit = (index: number) => {
    let target = index
    if (checkAnswer(index)) {
      target = index + 1
      // After the last card, go back to the first one still open.
      if (target >= words.length) {
        const latest = readRun()
        const open = words.findIndex(({ kana }) => !latest[kana] || latest[kana].result === 'missed')
        target = open >= 0 ? open : index
      }
    }
    // preventScroll keeps the page still. The carousel handles the sideways move.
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
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            data-autoplay
            disabled={preferences === null}
            aria-pressed={autoplay}
            onClick={toggleAutoplay}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${autoplay ? 'border-brand bg-card text-brand' : 'border-line bg-sand text-muted'}`}
          >
            {autoplay ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
            Autoplay
          </button>
          {/* Phones already have the Words tab. */}
          <Link href="/words" className="hidden min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4 sm:inline-flex">
            All decks
          </Link>
        </div>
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
                {run ? answeredCount : '–'} answered · <span className="font-semibold text-correct">{run ? correctCount : '–'} correct</span>
              </p>
            </div>
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap text-sm font-bold text-ink" role="status">{celebration}</p>
            {allAnswered && !celebration && (
              <button type="button" data-finish onClick={finish} className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-brand text-sm font-bold leading-5 text-card hover:bg-brand-dark">
                See result
                <span className="text-xs font-normal leading-4">{correctCount} of {words.length} correct</span>
              </button>
            )}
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
            const saved = run?.[word.kana]?.result
            const isSettled = saved === 'correct' || saved === 'revealed'
            const isMissed = incorrect[index] ?? saved === 'missed'
            const result = isSettled ? saved : isMissed ? 'incorrect' : undefined
            const inputId = `romaji-answer-${index}`
            const feedbackId = `romaji-feedback-${index}`
            const fieldTone = result === 'correct'
              ? 'border-correct bg-[#f2f8ee]'
              : result === 'incorrect'
                ? 'border-missed bg-[#fff4ef]'
                : result === 'revealed'
                  ? 'border-gold bg-[#fff7dd]'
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
                      {word.level && <JlptBadge level={word.level} />}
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
                        value={answers[index] ?? (isSettled ? word.romaji : '')}
                        disabled={run === null}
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
                        readOnly={isSettled}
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
                        {isSettled ? 'Next' : 'Check'}
                      </button>
                    </form>
                    {/* Fixed height, so showing or revealing never resizes the card. */}
                    <div className="mt-1 flex h-11 items-center justify-between gap-2">
                      <p id={feedbackId} className={`min-w-0 truncate text-xs leading-5 ${result === 'correct' ? 'text-correct' : result === 'revealed' ? 'text-ink' : 'text-missed'}`} aria-live="polite">
                        {result === 'correct' && <><Check className="mr-1 inline size-4" aria-hidden="true" />Correct</>}
                        {result === 'incorrect' && <><X className="mr-1 inline size-4" aria-hidden="true" />Not quite.</>}
                        {result === 'revealed' && <>Answer: <strong>{word.romaji}</strong></>}
                      </p>
                      {saved === 'missed' && (
                        <button type="button" data-reveal onClick={() => reveal(index)} className="inline-flex h-11 shrink-0 items-center gap-1.5 px-2 text-xs font-semibold text-brand underline underline-offset-4">
                          <Eye className="size-4" aria-hidden="true" />Show answer
                        </button>
                      )}
                    </div>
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
