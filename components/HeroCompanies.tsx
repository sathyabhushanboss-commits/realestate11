'use client'

import { useState, useSyncExternalStore, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronDown, ArrowUpRight } from 'lucide-react'
import PlayInView from './PlayInView'
import motion from './CompanyScenes.module.css'

export interface HeroCompany {
  href: string
  number: string
  title: string
  subtitle: string
  description: string
  scene: ReactNode // animated illustration, rendered on the server
  services: { title: string; summary: string; image: string; href: string }[]
}

// Tracks whether the desktop (lg) layout is showing; false during server render
const DESKTOP_QUERY = '(min-width: 1024px)'
function subscribeDesktop(callback: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY)
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches
const getDesktopOnServer = () => false

// The three company cards, and the services of the selected one
export default function HeroCompanies({ companies }: { companies: HeroCompany[] }) {
  const [active, setActive] = useState(0)
  // Phones: each company card expands in place (accordion)
  const [mobileOpen, setMobileOpen] = useState<number | null>(null)
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktop, getDesktopOnServer)

  const selectCompany = (index: number, card: HTMLElement) => {
    setActive(index)
    const opening = mobileOpen !== index
    setMobileOpen(opening ? index : null)
    // Keep the tapped card in view after the previously open one collapses
    if (opening && !isDesktop) {
      setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'start' }), 320)
    }
  }

  return (
    <>
      <PlayInView className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-8 mt-20 md:mt-24">
        {companies.map((company, index) => {
          // Desktop highlights the selected card; phones highlight the expanded one
          const on = isDesktop ? active === index : mobileOpen === index
          const expanded = !isDesktop && mobileOpen === index
          return (
            <div
              key={company.href}
              className={`${motion.sweep} relative border rounded-2xl md:rounded-[36px] overflow-hidden scroll-mt-28 transition-all duration-700 ${
                on ? 'bg-[#9B1C1C] text-white border-[#9B1C1C] shadow-2xl' : 'bg-white/80 border-white/40 lg:hover:-translate-y-3 hover:shadow-xl'
              }`}
            >
              <div className={`${motion.goldLine} absolute z-10 top-0 left-0 w-full h-1 bg-gradient-to-r from-[#9B1C1C] via-[#E9C866] to-[#9B1C1C]`}></div>

              <button
                onClick={(e) => selectCompany(index, e.currentTarget.parentElement as HTMLElement)}
                aria-expanded={isDesktop ? undefined : expanded}
                aria-controls={`company-details-${index}`}
                className="block w-full text-left"
              >
                {company.scene}
                <span className="block p-6 md:p-8 pt-0 md:pt-0">
                <span className={`${motion.badge} relative z-10 -mt-8 md:-mt-10 w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl flex items-center justify-center text-2xl md:text-3xl font-black shadow-lg ring-4 ring-white/90 ${
                  on ? 'bg-white text-[#9B1C1C]' : 'bg-[#9B1C1C] text-white'
                }`}>
                  {company.number}
                </span>
                <h2 className="mt-5 md:mt-6 text-2xl md:text-3xl lg:text-4xl font-black leading-tight">{company.title}</h2>
                <p className={`mt-2 md:mt-3 font-bold uppercase tracking-[1px] md:tracking-[2px] text-xs md:text-sm ${
                  on ? 'text-[#F5D67B]' : 'text-[#D4A017]'
                }`}>
                  {company.subtitle}
                </p>
                {/* Short teaser; on phones the full text shows once expanded */}
                <p className={`mt-4 md:mt-6 leading-relaxed text-sm md:text-base ${
                  on ? 'text-white/80' : 'text-[#4A1F12]/75'
                } ${expanded ? 'hidden' : ''}`}>
                  <span className="line-clamp-3">{company.description}</span>
                </p>
                {/* Services passing by */}
                <span className={`${motion.ticker} -mx-6 md:-mx-8 mt-5 md:mt-6`} aria-hidden="true">
                  <span className={motion.tickerTrack}>
                    {[...company.services, ...company.services].map((service, i) => (
                      <span
                        key={i}
                        className={`mr-2.5 flex items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-xs font-semibold whitespace-nowrap ${
                          on ? 'border-white/20 bg-white/10 text-white' : 'border-[#D4A017]/30 bg-[#F8F6F2] text-[#4A1F12]'
                        }`}
                      >
                        <Image src={service.image} alt="" width={28} height={28} sizes="28px" className="w-7 h-7 rounded-full object-cover" />
                        {service.title}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="mt-6 md:mt-8 flex items-center justify-between">
                  <span className={`lg:hidden text-sm font-semibold ${on ? 'text-white' : 'text-[#9B1C1C]'}`}>
                    {expanded ? 'Show less' : 'View services'}
                  </span>
                  <span className={`relative w-10 h-10 rounded-full flex items-center justify-center lg:ml-auto ${on ? 'bg-white/15' : 'bg-[#9B1C1C]/10'}`}>
                    <span className={`${motion.halo} absolute inset-0 rounded-full border-2 ${on ? 'border-white/50' : 'border-[#D4A017]'}`} />
                    <span className={motion.arrow}>
                      <ChevronDown className={`w-5 h-5 transition-transform duration-500 ${on ? 'rotate-180' : ''}`} />
                    </span>
                  </span>
                </span>
                </span>
              </button>

              {/* PHONES: details expand inside the card */}
              <div
                id={`company-details-${index}`}
                className={`lg:hidden grid transition-[grid-template-rows] duration-500 ease-out ${
                  expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-6 pb-6 md:px-8 md:pb-8">
                    <p className="text-sm md:text-base leading-relaxed text-white/85">{company.description}</p>

                    <ul className="mt-6 space-y-3">
                      {company.services.map((service) => (
                        <li key={service.title}>
                          <Link
                            href={service.href}
                            tabIndex={expanded ? 0 : -1}
                            className="flex gap-3 rounded-2xl bg-white/10 border border-white/10 p-3 hover:bg-white/15 transition"
                          >
                            <span className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden">
                              <Image src={service.image} alt="" fill sizes="64px" className="object-cover" />
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-1 font-bold text-white">
                                {service.title}
                                <ArrowUpRight className="w-4 h-4 shrink-0 text-[#F5D67B]" />
                              </span>
                              <span className="block mt-1 text-sm leading-relaxed text-white/70">{service.summary}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                      <Link
                        href={company.href}
                        tabIndex={expanded ? 0 : -1}
                        className="text-center bg-white text-[#9B1C1C] px-6 py-3.5 rounded-xl font-semibold shadow-lg"
                      >
                        Visit {company.title.replace('Sri Megha Lakshmi ', '')}
                      </Link>
                      <Link
                        href="/contact"
                        tabIndex={expanded ? 0 : -1}
                        className="text-center border border-white/30 text-white px-6 py-3.5 rounded-xl font-semibold"
                      >
                        Contact Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </PlayInView>

      <div className="hidden lg:block mt-10">
        <div className="bg-white/80 border border-white/40 rounded-3xl lg:rounded-[40px] p-6 md:p-10 shadow-2xl">
          <div className="flex items-center gap-4 md:gap-6">
            <div className="w-14 h-14 md:w-20 md:h-20 shrink-0 rounded-2xl md:rounded-3xl bg-[#9B1C1C] text-white flex items-center justify-center text-2xl md:text-3xl font-black">
              {companies[active].number}
            </div>
            <div>
              <h2 className="text-2xl md:text-4xl font-black text-[#9B1C1C] leading-tight">{companies[active].title}</h2>
              <p className="mt-1 uppercase tracking-[2px] md:tracking-[3px] text-[#D4A017] font-bold text-xs md:text-sm">{companies[active].subtitle}</p>
            </div>
          </div>
          <p className="mt-6 md:mt-8 text-base md:text-lg leading-relaxed text-[#4A1F12]/75">{companies[active].description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 mt-8 md:mt-10">
            {companies[active].services.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="group flex gap-4 bg-[#F8F6F2] border border-[#D4A017]/10 rounded-2xl p-3 pr-5 hover:bg-white hover:shadow-lg hover:border-[#D4A017]/40 transition-all duration-500"
              >
                <span className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden">
                  <Image
                    src={service.image}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </span>
                <span className="min-w-0 py-1">
                  <span className="flex items-center gap-1.5 text-lg font-bold text-[#9B1C1C]">
                    {service.title}
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#D4A017] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="block mt-1 text-[#4A1F12]/70 text-sm leading-relaxed">{service.summary}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8 md:mt-10">
            <Link href={companies[active].href} className="text-center bg-[#9B1C1C] hover:bg-[#7E1717] text-white px-8 py-4 rounded-xl text-base font-semibold shadow-lg hover:scale-105 transition-all duration-500">
              Visit {companies[active].title.replace('Sri Megha Lakshmi ', '')}
            </Link>
            <Link href="/contact" className="text-center bg-[#F8F6F2] border border-[#D4A017]/20 hover:bg-white text-[#4A1F12] px-8 py-4 rounded-xl text-base font-semibold shadow-lg hover:-translate-y-1 transition-all duration-500">
              Contact Now
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
