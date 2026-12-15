'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { RotateCcw } from 'lucide-react'
import type { WordsRecord } from '@/lib/practice-storage'

export function QuizResult({ result, onRestart }: { result: WordsRecord; onRestart: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])
  const revealed = result.review.filter((word) => word.revealed).length

  const stats = [
    ['Correct', `${result.correct} / ${result.total}`],
    ['First try', `${result.firstTry} / ${result.total}`],
    ['Revealed', String(revealed)],
  ]

  return (
    <section className="page max-w-2xl" data-result>
      <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
        Result for <span lang="ja" className="font-normal">{result.name}</span>
      </h1>
      <p className="mt-1 text-sm text-muted">Saved to your records. The quiz is reset and ready to go again.</p>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {stats.map(([label, value]) => (
          <div key={label} className="panel p-3 text-center">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {result.review.length > 0 && (
        <div className="panel mt-3 p-3">
          <h2 className="text-sm font-semibold">Review these words</h2>
          <ul className="mt-2 divide-y divide-line">
            {result.review.map(({ kana, romaji }) => (
              <li key={kana} className="flex justify-between gap-3 py-2">
                <span lang="ja" className="font-serif text-lg">{kana}</span>
                <span className="text-sm text-muted">{romaji}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="primary-button flex-1" onClick={onRestart}>
          <RotateCcw className="size-4" aria-hidden="true" />Practice again
        </button>
        <Link href="/words" className="secondary-button">Choose a deck</Link>
        <Link href="/progress" className="secondary-button">See records</Link>
      </div>
    </section>
  )
}
