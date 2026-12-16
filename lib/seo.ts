import type { Metadata } from 'next'

export const SITE_URL = 'https://www.srimeghalakshmigroup.in'
export const SITE_NAME = 'Sri Megha Lakshmi Group'

// The business as one entity; every page's structured data points at this @id.
// Details match the contact page.
export const BUSINESS_ID = `${SITE_URL}/#business`
export const BUSINESS_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': BUSINESS_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.jpeg`,
  image: `${SITE_URL}/services/real-estate-apartments-bengaluru-skyline.webp`,
  description:
    'Real estate group in Bengaluru offering land development and plots, construction, interiors, property sales and rentals, e-Khata, registration and legal documentation.',
  telephone: '+919741021116',
  email: 'hello@srimeghalakshmigroup.in',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Shop No. 902, 2nd Main Rd, Nirguna Mandir Layout, Cauvery Colony, Koramangala',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560034',
    addressCountry: 'IN',
  },
  openingHours: 'Mo-Sa 10:00-19:00',
  areaServed: { '@type': 'City', name: 'Bengaluru' },
}

// Short form for pages that only need to name the business
export const BUSINESS_REF = { '@type': 'RealEstateAgent', '@id': BUSINESS_ID, name: SITE_NAME, url: SITE_URL }

export const breadcrumbs = (items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
})

export const DEFAULT_OG_IMAGE = '/services/real-estate-apartments-bengaluru-skyline.webp'

// Keywords every public page shares; each page adds its own on top
const BRAND_KEYWORDS = ['Sri Megha Lakshmi Group', 'real estate Bangalore', 'Bengaluru property']

interface PageSeo {
  title: string
  description: string
  keywords: string[]
  path: string
  image?: string
  imageAlt?: string
  // Use the title as-is instead of appending the site name (for long titles)
  absoluteTitle?: boolean
  type?: 'website' | 'article'
}

export function pageMetadata({
  title,
  description,
  keywords,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = title,
  absoluteTitle,
  type = 'website',
}: PageSeo): Metadata {
  const images = [{ url: image, alt: imageAlt }]
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: [...keywords, ...BRAND_KEYWORDS],
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      images,
      locale: 'en_IN',
      type,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
