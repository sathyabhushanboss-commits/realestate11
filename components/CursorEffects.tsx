'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const CustomCursor = dynamic(() => import('./CustomCursor'), { ssr: false })
const ParticleCursor = dynamic(() => import('./ParticleCursor'), { ssr: false })

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const noSubscription = () => () => {}

// Decorative mouse effects. Phones, tablets and the admin panel never download them.
export default function CursorEffects() {
  const hasMouse = useSyncExternalStore(
    noSubscription,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false
  )
  const pathname = usePathname()
  if (!hasMouse || pathname.startsWith('/admin')) return null
  return (
    <>
      <CustomCursor />
      <ParticleCursor />
    </>
  )
}
