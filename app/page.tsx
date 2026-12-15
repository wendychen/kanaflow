import { PracticeSession } from '@/components/practice/practice-session'
import { vocabularyByKana } from './vocabulary'

export default function Page() {
  return <PracticeSession deckKana={Object.keys(vocabularyByKana)} />
}
