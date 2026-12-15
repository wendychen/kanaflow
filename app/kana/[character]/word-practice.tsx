'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Volume2, X } from 'lucide-react'
import type { VocabularyWord } from '../../vocabulary'
import { normalizeRomaji } from '@/lib/romaji'
import { createAttemptStore, createWordStore, recordPracticeDay, useSaveFailed, useStored } from '@/lib/practice-storage'

function speakWord(word: string) {
  if (!('speechSynthesis' in window)) return false

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.85
  window.speechSynthesis.speak(utterance)
  return true
}

type WordPracticeProps = { character: string; words: VocabularyWord[]; availableKana: string[] }

export default function WordPractice({ character, words, availableKana }: WordPracticeProps) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [incorrect, setIncorrect] = useState<Record<number, boolean>>({})
  const wordStore = useMemo(() => createWordStore(character), [character])
  const learnedWords = useStored(wordStore)
  const attemptStore = useMemo(() => createAttemptStore(character), [character])
  const attemptedWords = useStored(attemptStore)
  const saveFailed = useSaveFailed()
  const [celebration, setCelebration] = useState('')
  const [audioMessage, setAudioMessage] = useState('')
  const answerInputRefs = useRef<Array<HTMLInputElement | null>>([])
  const carouselRef = useRef<HTMLOListElement | null>(null)
  const celebrationTimer = useRef<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const correctCount = words.filter(({ kana }) => learnedWords?.includes(kana)).length
  // Progress counts answers, right or wrong. Solved words count too, as they predate the attempt store.
  const answeredCount = words.filter(({ kana }) => attemptedWords?.includes(kana) || learnedWords?.includes(kana)).length

  useEffect(() => () => {
    if (celebrationTimer.current !== null) window.clearTimeout(celebrationTimer.current)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  /** Returns whether the word is solved. Reads the store directly because Enter and blur fire before a re-render. */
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
      message = '正解！その調子。'
    }
    const solved = wordStore.get()
    const attempted = attemptStore.get()
    if (isCorrect && words.every(({ kana }) => solved.includes(kana))) message = `全${words.length}語クリア！`
    else if (isFirstAttempt && words.every(({ kana }) => attempted.includes(kana) || solved.includes(kana))) message = `全${words.length}語に回答！`
    if (message) {
      setCelebration(message)
      if (celebrationTimer.current !== null) window.clearTimeout(celebrationTimer.current)
      celebrationTimer.current = window.setTimeout(() => setCelebration(''), 1800)
    }
    return isCorrect
  }

  const playWord = (word: string) => {
    setAudioMessage(speakWord(word) ? '' : 'このブラウザーでは音声を再生できません。')
  }

  const goToSlide = (index: number) => {
    const carousel = carouselRef.current
    if (!carousel || words.length === 0) return

    const nextIndex = Math.min(Math.max(index, 0), words.length - 1)
    setActiveIndex(nextIndex)
    carousel.scrollTo({ left: nextIndex * carousel.clientWidth, behavior: 'smooth' })
  }

  return (
    <main className="min-h-screen bg-[#f7f1e5] text-[#2f2b27]">
      <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-5 sm:px-7 sm:pt-7">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/gojuon" className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 py-2 text-sm font-semibold text-[#675c52] transition hover:bg-[#efe4d2] hover:text-[#be3a2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e]">
            <ArrowLeft className="size-4" aria-hidden="true" />
            五十音表へ戻る
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center text-xs font-semibold text-[#be3a2e] underline decoration-[#d9b4a4] underline-offset-4 hover:text-[#8d2923]">
            書き練習へ
          </Link>
        </header>

        <section className="mt-7">
          <p className="mb-1 text-xs font-semibold tracking-[0.15em] text-[#be3a2e]">聞いて、書いてみよう</p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">「{character}」の単語カード</h1>
          <p className="mt-2 text-sm text-[#675c52]">写真を見て、発音を聞き、ローマ字で答えよう。</p>
        </section>

        {words.length === 0 ? (
          <section className="mt-7 rounded-3xl border border-[#e8dac5] bg-[#fffaf0] p-7 text-center shadow-[0_12px_35px_rgba(98,70,41,0.06)] sm:p-10">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#f9ecd8] text-[#be3a2e]"><BookOpen className="size-6" aria-hidden="true" /></div>
            <h2 className="mt-4 font-serif text-xl font-semibold">「{character}」の単語リストは準備中です</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#675c52]">今は「{availableKana.join('・')}」の単語を練習できます。五十音表に戻って、別の文字を見ることもできます。</p>
            <Link href="/gojuon" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#be3a2e] px-5 py-2.5 text-sm font-semibold text-[#fff8e8] transition hover:bg-[#a72f27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e] focus-visible:ring-offset-2">
              五十音表へ戻る
            </Link>
          </section>
        ) : (
          <>
            <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-[#e7dac8]" role="progressbar" aria-label="回答した単語" aria-valuemin={0} aria-valuemax={words.length} aria-valuenow={answeredCount} aria-valuetext={`回答 ${answeredCount}、正解 ${correctCount}`}>
              <div className="h-full bg-[#537d4d] transition-all" style={{ width: `${(correctCount / words.length) * 100}%` }} />
              <div className="h-full bg-[#e7b33b] transition-all" style={{ width: `${((answeredCount - correctCount) / words.length) * 100}%` }} />
            </div>

            <div className="word-card-width mx-auto mt-4 flex items-center gap-2">
              {/* Always rendered at a fixed height: feedback recolors this block, so the card below never moves. */}
              <div className={`relative h-11 min-w-0 flex-1 rounded-xl border transition-colors duration-300 ${celebration ? 'border-[#e7b33b] bg-[#f8df9c]' : 'border-[#e8dac5] bg-[#efe4d2]'}`}>
                <div className={`absolute inset-0 flex flex-col items-center justify-center whitespace-nowrap tabular-nums text-[#675c52] ${celebration ? 'invisible' : ''}`}>
                  <p className="text-sm font-semibold leading-5" aria-live="polite">
                    {activeIndex + 1} / {words.length}<span className="ml-1 text-xs font-normal">語</span>
                  </p>
                  <p className="text-xs leading-4">
                    回答 {learnedWords ? answeredCount : '–'}・<span className="font-semibold text-[#446b3f]">正解 {learnedWords ? correctCount : '–'}</span>
                  </p>
                </div>
                <p className="absolute inset-0 flex items-center justify-center overflow-hidden whitespace-nowrap px-1 text-xs font-bold text-[#332d28]" role="status">
                  {celebration}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="前の単語"
                  className="grid size-11 place-items-center rounded-full border border-[#dfd2bf] bg-[#fffaf0] text-[#6c5d51] transition hover:bg-[#f2e5d2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex + 1)}
                  disabled={activeIndex === words.length - 1}
                  aria-label="次の単語"
                  className="grid size-11 place-items-center rounded-full border border-[#dfd2bf] bg-[#fffaf0] text-[#6c5d51] transition hover:bg-[#f2e5d2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <ol
              ref={carouselRef}
              onScroll={(event) => {
                const carousel = event.currentTarget
                if (carousel.clientWidth === 0) return
                const nextIndex = Math.round(carousel.scrollLeft / carousel.clientWidth)
                setActiveIndex((current) => current === nextIndex ? current : nextIndex)
              }}
              aria-label="単語カード"
              className="word-card-width relative mx-auto mt-3 flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {words.map((word, index) => {
                // Until the learner types again, a missed word stays marked, including after a reload.
                const isMissed = incorrect[index] ?? attemptedWords?.includes(word.kana)
                const result = learnedWords?.includes(word.kana) ? 'correct' : isMissed ? 'incorrect' : undefined
                const inputId = `romaji-answer-${index}`
                const feedbackId = `romaji-feedback-${index}`
                const inputStateClass = result === 'correct'
                  ? 'border-[#537d4d] bg-[#f2f8ee]'
                  : result === 'incorrect'
                    ? 'border-[#a53a2c] bg-[#fff4ef]'
                    : 'border-[#8f8173] bg-[#fffaf0]'

                return (
                  <li key={`${word.kana}-${index}`} className="min-w-0 flex-[0_0_100%] snap-center px-1 pb-1">
                    <article className="overflow-hidden rounded-3xl border border-[#e8dac5] bg-[#fffaf0] shadow-[0_12px_35px_rgba(98,70,41,0.08)]">
                      <figure className="relative aspect-[4/5] overflow-hidden bg-[#efe4d2]">
                        <Image
                          src={word.imageUrl}
                          alt={word.imageAlt}
                          fill
                          sizes="(max-width: 384px) 100vw, 352px"
                          loading={index < 3 ? 'eager' : 'lazy'}
                          // The slight zoom hides dark edge lines baked into the さ photos.
                          className="scale-[1.03] object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => playWord(word.kana)}
                          aria-label={`「${word.kana}」の発音を聞く`}
                          className="absolute right-4 top-4 grid size-12 place-items-center rounded-full border border-white/70 bg-[#fffaf0]/90 text-[#be3a2e] shadow-sm backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e]"
                        >
                          <Volume2 className="size-5" aria-hidden="true" />
                        </button>
                      </figure>
                      <div className="p-4 sm:p-6">
                        <div className="mb-3 flex items-baseline justify-between gap-3">
                          <span className="font-serif text-2xl font-semibold text-[#332d28] sm:text-3xl" lang="ja">{word.kana}</span>
                          <span className="truncate text-xs text-[#675c52] sm:text-sm">{word.imageCaption}</span>
                        </div>
                        <label htmlFor={inputId} className="sr-only">「{word.kana}」のローマ字</label>
                        <input
                          ref={(input) => {
                            answerInputRefs.current[index] = input
                          }}
                          id={inputId}
                          type="text"
                          value={answers[index] ?? (result === 'correct' ? word.romaji : '')}
                          disabled={learnedWords === null}
                          onFocus={() => {
                            setActiveIndex(index)
                            const carousel = carouselRef.current
                            if (carousel) carousel.scrollTo({ left: index * carousel.clientWidth, behavior: 'smooth' })
                          }}
                          onChange={(event) => {
                            setAnswers((current) => ({ ...current, [index]: event.target.value }))
                            setIncorrect((current) => ({ ...current, [index]: false }))
                          }}
                          onKeyDown={(event) => {
                            if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
                            event.preventDefault()
                            if (checkAnswer(index)) answerInputRefs.current[index + 1]?.focus({ preventScroll: true })
                          }}
                          onBlur={() => checkAnswer(index)}
                          readOnly={result === 'correct'}
                          aria-invalid={result === 'incorrect'}
                          aria-describedby={feedbackId}
                          autoCapitalize="none"
                          autoComplete="off"
                          spellCheck={false}
                          inputMode="text"
                          placeholder="ローマ字で入力"
                          className={`w-full rounded-xl border px-4 py-3 text-base text-[#332d28] outline-none placeholder:text-[#675c52] focus-visible:ring-2 focus-visible:ring-[#be3a2e] sm:text-lg ${inputStateClass}`}
                        />
                        <p id={feedbackId} className={`mt-2 h-5 truncate text-xs leading-5 ${result === 'correct' ? 'text-[#446b3f]' : result === 'incorrect' ? 'text-[#a53a2c]' : 'text-transparent'}`} aria-live="polite">
                          {result === 'correct' ? <><Check className="mr-1 inline size-4" aria-hidden="true" />正解！</> : result === 'incorrect' ? <><X className="mr-1 inline size-4" aria-hidden="true" />もう一度入力してみよう。</> : '　'}
                        </p>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ol>
            {/* Notices go below the card for the same reason. */}
            {saveFailed && <p role="alert" className="mt-3 text-sm text-[#8d2923]">このブラウザーに保存できません。ページを閉じると練習は消えます。</p>}
            {audioMessage && <p className="mt-3 text-xs text-[#675c52]" role="status">{audioMessage}</p>}

          </>
        )}
      </div>
    </main>
  )
}
