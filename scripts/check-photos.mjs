// Run with `pnpm check:photos`. Fails when a photo the app needs is missing, broken, oversized,
// carries camera metadata such as GPS, or has no credit.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '..')
const MAX_BYTES = 400_000
const MIN_SIDE = 300
const UPLOAD = { width: 800, height: 1000 }
const THUMB = { width: 144, height: 112 }
const UPLOAD_FILE = /^(hiragana|katakana)-[a-z]+-[0-9a-f]{10}\.webp$/

const errors = []
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const webpFiles = (dir) =>
  existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((name) => name.toLowerCase().endsWith('.webp')) : []
let checked = 0

async function checkImage(path, exact) {
  checked += 1
  if (!existsSync(join(ROOT, path))) {
    errors.push(`${path}: missing`)
    return
  }
  try {
    const bytes = readFileSync(join(ROOT, path))
    const image = sharp(bytes, { failOn: 'warning' })
    const { format, width, height, exif, xmp } = await image.metadata()
    // metadata() reads only the header. stats() decodes every pixel, so it catches a truncated file.
    await image.stats()
    if (format !== 'webp') errors.push(`${path}: is ${format}, expected webp`)
    if (bytes.length > MAX_BYTES) errors.push(`${path}: is ${Math.round(bytes.length / 1000)} KB, the limit is ${MAX_BYTES / 1000} KB`)
    if (exif || xmp) errors.push(`${path}: carries camera metadata, which can include GPS`)
    if (exact && (width !== exact.width || height !== exact.height)) {
      errors.push(`${path}: is ${width}x${height}, expected ${exact.width}x${exact.height}`)
    } else if (!exact && Math.min(width, height) < MIN_SIDE) {
      errors.push(`${path}: is ${width}x${height}, the shorter side must be at least ${MIN_SIDE}`)
    }
  } catch (error) {
    errors.push(`${path}: cannot be decoded (${error.message})`)
  }
}

// Word photos
const vocabulary = ['hiragana', 'katakana'].map((name) => read(`app/vocabulary/${name}.ts`)).join('\n')
const knownWords = new Set([...vocabulary.matchAll(/^ {2}(?:textWord|photoWord|blobWord)\('([^']+)'/gm)].map((match) => match[1]))
const wordPhotos = new Set([...vocabulary.matchAll(/^ {2}photoWord\('[^']+', '([^']+)'/gm)].map((match) => `${match[1]}.webp`))
if (knownWords.size === 0 || wordPhotos.size === 0) errors.push('app/vocabulary: no words found. Update the patterns in this script.')

const wordCredits = read('public/words/CREDITS.md')
for (const file of wordPhotos) {
  await checkImage(`public/words/${file}`)
  if (!wordCredits.includes(`| ${file} |`)) errors.push(`public/words/CREDITS.md: no credit for ${file}`)
}
for (const file of webpFiles('public/words')) {
  if (!wordPhotos.has(file)) errors.push(`public/words/${file}: no word uses it`)
}

// Uploaded photos
const manifestPath = 'app/vocabulary/photos.json'
let uploads = {}
if (existsSync(join(ROOT, manifestPath))) {
  try {
    uploads = JSON.parse(read(manifestPath))
  } catch (error) {
    errors.push(`${manifestPath}: is not valid JSON (${error.message})`)
  }
}
const uploadFiles = new Set()
for (const [word, photo] of Object.entries(uploads)) {
  if (!knownWords.has(word)) errors.push(`${manifestPath}: ${word} is not in the word lists`)
  if (typeof photo?.file !== 'string' || !UPLOAD_FILE.test(photo.file)) {
    errors.push(`${manifestPath}: ${word} has a bad file name`)
    continue
  }
  if (typeof photo.credit !== 'string' || !photo.credit.trim()) errors.push(`${manifestPath}: ${word} has no credit`)
  uploadFiles.add(photo.file)
  await checkImage(`public/words/uploads/${photo.file}`, UPLOAD)
}
for (const file of webpFiles('public/words/uploads')) {
  if (!uploadFiles.has(file)) errors.push(`public/words/uploads/${file}: no word uses it`)
}

// Tokyo guide
const stops = [...read('app/tokyo/guide.ts').matchAll(/\bid: '([^']+)', name:/g)].map((match) => match[1])
if (stops.length === 0) errors.push('app/tokyo/guide.ts: no stops found. Update the pattern in this script.')
const tokyoCredits = read('public/tokyo/CREDITS.md')
for (const stop of stops) {
  await checkImage(`public/tokyo/${stop}.webp`)
  await checkImage(`public/tokyo/${stop}-thumb.webp`, THUMB)
  if (!tokyoCredits.includes(`| ${stop}.webp |`)) errors.push(`public/tokyo/CREDITS.md: no credit for ${stop}.webp`)
}

for (const error of errors) console.error(process.env.GITHUB_ACTIONS ? `::error::${error}` : `error: ${error}`)
console.log(`Checked ${checked} photos: ${errors.length} problems`)
process.exitCode = errors.length ? 1 : 0
