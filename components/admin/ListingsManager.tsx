'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import {
  COMPANY_LABELS,
  COMPANY_SLUGS,
  LISTING_FOR_LABELS,
  PROPERTY_STATUSES,
  STATUS_LABELS,
  type CompanySlug,
  type PropertyStatus,
} from '@/lib/listingOptions'
import type { PropertyJSON } from '@/lib/properties'

type Tab = 'all' | CompanySlug
const TABS: Tab[] = ['all', ...COMPANY_SLUGS]

const STATUS_STYLES: Record<PropertyStatus, string> = {
  published: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  draft: 'border-gray-300 bg-gray-100 text-gray-700',
  sold: 'border-amber-300 bg-amber-50 text-amber-800',
}

// Every listing of the three companies in one place: add, search, edit, publish, delete
export default function ListingsManager({ initialTab = 'all' }: { initialTab?: Tab }) {
  const [items, setItems] = useState<PropertyJSON[] | null>(null)
  const [tab, setTab] = useState<Tab>(initialTab)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | PropertyStatus>('all')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetch('/api/properties?status=all')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((data) => !cancelled && setItems(data))
      .catch(() => {
        if (cancelled) return
        setItems([])
        setError('Could not load listings. Refresh the page to try again.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const all = useMemo(() => items ?? [], [items])
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all.filter(
      (p) =>
        (tab === 'all' || p.company === tab) &&
        (status === 'all' || p.status === status) &&
        (!q || [p.title, p.location, p.propertyType, p.price].some((v) => v.toLowerCase().includes(q)))
    )
  }, [all, tab, status, query])

  const change = async (p: PropertyJSON, patch: { status?: PropertyStatus; featured?: boolean }) => {
    setError('')
    try {
      const res = await fetch(`/api/properties/${p._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setItems((list) => (list ?? []).map((x) => (x._id === p._id ? data : x)))
    } catch (err) {
      setError((err as Error).message || 'Could not save the change')
    }
  }

  const remove = async (p: PropertyJSON) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return
    setError('')
    try {
      const res = await fetch(`/api/properties/${p._id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error((await res.json()).error)
      setItems((list) => (list ?? []).filter((x) => x._id !== p._id))
    } catch (err) {
      setError((err as Error).message || 'Delete failed')
    }
  }

  const addHref = `/admin/properties/new${tab === 'all' ? '' : `?company=${tab}`}`

  return (
    <section aria-label="Listings">
      <div role="group" aria-label="Company" className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {TABS.map((value) => {
          const own = value === 'all' ? all : all.filter((p) => p.company === value)
          const live = own.filter((p) => p.status === 'published').length
          const active = tab === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(value)}
              className={`card p-4 sm:p-5 text-left transition-colors ${active ? '!border-ruby !bg-ruby text-white' : 'hover:!border-ruby/40'}`}
            >
              <span className={`block text-sm font-semibold ${active ? 'text-white' : 'text-bronze'}`}>
                {value === 'all' ? 'All listings' : COMPANY_LABELS[value]}
              </span>
              <span className={`block font-display text-4xl mt-1 ${active ? 'text-white' : 'text-ruby'}`}>
                {items ? own.length : '–'}
              </span>
              <span className={`block text-xs mt-1 ${active ? 'text-white/75' : 'text-bronze/60'}`}>{live} published</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col md:flex-row gap-3 my-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-bronze/40" />
          <input
            className="field !pl-11"
            aria-label="Search listings"
            placeholder="Search title, location, type or price"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="field md:!w-48"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">All statuses</option>
          {PROPERTY_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <Link href={addHref} className="btn btn-primary">
          <Plus className="w-4 h-4" /> Add {tab === 'all' ? 'listing' : `to ${COMPANY_LABELS[tab]}`}
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-ruby">{error}</p>}

      {!items ? (
        <p className="py-16 text-center text-bronze/50">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="card py-14 px-6 text-center text-bronze/60">
          {query || status !== 'all'
            ? 'No listings match your search.'
            : 'No listings here yet. Use the Add button to create the first one.'}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {visible.map((p) => (
            <li key={p._id} className="card p-3 sm:p-4 flex flex-wrap md:flex-nowrap gap-x-4 gap-y-3 items-center">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-sand shrink-0">
                {p.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gold-deep">
                  {COMPANY_LABELS[p.company]} · {LISTING_FOR_LABELS[p.listingFor]}
                </p>
                <p className="mt-0.5 font-semibold text-bronze truncate">{p.title}</p>
                <p className="text-sm text-bronze/60 truncate">
                  <span className="text-ruby font-medium">{p.price}</span> · {p.location}
                </p>
              </div>
              <div className="flex items-center gap-1 w-full md:w-auto justify-end">
                <select
                  aria-label={`Status of ${p.title}`}
                  className={`mr-auto md:mr-2 text-sm font-semibold rounded-full border px-3 py-2 ${STATUS_STYLES[p.status]}`}
                  value={p.status}
                  onChange={(e) => change(p, { status: e.target.value as PropertyStatus })}
                >
                  {PROPERTY_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => change(p, { featured: !p.featured })}
                  aria-pressed={p.featured}
                  aria-label={`Feature ${p.title}`}
                  title={p.featured ? 'Featured: shown first' : 'Show this first'}
                  className="p-2.5 rounded-lg hover:bg-sand text-gold-deep"
                >
                  <Star className="w-4 h-4" fill={p.featured ? 'currentColor' : 'none'} />
                </button>
                {p.status !== 'draft' && (
                  <Link
                    href={`/properties/${p._id}`}
                    target="_blank"
                    className="p-2.5 rounded-lg hover:bg-sand text-bronze/60"
                    aria-label={`View ${p.title} on the website`}
                    title="View on website"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  href={`/admin/properties/${p._id}/edit`}
                  className="p-2.5 rounded-lg hover:bg-sand text-bronze"
                  aria-label={`Edit ${p.title}`}
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => remove(p)}
                  className="p-2.5 rounded-lg hover:bg-ruby/10 text-ruby"
                  aria-label={`Delete ${p.title}`}
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
