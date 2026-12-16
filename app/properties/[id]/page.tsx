import { cache } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import EnquiryForm from '@/components/EnquiryForm'
import JsonLd from '@/components/JsonLd'
import PropertyGallery from '@/components/PropertyGallery'
import { COMPANY_LABELS, LISTING_FOR_LABELS } from '@/lib/listingOptions'
import { ensurePropertiesSeeded, findProperty, toPropertyJSON } from '@/lib/properties'
import { BUSINESS_REF, SITE_URL, breadcrumbs, pageMetadata } from '@/lib/seo'

// Shared by the metadata and the page, so the database is read once per request.
// Drafts are treated as missing.
const loadProperty = cache(async (id: string) => {
  await ensurePropertiesSeeded()
  const row = await findProperty(id)
  const property = row ? toPropertyJSON(row) : null
  return property && property.status !== 'draft' ? property : null
})

export async function generateMetadata({ params }: PageProps<'/properties/[id]'>): Promise<Metadata> {
  const { id } = await params
  const property = await loadProperty(id).catch(() => null)
  if (!property) return { title: 'Property not found', robots: { index: false } }

  const facts = [...new Set([property.propertyType, property.measurement, property.bedrooms].filter(Boolean))].join(' · ')
  const summary = property.description.replace(/\s+/g, ' ').trim()
  const description = `${property.title} in ${property.location}${facts ? ` (${facts})` : ''}. ${summary}`.slice(0, 160)
  const area = property.location.split(',')[0].trim()

  return pageMetadata({
    title: `${property.title} in ${property.location}`,
    description,
    keywords: [
      property.title,
      `${property.propertyType || 'property'} in ${area}`,
      `property for sale in ${area}`,
      `${area} real estate`,
      ...property.features.slice(0, 4),
    ],
    path: `/properties/${id}`,
    image: property.images[0],
    imageAlt: `${property.title}, ${property.location}`,
  })
}

export default async function PropertyDetailPage({ params }: PageProps<'/properties/[id]'>) {
  const { id } = await params
  const property = await loadProperty(id)
  if (!property) notFound()

  const path = `/properties/${property._id}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        '@id': `${SITE_URL}${path}`,
        url: `${SITE_URL}${path}`,
        name: `${property.title}, ${property.location}`,
        description: property.description,
        datePosted: property.createdAt,
        dateModified: property.updatedAt,
        image: property.images.map((src) => new URL(src, SITE_URL).href),
        provider: BUSINESS_REF,
        contentLocation: { '@type': 'Place', name: property.location },
      },
      breadcrumbs([['Home', ''], ['Properties', '/properties'], [property.title, path]]),
    ],
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] py-12 px-4 md:px-6">
      <JsonLd data={jsonLd} />
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link href="/properties" className="inline-flex items-center gap-2 text-[#9B1C1C] hover:text-[#D4A017] mb-6">
          ← Back to Properties
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          <PropertyGallery images={property.images} alt={`${property.title}, ${property.location}`} />

          {/* Property Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-white bg-[#9B1C1C] rounded-full px-3 py-1">
                  {property.status === 'sold' ? 'Sold / Rented' : LISTING_FOR_LABELS[property.listingFor]}
                </span>
                <span className="text-sm text-[#4A1F12]/80 font-semibold">{property.location}</span>
                {property.year && (
                  <span className="text-sm text-gray-500">Built {property.year}</span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-[#9B1C1C]">{property.title}</h1>
              <div className="flex items-center justify-between gap-4 mt-4">
                <p className="text-3xl font-bold text-[#D4A017]">{property.price}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 p-4 bg-white rounded-2xl">
              {[
                ['Property type', property.propertyType],
                ['Area', property.measurement],
                ['Configuration', property.bedrooms],
                ['Bathrooms', property.bathrooms],
                ['Balconies', property.balconies],
                ['Security deposit', property.securityDeposit],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[#4A1F12]/60 text-sm">{label}</dt>
                    <dd className="text-[#9B1C1C] font-bold text-lg">{value}</dd>
                  </div>
                ))}
              <div>
                <dt className="text-[#4A1F12]/60 text-sm">Listed by</dt>
                <dd className="font-bold text-lg">
                  <Link href={`/${property.company}`} className="text-[#9B1C1C] underline">
                    {COMPANY_LABELS[property.company]}
                  </Link>
                </dd>
              </div>
            </dl>

            <div>
              <h2 className="text-xl font-bold text-[#9B1C1C] mb-3">Description</h2>
              <p className="text-[#4A1F12]/80 leading-relaxed whitespace-pre-line">{property.description}</p>
            </div>

            {property.features && property.features.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-[#9B1C1C] mb-3">Key Features</h2>
                <div className="flex flex-wrap gap-2">
                  {property.features.map((feature, idx) => (
                    <span key={idx} className="bg-[#D4A017]/10 px-3 py-1 rounded-full text-[#9B1C1C] text-sm">
                      ✓ {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {property.videos.map((src) => (
              <video key={src} src={src} controls playsInline preload="metadata" className="w-full rounded-2xl bg-black" />
            ))}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
              <a
                href="#enquire"
                className="flex-1 bg-[#9B1C1C] hover:bg-[#7E1717] text-white py-4 rounded-xl font-semibold text-center transition-all"
              >
                Enquire Now
              </a>
              <Link
                href="/appointment"
                className="flex-1 bg-white border-2 border-[#9B1C1C] text-[#9B1C1C] py-4 rounded-xl font-semibold text-center hover:bg-[#9B1C1C] hover:text-white transition-all"
              >
                Schedule Visit
              </Link>
            </div>

            {/* ENQUIRY (saved to the admin panel) */}
            <div id="enquire" className="bg-white rounded-2xl p-5 md:p-7 shadow-sm scroll-mt-28">
              <h2 className="text-xl font-bold text-[#9B1C1C]">Enquire about this property</h2>
              <p className="text-sm text-[#4A1F12]/60 mt-1 mb-5">Our team will get back to you shortly.</p>
              <EnquiryForm propertyId={property._id} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
