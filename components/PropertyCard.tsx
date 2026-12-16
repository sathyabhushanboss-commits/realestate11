import Image from 'next/image'
import Link from 'next/link'
import { COMPANY_LABELS, LISTING_FOR_LABELS } from '@/lib/listingOptions'
import type { PropertyJSON } from '@/lib/properties'

// Only links to other sites skip the image optimiser
export const skipOptimiser = (src: string) => !src.startsWith('/')

// first: the photo is near the top of the page, so load it straight away
export default function PropertyCard({ property: p, showCompany = false, first = false }: { property: PropertyJSON; showCompany?: boolean; first?: boolean }) {
  const facts = [...new Set([p.propertyType, p.bedrooms, p.measurement].filter(Boolean))]
  const href = `/properties/${p._id}`

  return (
    <article className="flex flex-col bg-white rounded-2xl border border-[#D4A017]/20 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={href} className="relative block aspect-[4/3] bg-[#EFE7DA]" aria-label={p.title}>
        {p.images[0] ? (
          <Image
            src={p.images[0]}
            alt={p.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={skipOptimiser(p.images[0])}
            loading={first ? 'eager' : 'lazy'}
            fetchPriority={first ? 'high' : 'auto'}
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[#9B1C1C] font-semibold">Photo coming soon</span>
        )}
        <span
          className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold text-white ${
            p.status === 'sold' ? 'bg-[#4A1F12]' : 'bg-[#9B1C1C]'
          }`}
        >
          {p.status === 'sold' ? 'Sold / Rented' : LISTING_FOR_LABELS[p.listingFor]}
        </span>
      </Link>
      <div className="flex flex-col flex-1 p-5">
        <p className="text-xl font-bold text-[#9B1C1C]">{p.price}</p>
        <h3 className="mt-1 font-semibold text-[#4A1F12] leading-snug line-clamp-2">
          <Link href={href} className="hover:text-[#9B1C1C]">{p.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-[#4A1F12]/70">{p.location}</p>
        {facts.length > 0 && <p className="mt-3 text-sm text-[#4A1F12]/80 line-clamp-2">{facts.join(' · ')}</p>}
        {showCompany && <p className="mt-2 text-xs text-[#4A1F12]/60">By Sri Megha Lakshmi {COMPANY_LABELS[p.company]}</p>}
        <div className="mt-auto pt-5 grid grid-cols-2 gap-3 text-sm font-semibold text-center">
          <Link href={href} className="rounded-xl border border-[#9B1C1C]/30 text-[#9B1C1C] py-2.5 hover:bg-[#9B1C1C]/5 transition">
            View details
          </Link>
          <Link href="/appointment" className="rounded-xl bg-[#9B1C1C] text-white py-2.5 hover:bg-[#7E1717] transition">
            Book a visit
          </Link>
        </div>
      </div>
    </article>
  )
}
