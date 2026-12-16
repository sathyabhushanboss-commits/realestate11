import type { CSSProperties } from 'react'
import PlayInView from '@/components/PlayInView'
import s from './CompanyScenes.module.css'
import m from './AreaMap.module.css'

// Illustrated map of Bengaluru. Places and main roads are plotted from their approximate
// latitude and longitude, so directions and distances are right; road shapes are simplified.

type Point = [lat: number, lng: number]
const xy = ([lat, lng]: Point) => [Math.round((lng - 77.46) * 9170) / 10, Math.round((13.27 - lat) * 9400) / 10]
const line = (points: Point[]) => 'M' + points.map((p) => xy(p).join(' ')).join('L')

// Where the name sits next to its pin
const PLACES: Record<string, { at: Point; side: 'left' | 'right' | 'below' }> = {
  Koramangala: { at: [12.9352, 77.6245], side: 'left' },
  Whitefield: { at: [12.9698, 77.75], side: 'below' },
  'HSR Layout': { at: [12.9116, 77.6412], side: 'left' },
  'Electronic City': { at: [12.8452, 77.6602], side: 'right' },
  'Sarjapur Road': { at: [12.901, 77.696], side: 'right' },
  'Hosur Road': { at: [12.878, 77.645], side: 'right' },
  Anekal: { at: [12.7105, 77.697], side: 'right' },
  Devanahalli: { at: [13.2437, 77.7172], side: 'left' },
  Hoskote: { at: [13.0707, 77.7981], side: 'left' },
  'Kanakapura Road': { at: [12.87, 77.544], side: 'below' },
}
const OFFICE = PLACES.Koramangala.at
const CENTRE: Point = [12.9767, 77.59]

const RING: Point[] = [
  [13.0358, 77.597], [13.022, 77.643], [12.999, 77.674], [12.9569, 77.7011], [12.926, 77.676], [12.9172, 77.6228],
  [12.907, 77.585], [12.925, 77.546], [12.942, 77.525], [12.985, 77.513], [13.028, 77.54], [13.0358, 77.597],
]
const ROADS: Point[][] = [
  [CENTRE, [13.0358, 77.597], [13.1, 77.596], [13.17, 77.65], [13.2437, 77.7172]], // Ballari Road
  [CENTRE, [12.984, 77.64], [13.007, 77.695], [13.04, 77.75], [13.0707, 77.7981]], // Old Madras Road
  [CENTRE, [12.96, 77.65], [12.9569, 77.7011], [12.9698, 77.75]], // Old Airport and Whitefield Road
  [CENTRE, [12.9172, 77.6228], [12.878, 77.645], [12.8452, 77.6602], [12.8, 77.705], [12.77, 77.77]], // Hosur Road
  [[12.8, 77.705], [12.75, 77.695], [12.7105, 77.697]], // Anekal Road
  [[12.9352, 77.6245], [12.92, 77.665], [12.901, 77.696], [12.86, 77.786]], // Sarjapur Road
  [CENTRE, [12.92, 77.573], [12.87, 77.544], [12.79, 77.51]], // Kanakapura Road
  [CENTRE, [12.942, 77.525], [12.9, 77.475]], // Mysuru Road
  [CENTRE, [13.028, 77.54], [13.08, 77.48]], // Tumakuru Road
  [CENTRE, [12.907, 77.597], [12.8, 77.577]], // Bannerghatta Road
]
const LAKES: { at: Point; rx: number; ry: number }[] = [
  { at: [12.937, 77.669], rx: 11, ry: 5 }, // Bellandur
  { at: [12.943, 77.742], rx: 8, ry: 4 }, // Varthur
  { at: [12.982, 77.62], rx: 5, ry: 4 }, // Halasuru
  { at: [13.046, 77.585], rx: 6, ry: 4 }, // Hebbal
]

const at = (d: number, t?: number, extra?: Record<string, string>) =>
  ({ '--d': `${d}s`, ...(t ? { '--t': `${t}s` } : {}), ...extra }) as CSSProperties
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const path = (d: string, delay: number, seconds: number) => at(delay, seconds, { offsetPath: `path("${d}")` })

// A gentle curve from the office to an area
function routeTo(place: Point) {
  const [x1, y1] = xy(OFFICE)
  const [x2, y2] = xy(place)
  const bend = x2 > x1 ? 0.18 : -0.18
  const cx = Math.round((x1 + x2) / 2 + (y2 - y1) * bend)
  const cy = Math.round((y1 + y2) / 2 - (x2 - x1) * bend)
  return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`
}

function Marker({ name, index }: { name: string; index: number }) {
  const { at: place, side } = PLACES[name]
  const [x, y] = xy(place)
  const office = place === OFFICE
  const turn = at(index * 2)
  const width = Math.round(name.length * 6.3 + 14)
  const left = side === 'left' ? x - width - 9 : side === 'right' ? x + 9 : x - width / 2
  const top = side === 'below' ? y + 6 : y - 14
  return (
    <g>
      <circle className={m.glow} style={turn} cx={x} cy={y} r="17" fill="#E9C866" fillOpacity="0.4" />
      {[0, 1.2].map((d) => (
        <circle key={d} className={s.ping} style={at(d + index * 0.3, 2.4)} cx={x} cy={y} r={office ? 14 : 9} fill="none" stroke={office ? '#FF8A7A' : '#E9C866'} strokeWidth="1.4" />
      ))}
      <g className={s.bob} style={at(index * 0.25, 2.4)}>
        <path d={`M${x} ${y}c-6-8-7.5-10-7.5-13.5a7.5 7.5 0 0 1 15 0c0 3.5-1.5 5.500-7.5 13.500z`} fill={office ? '#D4A017' : '#C62828'} stroke="#F8F5EF" strokeWidth="1.2" />
        <circle cx={x} cy={y - 13.5} r="2.8" fill="#F8F5EF" />
      </g>
      <g className={m.label} style={turn}>
        <rect x={left} y={top} width={width} height="17" rx="8.5" fill="#1E0C07" fillOpacity="0.88" stroke={office ? '#D4A017' : '#E9C866'} strokeOpacity={office ? 1 : 0.45} />
        <text x={left + width / 2} y={top + 12} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={office ? '#E9C866' : '#F8F5EF'}>{name}</text>
      </g>
    </g>
  )
}

export default function AreaMap({ areas }: { areas: string[] }) {
  const onMap = areas.filter((name) => PLACES[name])
  const ring = line(RING)
  const roads = ROADS.map(line)
  const [ox, oy] = xy(OFFICE)
  const [cx, cy] = xy(CENTRE)

  return (
    <section className="lazy-section py-14 md:py-20" aria-labelledby="areas-heading">
      <PlayInView className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-14 items-center">
          <div>
            <p className="text-[#8a6508] uppercase tracking-[0.3em] text-xs md:text-sm font-semibold">Across the city</p>
            <h2 id="areas-heading" className="mt-4 text-3xl md:text-5xl font-black text-ruby leading-tight">Areas We Serve in Bengaluru</h2>
            <p className="mt-4 text-bronze/80 text-base md:text-lg leading-relaxed">
              From our Koramangala office, our team covers these {areas.length} areas and the neighbourhoods around them.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {areas.map((area, i) => (
                <li key={area} className={`${m.chip} inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-4 py-2.5 text-sm md:text-base font-semibold shadow-sm`} style={at(i * 2)}>
                  <span className={`${m.chipDot} w-2 h-2 rounded-full bg-gold`} style={at(i * 0.2)} aria-hidden="true" />
                  <span className={m.chipText} style={at(i * 2)}>{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${s.sweep} relative overflow-hidden rounded-3xl border border-gold/40 shadow-[0_30px_80px_-25px_rgba(74,31,18,0.7)]`}>
            <div className={`${s.goldLine} absolute z-10 inset-x-0 top-0 h-1 bg-gradient-to-r from-ruby via-gold-soft to-ruby`} />
            <div className={`${s.scene} max-h-[46rem] w-full`} style={{ '--from': '#3a150d', '--to': '#150805', height: 'auto', aspectRatio: '360 / 584' } as CSSProperties}>
              <svg viewBox="0 -18 360 584" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Map of Bengaluru showing ${onMap.join(', ')}`}>
                <defs>
                  <radialGradient id="city-glow">
                    <stop offset="0" stopColor="#D4A017" stopOpacity="0.4" />
                    <stop offset="1" stopColor="#D4A017" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {range(21).map((i) => <path key={`v${i}`} d={`M${i * 30 - 120} -20V570`} stroke="#E9C866" strokeOpacity="0.06" />)}
                {range(19).map((i) => <path key={`h${i}`} d={`M-120 ${i * 31}H480`} stroke="#E9C866" strokeOpacity="0.06" />)}
                <circle className={m.pulse} cx={cx + 18} cy={cy + 20} r="150" fill="url(#city-glow)" />

                {/* Scan from the office */}
                <path className={m.sweep} style={{ '--cx': `${ox}px`, '--cy': `${oy}px` } as CSSProperties} d={`M${ox} ${oy}v-300a300 300 0 0 1 120 25z`} fill="#E9C866" fillOpacity="0.06" />

                {/* Lakes */}
                {LAKES.map(({ at: p, rx, ry }, i) => {
                  const [x, y] = xy(p)
                  return (
                    <g key={i}>
                      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#1a7f99" />
                      <ellipse className={s.ping} style={at(i * 0.7, 3.4)} cx={x} cy={y} rx={rx * 0.7} ry={ry * 0.7} fill="none" stroke="#9fe3f2" />
                      <path className={s.twinkle} style={at(i * 0.5, 2.2)} d={`M${x - 4} ${y}h6`} stroke="#d5f6ff" strokeWidth="1.2" strokeLinecap="round" />
                    </g>
                  )
                })}

                {/* Roads */}
                {[ring, ...roads].map((d) => <path key={d} d={d} fill="none" stroke="#7a4a1e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
                {[ring, ...roads].map((d) => <path key={d} d={d} fill="none" stroke="#1E0C07" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />)}
                <path className={m.edge} d={ring} fill="none" stroke="#E9C866" strokeOpacity="0.6" strokeWidth="1" />

                {/* City lights */}
                {range(24).map((i) => {
                  const angle = i * 2.4
                  const r = 14 + i * 3.4
                  return <rect key={i} className={s.twinkle} style={at((i * 0.37) % 3, 2.2 + (i % 4) * 0.5)} x={(cx + 12 + r * Math.cos(angle)).toFixed(1)} y={(cy + 8 + r * Math.sin(angle)).toFixed(1)} width="2.6" height={3 + (i % 3) * 2} fill={i % 4 ? '#FFD978' : '#FF8A7A'} />
                })}

                {/* Traffic */}
                {range(8).map((i) => (
                  <rect key={i} className={`${m.ride} ${i % 2 ? m.back : ''}`} style={path(ring, -i * 3.5, 28)} x="-3" y={i % 2 ? 0.4 : -2} width="6" height="1.8" rx="0.9" fill={i % 2 ? '#FF6B5B' : '#FFF3C9'} />
                ))}
                {roads.map((d, r) =>
                  [0, 1].map((i) => (
                    <rect key={`${r}-${i}`} className={`${m.ride} ${i ? m.back : ''}`} style={path(d, -r * 1.7 - i * 4, 11 + (r % 4) * 2)} x="-3" y={i ? 0.4 : -2} width="6" height="1.8" rx="0.9" fill={i ? '#FF6B5B' : '#FFF3C9'} />
                  ))
                )}

                {/* Routes from the office */}
                {onMap.filter((name) => PLACES[name].at !== OFFICE).map((name, i) => {
                  const d = routeTo(PLACES[name].at)
                  return (
                    <g key={name}>
                      <path className={m.route} d={d} fill="none" stroke="#FF8A7A" strokeOpacity="0.75" strokeWidth="1.4" strokeLinecap="round" />
                      <circle className={m.ride} style={path(d, -i * 0.6, 3.6)} r="2.8" fill="#FFF3C9" />
                    </g>
                  )
                })}

                {/* Flight to the airport near Devanahalli */}
                <path className={m.ride} style={path('M-20 190Q120 120 224 67T390 -10', 0, 16)} d="M9 0L2-1.600-2-8h-2.500l1.800 6.400H-5l-2-2.200h-1.600L-7.500 0l-1.100 3.800H-7l2-2.200h4.300L-4.500 8H-2l4-6.400z" fill="#F8F5EF" />

                {onMap.map((name, i) => <Marker key={name} name={name} index={areas.indexOf(name) >= 0 ? areas.indexOf(name) : i} />)}

                {/* Compass */}
                <g aria-hidden="true">
                  <circle cx="36" cy="44" r="19" fill="#1E0C07" fillOpacity="0.7" stroke="#D4A017" />
                  <g className={m.needle}>
                    <path d="M36 29l5 15h-10z" fill="#C62828" />
                    <path d="M36 59l5-15h-10z" fill="#F8F5EF" />
                  </g>
                  <text x="36" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E9C866">N</text>
                </g>
                <text x="12" y="556" fontSize="8" fill="#F8F5EF" fillOpacity="0.6">Illustrated map, not for navigation</text>
              </svg>
            </div>
          </div>
        </div>
      </PlayInView>
    </section>
  )
}
