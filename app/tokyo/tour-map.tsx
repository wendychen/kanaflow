'use client'

import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef, useState } from 'react'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import type { Stop } from './resolve'

// Free, keyless vector tiles from OpenStreetMap data. The style carries its own attribution.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'
const LINE_COLOR = '#be3a2e'

type TourMapProps = { stops: Stop[]; selected: number; onSelect: (index: number) => void }

export function TourMap({ stops, selected, onSelect }: TourMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const markersRef = useRef<HTMLButtonElement[]>([])
  const latest = useRef({ selected, onSelect })
  latest.current = { selected, onSelect }
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    let map: MapLibreMap | null = null
    const markers: Marker[] = []
    setStatus('loading')

    async function start() {
      try {
        // About 250 KB, so it is fetched only on this page.
        const maplibre = (await import('maplibre-gl')).default
        if (cancelled || !containerRef.current) return
        const bounds = new maplibre.LngLatBounds()
        stops.forEach(({ at }) => bounds.extend([at[0], at[1]]))
        map = new maplibre.Map({
          container: containerRef.current,
          style: STYLE_URL,
          bounds,
          fitBoundsOptions: { padding: 40 },
          attributionControl: { compact: true },
          // One finger scrolls the page and two move the map.
          cooperativeGestures: true,
        })
        mapRef.current = map
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right')

        markersRef.current = stops.map(({ at, name }, index) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'map-pin'
          const dot = document.createElement('span')
          dot.textContent = String(index + 1)
          button.append(dot)
          button.addEventListener('click', () => latest.current.onSelect(index))
          markers.push(new maplibre.Marker({ element: button }).setLngLat([at[0], at[1]]).addTo(map!))
          // After addTo, which sets its own label.
          button.setAttribute('aria-label', `Stop ${index + 1}: ${name}`)
          button.setAttribute('aria-pressed', String(index === latest.current.selected))
          return button
        })

        map.on('load', () => {
          if (!map || cancelled) return
          map.addSource('tour', {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: stops.map(({ at }) => [at[0], at[1]]) } },
          })
          map.addLayer({
            id: 'tour',
            type: 'line',
            source: 'tour',
            paint: { 'line-color': LINE_COLOR, 'line-width': 2, 'line-dasharray': [2, 2] },
          })
          setStatus('ready')
        })
        map.on('error', () => {
          // A single missing tile is fine. A style that never loads is not.
          if (!cancelled && map && !map.isStyleLoaded()) setStatus((current) => (current === 'ready' ? current : 'failed'))
        })
      } catch {
        // No WebGL, or the library could not load.
        if (!cancelled) setStatus('failed')
      }
    }
    void start()

    return () => {
      cancelled = true
      markers.forEach((marker) => marker.remove())
      markersRef.current = []
      mapRef.current = null
      map?.remove()
    }
  }, [stops])

  const previous = useRef({ stops, selected })
  useEffect(() => {
    markersRef.current.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)))
    const changed = previous.current.stops === stops && previous.current.selected !== selected
    previous.current = { stops, selected }
    const map = mapRef.current
    const stop = stops[selected]
    // The first view shows the whole tour. Zoom in only once a stop is chosen.
    if (!changed || !map || !stop) return
    const camera = { center: [stop.at[0], stop.at[1]] as [number, number], zoom: 14 }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) map.jumpTo(camera)
    else map.flyTo({ ...camera, duration: 1200 })
  }, [stops, selected])

  return (
    <div className="relative h-64 overflow-hidden rounded-2xl border border-line bg-sand sm:h-80 lg:h-[min(34rem,calc(100svh-18rem))]">
      <div ref={containerRef} data-map={status} className="size-full" />
      {status !== 'ready' && (
        <p role="status" className="pointer-events-none absolute inset-x-2 top-2 rounded-lg bg-card p-2 text-center text-xs text-muted">
          {status === 'loading' ? 'Loading the map…' : 'The map could not load. The stops and phrases below still work.'}
        </p>
      )}
    </div>
  )
}
