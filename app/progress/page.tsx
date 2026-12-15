import type { Metadata } from 'next'
import { deckSummaries } from '../vocabulary'
import { ProgressOverview } from './progress-overview'

export const metadata: Metadata = {
  title: 'Progress',
  description: 'Your practice days, practiced kana and solved words.',
}

export default function ProgressPage() {
  return <ProgressOverview decks={deckSummaries()} />
}
