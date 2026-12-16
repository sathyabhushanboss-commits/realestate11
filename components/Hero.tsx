import Image from 'next/image'
import Link from 'next/link'
import CompanyScene from '@/components/CompanyScenes'
import HeroCompanies, { type HeroCompany } from '@/components/HeroCompanies'
import LeadPopup from '@/components/LeadPopup'
import { COMPANY_CONTENT, serviceAnchor, serviceSummary } from '@/lib/companyContent'
import type { CompanySlug } from '@/lib/companies'

const heroServices = (slug: CompanySlug) =>
  COMPANY_CONTENT[slug].services.map((s) => ({
    title: s.title,
    summary: serviceSummary(s.description),
    image: s.image,
    href: `/${slug}#${serviceAnchor(s.title)}`,
  }))

const COMPANIES: HeroCompany[] = [
  {
    href: '/developers',
    number: '01',
    title: 'Sri Megha Lakshmi Developers',
    subtitle: 'Premium Land Development & Plotting Company',
    description: 'Sri Megha Lakshmi Developers is one of Bengaluru\'s trusted real estate development companies specializing in land acquisition, site conversion, plotting, and residential and commercial layout development.',
    scene: <CompanyScene slug="developers" />,
    services: heroServices('developers'),
  },
  {
    href: '/constructions',
    number: '02',
    title: 'Sri Megha Lakshmi Constructions',
    subtitle: 'Residential, Commercial & Interior Construction Experts',
    description: 'Sri Megha Lakshmi Constructions delivers high-quality construction services for residential, commercial, and industrial projects.',
    scene: <CompanyScene slug="constructions" />,
    services: heroServices('constructions'),
  },
  {
    href: '/real-estate',
    number: '03',
    title: 'Sri Megha Lakshmi Real Estate',
    subtitle: 'Property Sales, Rentals & Legal Documentation Services',
    description: 'Sri Megha Lakshmi Real Estate offers complete real estate solutions including property buying, selling, rentals, leasing, legal documentation, registration, and property consultancy services.',
    scene: <CompanyScene slug="real-estate" />,
    services: heroServices('real-estate'),
  },
]

// Real project photos
const GALLERY = [
  { id: 1, title: 'Residential Apartments', image: '/properties/set3.1.jpeg', category: 'Koramangala' },
  { id: 2, title: 'Commercial Building', image: '/properties/set1.jpeg', category: 'Doddakannalli' },
  { id: 3, title: 'Residential Units', image: '/properties/set2.jpeg', category: 'Kasavanahalli' },
  { id: 4, title: 'Legacy Commercial Building', image: '/properties/set4.jpeg', category: 'Koramangala' },
  { id: 5, title: 'Premium Residence', image: '/properties/set3.jpeg', category: 'Koramangala' },
  { id: 6, title: 'Rental Apartments', image: '/properties/set2.jpeg', category: 'Kasavanahalli' },
]

export default function Hero() {
  return (
    <>
      <LeadPopup />

      {/* MAIN HERO SECTION */}
      <section className="relative overflow-hidden bg-[#F8F6F2] pt-0 pb-20 lg:pb-28">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-[-250px] right-[-250px] w-[700px] h-[700px] rounded-full bg-[#D4A017]/20 blur-3xl animate-pulse"></div>
          <div className="absolute bottom-[-250px] left-[-250px] w-[700px] h-[700px] rounded-full bg-[#9B1C1C]/10 blur-3xl"></div>
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:70px_70px]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center max-w-5xl mx-auto pt-10">
            <div className="inline-flex items-center gap-4 bg-white/80 border border-[#D4A017]/20 rounded-full px-6 py-3 shadow-lg mb-8">
              <div className="relative flex items-center justify-center">
                <span className="absolute w-5 h-5 rounded-full bg-[#D4A017]/40 animate-ping"></span>
                <span className="absolute w-4 h-4 rounded-full bg-[#D4A017]/60 animate-pulse"></span>
                <span className="relative w-3 h-3 rounded-full bg-[#D4A017] shadow-[0_0_20px_#D4A017]"></span>
              </div>
              <p className="tracking-[2px] sm:tracking-[6px] md:tracking-[8px] text-[#9B1C1C] font-bold uppercase text-[11px] sm:text-xs md:text-sm">
                Bengaluru&apos;s Trusted Real Estate &amp; Construction Company
              </p>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-tight text-[#9B1C1C]">
              Sri Megha Lakshmi
              <br />
              <span className="text-[#D4A017]">Group Of Companies</span>
            </h1>
            <p className="mt-6 md:mt-8 text-base md:text-2xl text-[#4A1F12]/80 leading-relaxed">
              Delivering excellence in land development, construction, property sales, rentals, interiors, legal documentation, e-Khata, and premium real estate services across Bengaluru.
            </p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-5 mt-8 md:mt-12">
              <Link href="/properties" className="bg-[#9B1C1C] hover:bg-[#7E1717] text-white px-6 md:px-8 py-3 md:py-5 rounded-xl md:rounded-2xl text-base md:text-lg font-semibold shadow-xl hover:scale-105 transition-all duration-500">
                Explore Properties
              </Link>
              <Link href="/contact" className="bg-white/80 border border-[#D4A017]/20 hover:bg-white text-[#4A1F12] px-6 md:px-8 py-3 md:py-5 rounded-xl md:rounded-2xl text-base md:text-lg font-semibold shadow-lg hover:-translate-y-1 transition-all duration-500">
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="relative mt-16 md:mt-20 flex justify-center">
            <div className="absolute w-[500px] md:w-[600px] h-[500px] md:h-[600px] rounded-full bg-[#D4A017]/20 blur-3xl"></div>
            <div className="relative rounded-2xl md:rounded-[40px] overflow-hidden border border-white/40 shadow-2xl">
              <Image src="/logo.jpeg" alt="Sri Megha Lakshmi Group - Leading Real Estate and Construction Company in Bangalore" width={500} height={500} preload sizes="320px" className="w-[306px] lg:w-[320px] max-w-full h-auto object-cover hover:scale-105 transition-transform duration-[3000ms]" />
            </div>
          </div>

          <HeroCompanies companies={COMPANIES} />

          {/* PROJECT GALLERY */}
          <div className="mt-24 md:mt-32">
            <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
              <div className="inline-flex items-center gap-2 md:gap-3 bg-white/80 border border-[#D4A017]/20 rounded-full px-4 md:px-5 py-2 shadow-lg">
                <div className="w-2 h-2 rounded-full bg-[#D4A017] animate-pulse"></div>
                <p className="uppercase tracking-[3px] md:tracking-[5px] text-[#9B1C1C] text-xs md:text-sm font-bold">Project Gallery</p>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-[#9B1C1C] mt-5 md:mt-6">
                Our <span className="text-[#D4A017]">Work</span>
              </h2>
              <p className="mt-3 md:mt-4 text-base md:text-lg text-[#4A1F12]/70">
                A selection of properties we have developed, built and sold across Bengaluru
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {GALLERY.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                  <div className="relative h-48 md:h-64 lg:h-72 overflow-hidden bg-gray-100">
                    <Image
                      src={item.image}
                      alt={`${item.title}, ${item.category}, Bengaluru`}
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <div className="bg-white/90 rounded-xl px-4 py-2 text-center">
                        <p className="text-[#9B1C1C] font-bold text-xs md:text-sm">{item.category}</p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500">
                    <p className="text-[#F5D67B] text-[10px] md:text-xs font-semibold uppercase tracking-wider">{item.category}</p>
                    <h3 className="text-white font-bold text-sm md:text-base">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-10 md:mt-12">
              <Link href="/properties" className="inline-flex items-center gap-2 bg-[#9B1C1C] hover:bg-[#7E1717] text-white px-6 md:px-8 py-3 md:py-4 rounded-xl font-semibold shadow-lg transition-all duration-500 hover:scale-105">
                View All Properties
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-20 md:mt-24">
            {[
              { value: '15+', label: 'Years Experience' },
              { value: '500+', label: 'Happy Clients' },
              { value: '250+', label: 'Projects Completed' },
              { value: '100%', label: 'Legal Transparency' },
            ].map((item, index) => (
              <div key={index} className="bg-white/70 border border-white/40 rounded-2xl md:rounded-[30px] p-5 md:p-8 text-center shadow-lg hover:-translate-y-1 md:hover:-translate-y-2 transition-all duration-700">
                <p className="text-2xl md:text-4xl lg:text-5xl font-black text-[#9B1C1C]">{item.value}</p>
                <p className="mt-1 md:mt-3 text-[#4A1F12]/70 text-xs md:text-base">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}