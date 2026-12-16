'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

// Public site chrome (footer, contact buttons) is not shown inside the admin panel
export default function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (pathname.startsWith('/admin')) return null
  return <>{children}</>
}
