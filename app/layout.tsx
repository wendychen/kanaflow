import { Analytics } from '@vercel/analytics/next'
import localFont from 'next/font/local'
import type { Metadata, Viewport } from 'next'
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
  title: 'ことばの森 — 五十音の練習',
  description: 'ひらがなとカタカナを、毎日少しずつ練習しよう。',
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
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja">
      <body className={`${kanaMincho.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
