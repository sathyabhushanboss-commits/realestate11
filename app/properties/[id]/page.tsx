'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { skipOptimiser } from '@/components/PropertyCard'
import { COMPANY_LABELS, LISTING_FOR_LABELS } from '@/lib/listingOptions'
import type { PropertyJSON } from '@/lib/properties'
import EnquiryForm from '@/components/EnquiryForm'

export default function PropertyDetailPage() {
  const { id } = useParams()
  const [property, setProperty] = useState<PropertyJSON | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImage, setCurrentImage] = useState(0)

  useEffect(() => {
    // A 404 means the listing was removed or is a draft
    fetch(`/api/properties/${id}`)
      .then((response) => (response.ok ? response.json() : null))
      .then(setProperty)
      .catch((error) => console.error('Error fetching property:', error))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F2]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#9B1C1C] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-[#4A1F12]">Loading property details...</p>
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F2]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#9B1C1C]">Property Not Found</h2>
          <Link href="/properties" className="mt-4 inline-block bg-[#9B1C1C] text-white px-6 py-3 rounded-xl">
            Back to Properties
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] py-12 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link href="/properties" className="inline-flex items-center gap-2 text-[#9B1C1C] hover:text-[#D4A017] mb-6">
          ← Back to Properties
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative h-[420px] md:h-[560px] rounded-2xl overflow-hidden bg-gray-100">
              {property.images && property.images.length > 0 && (
                <Image
                  src={property.images[currentImage]}
                  alt={property.title}
                  fill
                  unoptimized={skipOptimiser(property.images[currentImage])}
                  className="object-cover"
                />
              )}
            </div>
            {property.images && property.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImage(idx)}
                    className={`relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 ${
                      currentImage === idx ? 'ring-2 ring-[#D4A017]' : ''
                    }`}
                  >
                    <Image src={img} alt={`View ${idx + 1}`} fill unoptimized={skipOptimiser(img)} className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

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