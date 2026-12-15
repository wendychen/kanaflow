import Link from 'next/link'
import { Volume2 } from 'lucide-react'
import type { Phrase, StudyWord } from './resolve'
import { JlptBadge } from '@/components/jlpt-badge'
import { speak } from '@/lib/speech'

export function PhraseCard({ phrase }: { phrase: Phrase }) {
  const words = new Map<string, StudyWord>()
  for (const { word } of phrase.segments) if (word) words.set(word.kana, word)

  return (
    <li data-phrase className="panel p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            {phrase.english}
            {phrase.level && <JlptBadge level={phrase.level} />}
          </p>
          <p lang="ja" className="mt-2 text-lg leading-snug text-ink">
            {phrase.segments.map(({ text, word }, index) => (
              <span key={index} className={word ? 'font-bold text-brand' : ''}>{text}</span>
            ))}
          </p>
          <p lang="ja" className="mt-1 text-sm text-muted">{phrase.japanese}</p>
          <p className="mt-0.5 text-xs text-muted">{phrase.romaji}</p>
        </div>
        <button type="button" className="icon-button border border-line text-brand" onClick={() => speak(phrase.japanese)} aria-label={`Play: ${phrase.english}`}>
          <Volume2 className="size-5" aria-hidden="true" />
        </button>
      </div>
      {words.size > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Words in this phrase">
          {[...words.values()].map(({ kana, meaning, level, href }) => {
            const content = (
              <>
                <span lang="ja" className="text-sm font-semibold text-ink">{kana}</span>
                <span>{meaning}</span>
                {level && <JlptBadge level={level} />}
              </>
            )
            return (
              <li key={kana}>
                {href ? (
                  <Link href={href} prefetch={false} data-word-link className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-field-line bg-card px-2.5 text-xs text-muted hover:bg-sand">
                    {content}
                    <span aria-hidden="true" className="text-brand">›</span>
                  </Link>
                ) : (
                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-dashed border-line px-2.5 text-xs text-muted">
                    {content}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}
