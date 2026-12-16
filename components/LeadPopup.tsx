'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const LeadPopupForm = dynamic(() => import('./LeadPopupForm'), { ssr: false })

// The form is only downloaded when it is about to be shown
export default function LeadPopup() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 15000)
    return () => clearTimeout(timer)
  }, [])

  return show ? <LeadPopupForm /> : null
}
