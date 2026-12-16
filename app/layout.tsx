// app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter, Manrope } from 'next/font/google'
import './globals.css'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import FloatingContact from '@/components/FloatingContact'
import CursorEffects from '@/components/CursorEffects'
import HideOnAdmin from '@/components/HideOnAdmin'
import { SITE_URL } from '@/lib/seo'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
// Only Inter is needed for the top of the public pages; the others load when used
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap', preload: false })
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  
  title: {
    default: 'Sri Megha Lakshmi Group - Best Real Estate & Construction Company in Bangalore',
    template: '%s | Sri Megha Lakshmi Group'
  },
  
  description: 'Sri Megha Lakshmi Group offers premium land development, construction, property sales, rentals, interiors, e-Khata, and legal services in Bangalore. 15+ years experience, 500+ happy clients.',
  
  keywords: [
    'real estate Bangalore',
    'construction company Bangalore',
    'land developers Bangalore',
    'DTCP approved plots',
    'property sales Bangalore',
    'flats for rent Bangalore',
    'e-Khata services',
    'interior design Bangalore',
  ],
  
  authors: [{ name: 'Sri Megha Lakshmi Group' }],
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  
  openGraph: {
    title: 'Sri Megha Lakshmi Group - Trusted Real Estate & Construction Company',
    description: 'Delivering excellence in land development, construction, property sales, and real estate services across Bengaluru.',
    url: SITE_URL,
    siteName: 'Sri Megha Lakshmi Group',
    images: [
      {
        url: '/services/real-estate-apartments-bengaluru-skyline.webp',
        alt: 'Sri Megha Lakshmi Group - premium real estate in Bengaluru',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  
  twitter: {
    card: 'summary_large_image',
    title: 'Sri Megha Lakshmi Group - Best Real Estate in Bangalore',
    description: 'Premium real estate and construction services in Bangalore.',
    images: ['/services/real-estate-apartments-bengaluru-skyline.webp'],
  },
  
  // Google Search Console > HTML tag. Nothing is added until the code is set.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${manrope.variable} ${cormorant.variable}`}>
      <body className="bg-[#F8F6F2] overflow-x-hidden">
        <HideOnAdmin>
          <Navbar />
        </HideOnAdmin>
        {children}
        <HideOnAdmin>
          <Footer />
          <FloatingContact />
        </HideOnAdmin>
        <CursorEffects />
      </body>
    </html>
  )
}
