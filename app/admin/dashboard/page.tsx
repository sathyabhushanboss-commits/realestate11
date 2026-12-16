import Link from 'next/link'
import { db } from '@/lib/db'
import { requirePageSession } from '@/lib/auth'
import { ENQUIRY_SELECT, toEnquiryJSON } from '@/lib/enquiries'
import { isCompanySlug } from '@/lib/listingOptions'
import { PageHeader } from '@/components/PanelShell'
import ListingsManager from '@/components/admin/ListingsManager'
import StatusBadge from '@/components/StatusBadge'

export default async function AdminDashboard({ searchParams }: PageProps<'/admin/dashboard'>) {
  await requirePageSession('admin')
  const { company } = await searchParams
  const sql = await db()
  const [{ count: newEnquiries }] = await sql`SELECT count(*) AS count FROM enquiries WHERE status = 'new'`
  const recent = (await sql.query(`${ENQUIRY_SELECT} ORDER BY e.created_at DESC LIMIT 5`)).map(toEnquiryJSON)
  const temporaryStorage = Boolean(process.env.VERCEL) && !process.env.DATABASE_PATH

  return (
    <>
      <PageHeader title="Dashboard" description="Listings for Developers, Constructions and Real Estate" />

      {temporaryStorage && (
        <p role="alert" className="mb-6 rounded-xl border border-ruby/30 bg-ruby/5 px-5 py-4 text-sm text-ruby">
          <strong>Changes made here will be lost.</strong> This server has no permanent storage, so listings you add can
          disappear at any time and photo uploads will fail. Connect permanent storage before adding real listings.
        </p>
      )}

      <ListingsManager initialTab={isCompanySlug(company) ? company : 'all'} />

      <section className="card mt-10 overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-bronze/10">
          <h2 className="font-semibold text-bronze">
            Latest enquiries {newEnquiries > 0 && <span className="text-ruby">({newEnquiries} new)</span>}
          </h2>
          <Link href="/admin/enquiries" className="text-sm text-ruby font-semibold">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-6 py-10 text-center text-bronze/50">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-bronze/10">
            {recent.map((e) => (
              <li key={e._id} className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-bronze truncate">
                    {e.name} <span className="text-bronze/50 font-normal">· {e.phone}</span>
                  </p>
                  <p className="text-sm text-bronze/60 truncate">
                    {e.property?.title ?? (e.type === 'site-visit' ? 'Site visit request' : 'General enquiry')}
                  </p>
                </div>
                <StatusBadge status={e.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
