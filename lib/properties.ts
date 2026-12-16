import { randomUUID } from 'crypto'
import { z } from 'zod'
import { db, iso, isId, list, type Row } from './db'
import { COMPANY_SLUGS, LISTING_FOR, PROPERTY_STATUSES, type CompanySlug } from './listingOptions'

export { isId }

const text = (max: number) => z.string().trim().max(max).default('')

export const propertyInput = z.object({
  company: z.enum(COMPANY_SLUGS, 'Choose a company'),
  listingFor: z.enum(LISTING_FOR).default('sale'),
  title: z.string().trim().min(3, 'Title is required').max(160),
  location: z.string().trim().min(2, 'Location is required').max(200),
  price: z.string().trim().min(1, 'Price is required').max(80),
  propertyType: text(60),
  measurement: text(120),
  bedrooms: text(80),
  bathrooms: text(20),
  balconies: text(20),
  securityDeposit: text(80),
  year: text(10),
  description: text(10000),
  features: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  images: z.array(z.string().trim().min(1).max(500)).max(40).default([]),
  videos: z.array(z.string().trim().min(1).max(500)).max(10).default([]),
  status: z.enum(PROPERTY_STATUSES).default('published'),
  featured: z.boolean().default(false),
})
export type PropertyInput = z.infer<typeof propertyInput>

export const EMPTY_PROPERTY: PropertyInput = {
  company: 'real-estate',
  listingFor: 'sale',
  title: '',
  location: '',
  price: '',
  propertyType: '',
  measurement: '',
  bedrooms: '',
  bathrooms: '',
  balconies: '',
  securityDeposit: '',
  year: '',
  description: '',
  features: [],
  images: [],
  videos: [],
  status: 'published',
  featured: false,
}

export interface PropertyJSON extends PropertyInput {
  _id: string
  createdAt: string
  updatedAt: string
}

// Database row -> plain JSON safe to send to client components
export function toPropertyJSON(r: Row): PropertyJSON {
  return {
    _id: String(r.id),
    company: r.company as CompanySlug,
    listingFor: r.listing_for as PropertyInput['listingFor'],
    title: String(r.title),
    location: String(r.location),
    price: String(r.price),
    propertyType: (r.property_type as string) ?? '',
    measurement: (r.measurement as string) ?? '',
    bedrooms: (r.bedrooms as string) ?? '',
    bathrooms: (r.bathrooms as string) ?? '',
    balconies: (r.balconies as string) ?? '',
    securityDeposit: (r.security_deposit as string) ?? '',
    year: (r.year as string) ?? '',
    description: (r.description as string) ?? '',
    features: list(r.features),
    images: list(r.images),
    videos: list(r.videos),
    status: (r.status as PropertyInput['status']) ?? 'published',
    featured: !!r.featured,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  }
}

export async function insertProperty(p: PropertyInput, id: string = randomUUID()) {
  const sql = await db()
  const rows = await sql`
    INSERT INTO properties (id, company, listing_for, title, location, price, property_type, measurement, bedrooms, bathrooms, balconies,
      security_deposit, year, description, features, images, videos, status, featured)
    VALUES (${id}, ${p.company}, ${p.listingFor}, ${p.title}, ${p.location}, ${p.price}, ${p.propertyType}, ${p.measurement}, ${p.bedrooms}, ${p.bathrooms},
      ${p.balconies}, ${p.securityDeposit}, ${p.year}, ${p.description}, ${p.features}, ${p.images}, ${p.videos},
      ${p.status}, ${p.featured})
    ON CONFLICT (id) DO NOTHING
    RETURNING *`
  return rows[0]
}

export async function updateProperty(id: string, p: PropertyInput) {
  const sql = await db()
  const rows = await sql`
    UPDATE properties SET company = ${p.company}, listing_for = ${p.listingFor}, title = ${p.title}, location = ${p.location}, price = ${p.price},
      property_type = ${p.propertyType}, measurement = ${p.measurement}, bedrooms = ${p.bedrooms},
      bathrooms = ${p.bathrooms}, balconies = ${p.balconies}, security_deposit = ${p.securityDeposit},
      year = ${p.year}, description = ${p.description}, features = ${p.features}, images = ${p.images},
      videos = ${p.videos}, status = ${p.status}, featured = ${p.featured}, updated_at = now()
    WHERE id = ${id}
    RETURNING *`
  return rows[0] as Row | undefined
}

// Public listings for one company page, featured first; sold ones go last
export async function listCompanyProperties(company: CompanySlug) {
  await ensurePropertiesSeeded()
  const sql = await db()
  const rows = await sql`
    SELECT * FROM properties WHERE company = ${company} AND status <> 'draft'
    ORDER BY status = 'sold', featured DESC, created_at DESC`
  return rows.map(toPropertyJSON)
}

// Every listing visitors may see, for the search page
export async function listPublicProperties() {
  await ensurePropertiesSeeded()
  const sql = await db()
  const rows = await sql`SELECT * FROM properties WHERE status <> 'draft' ORDER BY featured DESC, created_at DESC`
  return rows.map(toPropertyJSON)
}

export async function findProperty(id: string) {
  if (!isId(id)) return undefined
  const sql = await db()
  const rows = await sql`SELECT * FROM properties WHERE id = ${id}`
  return rows[0] as Row | undefined
}

// The four listings that used to be hard-coded, inserted once into an empty collection.
// Fixed ids keep their page addresses the same if the database is ever created again.
const SEED: (Partial<PropertyInput> & { id: string; company: CompanySlug })[] = [
  {
    id: '7f0d7c52-5b0e-4b61-9d0a-3c1f0a6e1001',
    company: 'developers',
    title: '1500 sq ft Residential Plot',
    location: 'Doddakanahalli, Bengaluru',
    price: 'On Request',
    propertyType: 'Residential Plot',
    images: ['/properties/set1.jpeg'],
    measurement: '1500 sq ft',
    bedrooms: 'Residential Plot',
    description: 'Prime residential plot in Doddakanahalli, Bengaluru. Close to IT hubs, schools, hospitals.',
    year: '2025',
    features: ['Corner Plot', 'East Facing', 'All Approvals Done', 'Ready to Build'],
  },
  {
    id: '7f0d7c52-5b0e-4b61-9d0a-3c1f0a6e1002',
    company: 'real-estate',
    title: '4800 sq ft Land with 16 Units',
    location: 'Kasavanahalli, Bengaluru',
    price: 'On Request',
    propertyType: 'Apartment for Sale',
    images: ['/properties/set2.jpeg'],
    measurement: '4800 sq ft',
    bedrooms: '16 Units of 2BHK',
    description: '4800 sq ft land featuring 16 ready 2BHK units. Excellent rental yield.',
    year: '2025',
    features: ['Fully Rented', 'Regular Income', 'Prime Location', 'High Appreciation'],
  },
  {
    id: '7f0d7c52-5b0e-4b61-9d0a-3c1f0a6e1003',
    company: 'real-estate',
    title: 'Koramangala Premium Property',
    location: 'Koramangala, Bengaluru',
    price: 'On Request',
    propertyType: 'Commercial Property',
    images: ['/properties/set3.1.jpeg', '/properties/set3.jpeg'],
    measurement: '600 sq ft land | 3400 sq ft built-up',
    bedrooms: '4 BHK + Commercial Space',
    description: 'Premium property in Koramangala with 600 sq ft land and 3400 sq ft built-up area.',
    year: '2018',
    features: ['Prime Koramangala', 'High Rental Income', 'Mixed Use Property', 'Modern Construction'],
  },
  {
    id: '7f0d7c52-5b0e-4b61-9d0a-3c1f0a6e1004',
    company: 'real-estate',
    title: 'Legacy Commercial Building',
    location: 'Koramangala, Bengaluru',
    price: 'On Request',
    propertyType: 'Commercial Property',
    images: ['/properties/set4.jpeg'],
    measurement: 'Commercial Building',
    bedrooms: 'Commercial Space',
    description: 'Well-maintained commercial building in Koramangala.',
    year: '2005',
    features: ['Prime Location', 'High Footfall', 'Redevelopment Potential', 'Stable Income'],
  },
]

let seeded = false
export async function ensurePropertiesSeeded() {
  if (seeded) return
  const sql = await db()
  // user_version marks a database whose samples were already added, so deleting every
  // listing doesn't bring them back after a restart
  const [{ user_version: done }] = await sql`PRAGMA user_version`
  if (!done) {
    const [{ count }] = await sql`SELECT count(*) AS count FROM properties`
    await sql`PRAGMA user_version = 1`
    if (count === 0) for (const { id, ...p } of SEED) await insertProperty(propertyInput.parse(p), id)
  }
  seeded = true
}
