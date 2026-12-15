import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Credits',
  description: 'The dictionary, word lists, map, photos and font used by ことばの森.',
}

// The JMdict release the word lists were last checked against with scripts/check-jmdict.py.
const JMDICT_VERSION = '2026-12-07'

const CC_BY_SA = { label: 'CC BY-SA 4.0 license', href: 'https://creativecommons.org/licenses/by-sa/4.0/' }

const SOURCES = [
  {
    title: 'Dictionary',
    text: `The word lists and English meanings use the JMdict dictionary file (release of ${JMDICT_VERSION}). It is the property of the Electronic Dictionary Research and Development Group and is used in conformance with the Group’s license. The entries were selected and shortened for beginners, and those adapted lists are shared under CC BY-SA 4.0.`,
    links: [
      { label: 'JMdict project', href: 'https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project' },
      { label: 'EDRDG license', href: 'https://www.edrdg.org/edrdg/licence.html' },
      CC_BY_SA,
    ],
  },
  {
    title: 'JLPT levels',
    text: 'Levels are unofficial estimates adapted from yomitan-jlpt-vocab by stephenmk (CC BY-SA 4.0), which is based on JLPT Resources by Jonathan Waller (CC BY). The adapted level list is shared under CC BY-SA 4.0.',
    links: [{ label: 'yomitan-jlpt-vocab', href: 'https://github.com/stephenmk/yomitan-jlpt-vocab' }, CC_BY_SA],
  },
  {
    title: 'Map',
    text: 'The Tokyo map is served by OpenFreeMap, uses the OpenMapTiles schema and shows data © OpenStreetMap contributors. Stop locations also come from OpenStreetMap.',
    links: [
      { label: 'OpenFreeMap', href: 'https://openfreemap.org/' },
      { label: 'OpenMapTiles', href: 'https://openmaptiles.org/' },
      { label: 'OpenStreetMap copyright', href: 'https://www.openstreetmap.org/copyright' },
    ],
  },
  {
    title: 'Photos',
    text: 'Photos added from open libraries are CC0 or public domain. Each photographer is listed in the photo credits file.',
    links: [{ label: 'Photo credits', href: '/words/CREDITS.md' }],
  },
  {
    title: 'Tokyo photos',
    text: 'Photos of the guide’s stops come from Wikimedia Commons under CC0, CC BY or CC BY-SA. They were resized, and thumbnails cropped. Each adapted file keeps its original license.',
    links: [{ label: 'Tokyo photo credits', href: '/tokyo/CREDITS.md' }],
  },
  {
    title: 'Font',
    text: 'Kana and headings use a subset of Noto Serif JP, under the SIL Open Font License 1.1.',
    links: [{ label: 'Noto Serif JP', href: 'https://github.com/google/fonts/tree/main/ofl/notoserifjp' }],
  },
]

export default function CreditsPage() {
  return (
    <section className="page max-w-3xl">
      <h1 className="page-title">Credits</h1>
      {SOURCES.map(({ title, text, links }) => (
        <section key={title} className="panel mt-3 p-4">
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{text}</p>
          <ul className="mt-1 flex flex-wrap gap-x-4">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-11 items-center text-xs font-semibold text-brand underline underline-offset-4">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
