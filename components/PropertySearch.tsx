'use client'

import { useMemo, useState } from 'react'
import PropertyCard from '@/components/PropertyCard'
import { COMPANY_LABELS, COMPANY_SLUGS, LISTING_FOR, LISTING_FOR_LABELS } from '@/lib/listingOptions'
import type { PropertyJSON } from '@/lib/properties'

const NO_FILTERS = { q: '', company: '', listingFor: '', type: '' }

// properties is null when the listings could not be loaded
export default function PropertySearch({ properties }: { properties: PropertyJSON[] | null }) {
  const [filters, setFilters] = useState(NO_FILTERS)

  const failed = properties === null
  const all = useMemo(() => properties ?? [], [properties])
  const types = useMemo(() => {
    const own = all.filter((p) => !filters.company || p.company === filters.company)
    return [...new Set(own.map((p) => p.propertyType).filter(Boolean))].sort()
  }, [all, filters.company])

  const visible = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    return all.filter(
      (p) =>
        (!filters.company || p.company === filters.company) &&
        (!filters.listingFor || p.listingFor === filters.listingFor) &&
        (!filters.type || p.propertyType === filters.type) &&
        (!q || [p.title, p.location, p.description, p.bedrooms, p.propertyType].some((v) => v.toLowerCase().includes(q)))
    )
  }, [all, filters])

  // Property types depend on the company, so changing company clears the type
  const set = (key: keyof typeof NO_FILTERS) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters((f) => ({ ...f, ...(key === 'company' ? { type: '' } : {}), [key]: e.target.value }))
  const filtered = Object.values(filters).some(Boolean)

  return (
    <>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="card p-4 md:p-5 grid gap-3 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <input
          className="field"
          type="search"
          aria-label="Search"
          placeholder="Search area, project or 2 BHK"
          value={filters.q}
          onChange={set('q')}
        />
        <select className="field" aria-label="Sale, rent or project" value={filters.listingFor} onChange={set('listingFor')}>
          <option value="">Buy, rent or build</option>
          {LISTING_FOR.map((v) => (
            <option key={v} value={v}>{LISTING_FOR_LABELS[v]}</option>
          ))}
        </select>
        <select className="field" aria-label="Company" value={filters.company} onChange={set('company')}>
          <option value="">All companies</option>
          {COMPANY_SLUGS.map((v) => (
            <option key={v} value={v}>{COMPANY_LABELS[v]}</option>
          ))}
        </select>
        <select className="field" aria-label="Property type" value={filters.type} onChange={set('type')}>
          <option value="">All property types</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </form>

      <div className="flex items-center justify-between gap-4 mt-8 mb-5 text-[#4A1F12]">
        <p aria-live="polite" className="font-semibold">
          {visible.length} {visible.length === 1 ? 'property' : 'properties'}
        </p>
        {filtered && (
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="text-sm font-semibold text-[#9B1C1C] underline">
            Clear filters
          </button>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="py-20 text-center text-[#4A1F12]/70">
          {failed
            ? 'Properties could not be loaded. Please refresh the page.'
            : filtered
              ? 'No properties match these filters.'
              : 'No properties are listed right now.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((p, i) => (
            <PropertyCard key={p._id} property={p} showCompany first={i === 0} />
          ))}
        </div>
      )}
    </>
  )
}
