'use client'

import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { createBackup, importBackup, MAX_BACKUP_BYTES } from '@/lib/backup'
import { dateKey, recordsStore, useStored } from '@/lib/practice-storage'

const PAGE_SIZE = 10
const FILTERS = [['all', 'All'], ['words', 'Words'], ['writing', 'Writing']] as const

function formatWhen(iso: string) {
  const date = new Date(iso)
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return { day: dateKey(date).replaceAll('-', '/'), time }
}

export function PracticeRecords() {
  const saved = useStored(recordsStore) ?? []
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('all')
  const [shown, setShown] = useState(PAGE_SIZE)
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const records = saved.filter((record) => filter === 'all' || record.kind === filter).reverse()

  const exportFile = () => {
    try {
      const url = URL.createObjectURL(new Blob([createBackup()], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `kotobanomori-backup-${dateKey(new Date())}.json`
      link.click()
      // Safari cancels the download if the URL is revoked at once.
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
      setMessage('Backup downloaded.')
    } catch {
      setMessage('This browser blocks storage, so there is nothing to export.')
    }
  }

  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('That file is too large to be a backup.')
      const added = importBackup(await file.text())
      setMessage(`Backup merged: ${added} new ${added === 1 ? 'record' : 'records'}.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That file could not be read.')
    }
    input.value = ''
  }

  return (
    <section className="panel mt-3 p-3 sm:p-4" aria-labelledby="records-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="records-title" className="text-sm font-semibold">Practice records</h2>
        <div role="group" aria-label="Show" className="flex rounded-xl bg-sand">
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => { setFilter(value); setShown(PAGE_SIZE) }}
              className={`min-h-11 min-w-11 rounded-xl border px-3 text-xs font-semibold ${filter === value ? 'border-line bg-card text-brand' : 'border-transparent text-muted'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {records.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">Finish a quiz or a writing set to see it here.</p>
      ) : (
        <table className="records mt-2 w-full text-left text-xs sm:text-sm">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-2 pr-2 font-semibold">Date</th>
              <th scope="col" className="py-2 pr-2 font-semibold">Practice</th>
              <th scope="col" className="py-2 text-right font-semibold">Result</th>
            </tr>
          </thead>
          <tbody>
            {records.slice(0, shown).map((record) => {
              const { day, time } = formatWhen(record.at)
              return (
                <tr key={record.id} data-record className="border-t border-line align-top">
                  <td className="py-3 pr-2 tabular-nums">
                    {day}
                    <span className="block text-muted">{time}</span>
                  </td>
                  <td className="py-3 pr-2">
                    {record.kind === 'words'
                      ? <>Words with <span lang="ja">{record.name}</span></>
                      : <>Writing: {record.name}</>}
                    {record.kind === 'words' && record.review.length > 0 && (
                      <details>
                        <summary className="flex min-h-11 cursor-pointer items-center text-brand underline underline-offset-4">
                          {record.review.length} to review
                        </summary>
                        <ul>
                          {record.review.map(({ kana, romaji, revealed }) => (
                            <li key={kana} className="py-0.5">
                              <span lang="ja">{kana}</span> {romaji}{revealed ? ' (revealed)' : ''}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {record.kind === 'words' ? (
                      <>
                        <span className="font-bold">{record.correct}/{record.total}</span>
                        <span className="block text-muted">{record.firstTry} first try</span>
                      </>
                    ) : (
                      <span className="font-bold">{record.total} writes</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {records.length > shown && (
        <button type="button" className="secondary-button mt-2 w-full" onClick={() => setShown(shown + PAGE_SIZE)}>Show more</button>
      )}

      <div className="mt-3 border-t border-line pt-3">
        <h3 className="text-sm font-semibold">Backup</h3>
        <p className="mt-1 text-xs text-muted">
          Progress saves automatically in this browser. Export a file before clearing browser data or changing device, as Safari can also clear it after 7 days without a visit. Import merges and never removes progress.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className="secondary-button" onClick={exportFile}>
            <Download className="size-4" aria-hidden="true" />Export JSON
          </button>
          <button type="button" className="secondary-button" onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" aria-hidden="true" />Import JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Backup file" onChange={importFile} className="hidden" />
        </div>
        <p data-backup-message role="status" className="mt-2 text-xs text-ink">{message}</p>
      </div>
    </section>
  )
}
