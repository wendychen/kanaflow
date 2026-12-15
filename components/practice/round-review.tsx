import { Check } from 'lucide-react'
import { InkDrawing } from './ink-drawing'
import { readingOf, type KanaSet } from '@/lib/kana-sets'
import type { Box } from '@/lib/practice-storage'

/** The learner's writing beside the model. Tapping a pair redoes that kana. */
export function RoundReview({ set, boxes, onRedo }: { set: KanaSet; boxes: Box[]; onRedo: (index: number) => void }) {
  return (
    <ul className="review-grid" aria-label="Your writing beside the model">
      {set.kana.map((kana, index) => (
        <li key={kana.character}>
          <button
            type="button"
            data-review
            onClick={() => onRedo(index)}
            aria-label={`Redo ${kana.character} (${readingOf(kana)})`}
            className="w-full rounded-2xl border border-line bg-card p-2 text-left hover:bg-sand"
          >
            <span className="grid grid-cols-2 gap-1.5">
              <span className="writing-pad block border-line">
                <InkDrawing ink={boxes[index]?.ink ?? []} />
                {boxes[index]?.byKeyboard && !boxes[index].ink.length && <Check className="absolute inset-0 m-auto size-7 text-correct" aria-hidden="true" />}
              </span>
              <span className="writing-pad block border-line">
                <span lang="ja" aria-hidden="true" className="guide-kana !text-ink">{kana.character}</span>
              </span>
            </span>
            <span className="mt-1.5 flex justify-between px-1 text-xs text-muted">
              <span>Yours</span>
              <span>Model: {readingOf(kana)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
