'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { BookOpen, ChartNoAxesColumn, Flame, LayoutGrid, MapPinned, PencilLine } from 'lucide-react'
import { migratePractice } from '@/lib/migrate-practice'
import { countStreak, practiceDaysStore, useSaveFailed, useStored } from '@/lib/practice-storage'

const DESTINATIONS = [
  { href: '/', label: 'Practice', shortLabel: 'Practice', icon: PencilLine },
  { href: '/gojuon', label: 'Kana chart', shortLabel: 'Chart', icon: LayoutGrid },
  { href: '/words', label: 'Words', shortLabel: 'Words', icon: BookOpen },
  { href: '/tokyo', label: 'Tokyo guide', shortLabel: 'Tokyo', icon: MapPinned },
  { href: '/progress', label: 'Progress', shortLabel: 'Progress', icon: ChartNoAxesColumn },
]

function Brand() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-lg">
      <img src="/logo.svg" width={44} height={44} alt="" className="size-9 lg:size-11" />
      <span lang="ja" className="font-serif text-lg font-semibold text-ink">ことばの森</span>
    </Link>
  )
}

function Streak() {
  const days = useStored(practiceDaysStore)
  const streak = days ? countStreak(days) : null
  return (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
      <Flame className="size-4 fill-[#d98c3f] text-[#d98c3f]" aria-hidden="true" />
      <span className="sr-only">Streak:</span>
      {streak ?? '–'} {streak === 1 ? 'day' : 'days'}
    </p>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const saveFailed = useSaveFailed()

  useEffect(migratePractice, [])

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href) || (href === '/words' && pathname.startsWith('/kana/'))

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-30 focus:bg-card focus:p-3">
        Skip to content
      </a>

      <header className="app-sidebar">
        <Brand />
        <nav aria-label="Main" className="mt-8 grid gap-1">
          {DESTINATIONS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isCurrent(href) ? 'page' : undefined} className="side-link">
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-xl border border-line bg-card p-3">
          <p className="mb-1 text-xs text-muted" aria-hidden="true">Streak</p>
          <Streak />
        </div>
      </header>

      <header className="app-topbar">
        <Brand />
        <Streak />
      </header>

      <main id="main" tabIndex={-1} className="app-main">
        {children}
        {/* JMdict's license asks for a credit on screens that show its words. Practice shows none. */}
        {pathname !== '/' && (
          <footer className="flex flex-wrap items-center gap-x-2 px-4 text-xs text-muted lg:px-8">
            <span>Word data: JMdict © EDRDG, CC BY-SA 4.0.</span>
            <Link href="/credits" className="inline-flex min-h-11 min-w-11 items-center font-semibold text-brand underline underline-offset-4">
              Credits
            </Link>
          </footer>
        )}
        {saveFailed && (
          <p role="alert" className="mx-4 mb-4 rounded-xl border border-brand bg-[#fff4ef] p-3 text-sm text-brand-dark">
            This browser can’t save your progress. It will be lost when you close the page.
          </p>
        )}
      </main>

      <nav aria-label="Main" className="app-tabs">
        {DESTINATIONS.map(({ href, shortLabel, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isCurrent(href) ? 'page' : undefined} className="tab-link">
            <Icon className="size-5" aria-hidden="true" />
            {shortLabel}
          </Link>
        ))}
      </nav>
    </>
  )
}
