import { InkDrawing } from './ink-drawing'
import type { KanaSet } from '@/lib/kana-sets'
import type { Session } from '@/lib/practice-storage'

const ROUND_NAMES = ['Trace', 'Copy', 'Memory']

export function SessionSummary({ set, session }: { set: KanaSet; session: Session }) {
  return (
    <table className="summary-table">
      <caption className="sr-only">Your writing in each round</caption>
      <thead>
        <tr>
          <th scope="col"><span className="sr-only">Round</span></th>
          {set.kana.map(({ character }) => (
            <th key={character} scope="col" lang="ja" className="pb-1 font-serif text-2xl font-normal text-ink">{character}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROUND_NAMES.map((name, round) => (
          <tr key={name}>
            <th scope="row" className="pr-2 text-left text-xs font-semibold text-muted">{name}</th>
            {set.kana.map(({ character }, index) => (
              <td key={character} className="p-0.5">
                <div className="writing-pad border-line">
                  <InkDrawing ink={session.rounds[round]?.[index]?.ink ?? []} />
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
