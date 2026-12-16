'use client'

import { useEffect, useRef, type ReactNode } from 'react'

// Wraps a row of animated cards. Each child is marked data-live while it is on screen;
// its looping animations are paused the rest of the time (see CompanyScenes.module.css).
export default function PlayInView({ as = 'div', className, children }: { as?: 'div' | 'ol'; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null)
  const Tag = as

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute('data-live', isIntersecting)
    })
    for (const card of ref.current?.children ?? []) observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node
      }}
      data-play
      className={className}
    >
      {children}
    </Tag>
  )
}
