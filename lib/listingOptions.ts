// Plain constants shared by server code and client components (no database imports here)

export const COMPANY_SLUGS = ['developers', 'constructions', 'real-estate'] as const
export type CompanySlug = (typeof COMPANY_SLUGS)[number]

export function isCompanySlug(value: unknown): value is CompanySlug {
  return typeof value === 'string' && (COMPANY_SLUGS as readonly string[]).includes(value)
}

export const COMPANY_LABELS: Record<CompanySlug, string> = {
  developers: 'Developers',
  constructions: 'Constructions',
  'real-estate': 'Real Estate',
}

export const PROPERTY_STATUSES = ['published', 'draft', 'sold'] as const
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number]
export const STATUS_LABELS: Record<PropertyStatus, string> = {
  published: 'Published',
  draft: 'Draft (hidden)',
  sold: 'Sold / Rented',
}

export const LISTING_FOR = ['sale', 'rent', 'project'] as const
export type ListingFor = (typeof LISTING_FOR)[number]
export const LISTING_FOR_LABELS: Record<ListingFor, string> = {
  sale: 'For Sale',
  rent: 'For Rent',
  project: 'Project / Service',
}

// What each company usually lists, offered in the admin form
export const TYPES_BY_COMPANY: Record<CompanySlug, string[]> = {
  developers: ['Residential Plot', 'Villa Plot', 'Gated Layout', 'Farm Land', 'Commercial Plot'],
  constructions: [
    'Independent House',
    'Villa',
    'Duplex House',
    'Apartment Building',
    'Commercial Building',
    'Interior Work',
    'Renovation',
  ],
  'real-estate': [
    'Apartment',
    'Independent House',
    'Villa',
    'Residential Plot',
    'Commercial Property',
    'Office Space',
    'Shop',
  ],
}

export const DEFAULT_LISTING_FOR: Record<CompanySlug, ListingFor> = {
  developers: 'sale',
  constructions: 'project',
  'real-estate': 'sale',
}
