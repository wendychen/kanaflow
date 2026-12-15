'use client'

import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { PhraseCard } from './phrase-card'
import { StopPhotoFigure } from './stop-photo'
import { TourMap } from './tour-map'
import type { Tour } from './resolve'
import { preferencesStore, tokyoViewStore, useStored } from '@/lib/practice-storage'
import { speak } from '@/lib/speech'

const LEVELS = [5, 4, 3, 2, 1] as const

type TokyoGuideProps = { tours: Tour[]; emergency: { number: string; label: string }[]; checkedOn: string }

export function TokyoGuide({ tours, emergency, checkedOn }: TokyoGuideProps) {
  // Saved, so coming back from a word card reopens the same stop.
  const saved = useStored(tokyoViewStore)
  const [level, setLevel] = useState(0)
  const tour = tours.find(({ id }) => id === saved?.tour) ?? tours[0]
  const selected = Math.min(saved?.stop ?? 0, tour.stops.length - 1)
  const stop = tour.stops[selected]

  const selectStop = (index: number) => {
    tokyoViewStore.update(() => ({ tour: tour.id, stop: index }))
    // Choosing a stop is a tap, so browsers allow the sound. The Autoplay switch on word cards mutes it.
    if (!preferencesStore.get().muted) speak(tour.stops[index].reading)
  }
  // With a level chosen, the whole tour is searched, as one stop has too few phrases to filter.
  const groups = (level ? tour.stops : [stop])
    .map(({ id, name, phrases }) => ({ id, name, phrases: phrases.filter((phrase) => !level || phrase.level === level) }))
    .filter(({ phrases }) => phrases.length > 0)

  return (
    <section className="page" aria-busy={saved === null}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="page-title">Tokyo guide</h1>
        <div role="group" aria-label="Tour" className="flex rounded-xl bg-sand">
          {tours.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              disabled={saved === null}
              aria-pressed={id === tour.id}
              onClick={() => tokyoViewStore.update(() => ({ tour: id, stop: 0 }))}
              className={`min-h-11 rounded-xl border px-4 text-sm font-semibold ${id === tour.id ? 'border-line bg-card text-brand' : 'border-transparent text-muted'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-muted">{tour.summary}</p>

      <div className={`mt-3 gap-4 lg:grid lg:grid-cols-2 lg:items-start ${saved ? '' : 'invisible'}`}>
        <div className="min-w-0 lg:sticky lg:top-6">
          {saved && <TourMap stops={tour.stops} selected={selected} onSelect={selectStop} />}
          <ol aria-label="Stops" className="mt-2 flex gap-2 overflow-x-auto p-1 lg:flex-wrap lg:overflow-visible">
            {tour.stops.map(({ id, name }, index) => (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  data-stop
                  aria-pressed={index === selected}
                  onClick={() => selectStop(index)}
                  className={`flex min-h-11 max-w-64 items-center gap-2 rounded-xl border p-1 pr-3 text-xs font-semibold ${index === selected ? 'border-brand bg-brand text-card' : 'border-line bg-card text-ink'}`}
                >
                  <img src={`/tokyo/${id}-thumb.webp`} alt="" width={48} height={38} loading="lazy" decoding="async" className="h-[2.375rem] w-12 shrink-0 rounded-lg object-cover" />
                  <span className="truncate">{index + 1}. {name}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-3 min-w-0 lg:mt-0">
          <article className="panel overflow-hidden">
            {saved && <StopPhotoFigure stop={stop} />}
            <div className="p-4">
              <p className="text-xs font-semibold text-brand">Stop {selected + 1} of {tour.stops.length}: {stop.task}</p>
              <div className="mt-1 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-serif text-xl font-semibold">{stop.name}</h2>
                  <p lang="ja" className="text-sm text-muted">{stop.japanese}</p>
                  <p lang="ja" className="text-sm text-muted">{stop.reading}</p>
                </div>
                <button type="button" data-stop-sound className="icon-button border border-line text-brand" onClick={() => speak(stop.reading)} aria-label={`Play ${stop.name}`}>
                  <Volume2 className="size-5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm">{stop.guide}</p>
              <p className="mt-2 rounded-xl bg-[#f8ecc9] p-2.5 text-sm">
                <strong>Local tip:</strong> {stop.tip}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4">
                <a href={`https://www.openstreetmap.org/?mlat=${stop.at[1]}&mlon=${stop.at[0]}#map=17/${stop.at[1]}/${stop.at[0]}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-xs font-semibold text-brand underline underline-offset-4">
                  Open in OpenStreetMap
                </a>
                {stop.link && (
                  <a href={stop.link.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-xs font-semibold text-brand underline underline-offset-4">
                    {stop.link.label}
                  </a>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <button type="button" className="secondary-button flex-1" disabled={selected === 0} onClick={() => selectStop(selected - 1)}>Previous stop</button>
                <button type="button" className="primary-button flex-1" disabled={selected === tour.stops.length - 1} onClick={() => selectStop(selected + 1)}>Next stop</button>
              </div>
            </div>
          </article>

          <div className="mt-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{level ? `N${level} phrases on this tour` : 'Useful phrases here'}</h2>
            <select aria-label="JLPT level" value={level} onChange={(event) => setLevel(Number(event.target.value))} className="field text-sm">
              <option value={0}>All levels</option>
              {LEVELS.map((value) => <option key={value} value={value}>N{value}</option>)}
            </select>
          </div>
          {groups.length === 0 && <p className="py-6 text-center text-sm text-muted">No phrases at this level on this tour yet.</p>}
          {groups.map(({ id, name, phrases }) => (
            <div key={id}>
              {level > 0 && <h3 className="mt-3 text-xs font-semibold text-muted">{name}</h3>}
              <ul className="mt-2 grid gap-2">
                {phrases.map((phrase) => <PhraseCard key={phrase.english} phrase={phrase} />)}
              </ul>
            </div>
          ))}

          <section className="panel mt-4 p-3" aria-labelledby="emergency-title">
            <h2 id="emergency-title" className="text-sm font-semibold">Emergency numbers</h2>
            <dl className="mt-1 grid sm:grid-cols-2 sm:gap-x-3">
              {emergency.map(({ number, label }) => (
                <div key={number} className="flex min-h-11 items-center justify-between gap-2 border-b border-line text-xs">
                  <dt>{label}</dt>
                  <dd>
                    <a href={`tel:${number.replace('#', '%23')}`} className="inline-flex min-h-11 min-w-11 items-center justify-end whitespace-nowrap text-sm font-bold tabular-nums text-brand underline underline-offset-4">
                      {number}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <details className="mt-2 text-xs text-muted">
            <summary className="flex min-h-11 cursor-pointer items-center">About the levels and sources</summary>
            <p>
              JLPT levels are estimates, as no official word list has been published since 2010. A phrase takes the level of its hardest listed word. Grammar is not rated.
              Levels adapt yomitan-jlpt-vocab by stephenmk (CC BY-SA 4.0), from lists by Jonathan Waller (CC BY).
              Meanings are checked against JMdict by the Electronic Dictionary Research and Development Group (CC BY-SA 4.0).
              The map is by OpenFreeMap and OpenMapTiles, with data from OpenStreetMap. The dashed line is a suggested order rather than a walking route.
              Deadlines and phone numbers were checked on {checkedOn.replaceAll('-', '/')}. Phrases and tips have not been reviewed by a native speaker or a local.
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}
