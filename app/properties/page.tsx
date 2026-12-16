import PropertySearch from '@/components/PropertySearch'
import { listPublicProperties } from '@/lib/properties'

// Refreshed every 5 minutes, and immediately when the admin changes a listing
export const revalidate = 300

export default async function PropertiesPage() {
  // null tells the search box that the listings could not be loaded
  const properties = await listPublicProperties().catch((error) => {
    console.error('PropertiesPage: listings unavailable', error)
    return null
  })

  return (
    <main className="min-h-screen bg-[#F8F6F2]">
      <section className="bg-[#4A1F12] pt-12 md:pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">Properties in Bengaluru</h1>
          <p className="mt-4 text-white/80 text-lg max-w-2xl">
            Plots, homes, commercial spaces and construction projects from Sri Megha Lakshmi Group.
          </p>
        </div>
      </section>
      <div className="relative max-w-7xl mx-auto px-4 md:px-6 -mt-14 pb-20">
        <PropertySearch properties={properties} />
      </div>
    </main>
  )
}
