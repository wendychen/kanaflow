import { Analytics } from '@vercel/analytics/next'
import localFont from 'next/font/local'
import type { Metadata, Viewport } from 'next'
import { AppShell } from '@/components/shell/app-shell'
import './globals.css'

// Kana and serif headings only (49 KB). Rebuild with scripts/subset-fonts.py.
const kanaMincho = localFont({
  src: [
    { path: './fonts/kana-mincho-400.woff2', weight: '400' },
    { path: './fonts/kana-mincho-600.woff2', weight: '600' },
  ],
  variable: '--font-kana-mincho',
  display: 'swap',
  // Preloading would compete with render-blocking CSS on slow connections.
  preload: false,
  adjustFontFallback: false,
  fallback: ['Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', 'Noto Serif JP', 'serif'],
})

export const metadata: Metadata = {
  title: { default: 'ことばの森 | Learn kana', template: '%s | ことばの森' },
  description: 'Learn to write hiragana and katakana, five at a time, and practice your first Japanese words.',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f7f1e5',
}

// Runs before first paint: only visitors with saved practice wait for it to load before seeing the boxes.
const MARK_RETURNING_VISITOR = `try{if(Object.keys(localStorage).some(function(k){return /^kanaflow:v1:(preferences|session:)/.test(k)}))document.documentElement.dataset.saved=''}catch(e){}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MARK_RETURNING_VISITOR }} />
      </head>
      <body className={`${kanaMincho.variable} antialiased`}>
        <AppShell>{children}</AppShell>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
