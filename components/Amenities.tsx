import type { ReactNode } from 'react'
import PlayInView from '@/components/PlayInView'
import {
  AmenityScene, ClubhouseScene, FitnessScene, GreenScene, ParkingScene, PoolScene, SecurityScene,
} from '@/components/AmenityScenes'
import motion from './CompanyScenes.module.css'

// wide cards take two columns; on large screens the pool moves to the end of the second row
const AMENITIES: { title: string; desc: string; scene: ReactNode; from: string; to: string; wide?: boolean; order?: string }[] = [
  { title: 'Clubhouse', desc: 'Luxury clubhouse spaces crafted for modern community living.', scene: <ClubhouseScene />, from: '#1a0a1c', to: '#6d1f1f', wide: true },
  { title: '24/7 Security', desc: 'Advanced security systems and gated community protection.', scene: <SecurityScene />, from: '#1d0808', to: '#5c1414' },
  { title: 'Green Spaces', desc: 'Beautiful landscaped gardens and peaceful outdoor environments.', scene: <GreenScene />, from: '#7a5a1c', to: '#2f5a28' },
  { title: 'Swimming Pool', desc: 'Luxury pool areas designed for relaxation and recreation.', scene: <PoolScene />, from: '#8a3b1e', to: '#d08a3a', wide: true, order: 'lg:order-last' },
  { title: 'Fitness Center', desc: 'Premium gym and wellness spaces for healthy lifestyles.', scene: <FitnessScene />, from: '#2a0d0a', to: '#7a1f14' },
  { title: 'Smart Parking', desc: 'Spacious and secure parking with modern access systems.', scene: <ParkingScene />, from: '#1b0f1f', to: '#4a1f12' },
]

export default function Amenities() {
  return (
    <section className="lazy-section relative overflow-hidden bg-ink py-20 md:py-28" aria-labelledby="amenities-heading">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute -top-48 -left-40 w-[560px] h-[560px] rounded-full bg-ruby/50 blur-3xl" />
        <div className="absolute -bottom-56 -right-40 w-[560px] h-[560px] rounded-full bg-gold/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-3 rounded-full border border-gold/40 bg-white/5 px-5 py-3 uppercase tracking-[5px] text-gold-soft text-xs md:text-sm font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
            Premium Amenities
          </p>
          <h2 id="amenities-heading" className="mt-8 text-4xl md:text-7xl font-black text-white leading-tight">
            Lifestyle Designed
            <br />
            <span className="text-gold">For Luxury Living</span>
          </h2>
          <p className="max-w-3xl mx-auto mt-6 md:mt-8 text-base md:text-xl text-white/75 leading-relaxed">
            Experience world-class amenities crafted to elevate comfort, wellness, security, and modern luxury lifestyles.
          </p>
        </div>

        <PlayInView className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mt-12 md:mt-16">
          {AMENITIES.map(({ title, desc, scene, from, to, wide, order = '' }) => (
            <article
              key={title}
              className={`${motion.sweep} ${wide ? 'col-span-2' : ''} ${order} group relative isolate flex flex-col justify-end overflow-hidden rounded-3xl border border-gold/25 min-h-[280px] md:min-h-[340px] shadow-[0_25px_60px_-20px_rgba(0,0,0,0.7)] transition duration-500 hover:border-gold hover:-translate-y-1`}
            >
              <div className="absolute inset-0 -z-10 transition-transform duration-700 group-hover:scale-105">
                <AmenityScene from={from} to={to}>{scene}</AmenityScene>
              </div>
              <div className="bg-gradient-to-t from-ink via-ink/90 to-transparent px-4 md:px-6 pt-14 pb-5 md:pb-6">
                <h3 className="text-base md:text-2xl font-black text-white">{title}</h3>
                <p className="mt-1.5 text-[0.8rem] md:text-base leading-snug text-white/75">{desc}</p>
              </div>
            </article>
          ))}
        </PlayInView>
      </div>
    </section>
  )
}
