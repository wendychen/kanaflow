import type { Stop } from './resolve'

/** The credit sits with the photo, as CC BY and CC BY-SA require. */
export function StopPhotoFigure({ stop }: { stop: Stop }) {
  const { alt, position, width, height, year, author, license, licenseUrl, source } = stop.photo
  return (
    <figure>
      <img
        key={stop.id}
        data-stop-photo
        src={`/tokyo/${stop.id}.webp`}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        style={{ objectPosition: position }}
        className="aspect-video w-full bg-sand object-cover"
      />
      <figcaption className="flex flex-wrap items-center gap-x-2 border-b border-line px-3 text-xs text-muted">
        <a href={source} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">
          Photo: {author}{year ? `, ${year}` : ''}
        </a>
        <a href={licenseUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">
          {license}
        </a>
        <span>Resized</span>
      </figcaption>
    </figure>
  )
}
