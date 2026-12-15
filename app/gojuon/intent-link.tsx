'use client'

import Link from 'next/link'
import { useState, type ComponentProps } from 'react'

/** Prefetches on hover, touch or focus. The chart has too many links to prefetch each one on sight. */
export function IntentLink(props: Omit<ComponentProps<typeof Link>, 'prefetch' | 'onPointerEnter' | 'onFocus'>) {
  const [intended, setIntended] = useState(false)
  const showIntent = () => setIntended(true)
  return <Link {...props} prefetch={intended ? null : false} onPointerEnter={showIntent} onFocus={showIntent} />
}
