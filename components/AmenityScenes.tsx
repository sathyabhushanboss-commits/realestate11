import type { CSSProperties, ReactNode } from 'react'
import m from './Amenities.module.css'
import s from './CompanyScenes.module.css'

// Decorative SVG scenes for the amenities section. Small cards crop to the middle
// 190 units, so the subject of those scenes stays between x=105 and x=295.

const GOLD = '#D4A017'
const SOFT = '#E9C866'
const IVORY = '#F8F5EF'
const RUBY = '#9B1C1C'

const at = (d: number, t?: number, extra?: Record<string, string>) =>
  ({ '--d': `${d}s`, ...(t ? { '--t': `${t}s` } : {}), ...extra }) as CSSProperties
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
// Fixed decimals so server and browser produce the same markup
const polar = (cx: number, cy: number, r: number, deg: number) =>
  [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1))

function Palm({ x, y, h, d }: { x: number; y: number; h: number; d: number }) {
  const top = y - h
  return (
    <g className={m.palm} style={at(d, 5)}>
      <path d={`M${x} ${y}q5-${h / 2} 0-${h}`} stroke="#7a5228" strokeWidth="4" fill="none" />
      {[[-26, 8], [-20, -8], [0, -17], [20, -8], [26, 8]].map(([dx, dy]) => (
        <path key={dx} d={`M${x} ${top}q${dx / 2} ${dy - 10} ${dx} ${dy}q${Math.round(-dx / 3)} -5 ${-dx} ${-dy}z`} fill="#4f7d3a" stroke="#4f7d3a" strokeWidth="3" strokeLinejoin="round" />
      ))}
    </g>
  )
}

export function ClubhouseScene() {
  return (
    <>
      {range(14).map((i) => (
        <circle key={i} className={s.twinkle} style={at((i * 0.6) % 3, 2.5 + (i % 3))} cx={12 + ((i * 71) % 380)} cy={10 + ((i * 29) % 62)} r={i % 4 ? 1 : 1.8} fill={IVORY} />
      ))}
      {/* Fireworks */}
      {[[70, 48, 0], [330, 40, 1.4], [205, 30, 2.6]].map(([cx, cy, d]) => (
        <g key={cx} className={m.burst} style={at(d)}>
          {range(10).map((i) => {
            const [x1, y1] = polar(cx, cy, 9, i * 36)
            const [x2, y2] = polar(cx, cy, 21, i * 36)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 ? SOFT : '#FF8A7A'} strokeWidth="2" strokeLinecap="round" />
          })}
        </g>
      ))}
      {/* Building */}
      <path d="M66 178v-62h268v62z" fill="#5c1a14" />
      <path d="M50 116l34-26h232l34 26z" fill="#7d2a1b" stroke={GOLD} strokeWidth="1.5" />
      <path d="M150 90l50-30 50 30z" fill={RUBY} stroke={GOLD} strokeWidth="1.5" />
      <circle className={s.twinkle} style={at(0, 4)} cx="200" cy="79" r="5" fill={SOFT} />
      {[78, 108, 138, 236, 266, 296].map((x, i) => (
        <g key={x}>
          <rect className={s.twinkle} style={at(i * 0.5, 4.5)} x={x} y="126" width="24" height="40" rx="12" fill="#FFD978" />
          <path d={`M${x + 12} 126v40M${x} 148h24`} stroke="#5c1a14" strokeWidth="1.5" />
        </g>
      ))}
      <path d="M180 178v-40a20 20 0 0 1 40 0v40z" fill="#FFE9A8" stroke={GOLD} strokeWidth="2" />
      <path d="M200 120v58" stroke={GOLD} strokeWidth="1.5" />
      {/* String of lights */}
      <path d="M50 116q37 20 75 0t75 0 75 0 75 0" fill="none" stroke={SOFT} strokeOpacity="0.5" />
      {range(13).map((i) => (
        <circle key={i} className={m.chase} style={at(i * 0.12)} cx={50 + i * 25} cy={i % 3 === 0 ? 116 : 122} r="2.6" fill={i % 2 ? '#FFE9A8' : '#FF8A7A'} />
      ))}
      <Palm x={34} y={180} h={62} d={0} />
      <Palm x={366} y={180} h={70} d={-2} />
      <rect y="178" width="400" height="90" fill="#210b08" />
      {range(3).map((i) => (
        <g key={i} className={m.walk} style={at(-i * 5, 15)}>
          <circle cx="0" cy="166" r="3.2" fill={IVORY} />
          <path d="M-3 180l1-10h4l1 10z" fill={i % 2 ? SOFT : '#e8b7a8'} />
        </g>
      ))}
    </>
  )
}

export function SecurityScene() {
  return (
    <>
      {[78, 58].map((r, i) => (
        <circle key={r} cx="200" cy="96" r={r} fill="none" stroke={SOFT} strokeOpacity="0.25" strokeDasharray={i ? '3 7' : '14 8'} className={i ? m.orbitBack : m.orbit} strokeWidth="1.5" />
      ))}
      {[0, 1.3].map((d) => (
        <circle key={d} className={s.ping} style={at(d, 2.6)} cx="200" cy="96" r="46" fill="none" stroke={GOLD} strokeWidth="1.5" />
      ))}
      <path className={m.radar} d="M200 96V18a78 78 0 0 1 55 23z" fill={SOFT} fillOpacity="0.2" />
      {[[150, 60], [252, 72], [240, 138], [156, 132]].map(([x, y], i) => (
        <circle key={x} className={s.twinkle} style={at(i * 0.9, 3.6)} cx={x} cy={y} r="3" fill="#FF6B5B" />
      ))}
      <g className={s.bob} style={at(0, 3.4)}>
        <path d="M200 54l34 12v26c0 23-15 37-34 45-19-8-34-22-34-45V66z" fill={RUBY} stroke={GOLD} strokeWidth="3" />
        <path d="M185 96l11 11 20-22" fill="none" stroke={IVORY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <rect className={m.scan} x="166" y="92" width="68" height="3" fill={SOFT} />
      </g>
      {/* Camera */}
      <path className={m.beam} d="M150 34l54 62-40 22z" fill="#FFE9A8" fillOpacity="0.13" />
      <path d="M130 20v14h8" stroke={IVORY} strokeWidth="3" fill="none" />
      <rect x="134" y="24" width="22" height="12" rx="3" fill={IVORY} />
      <circle className={s.twinkle} style={at(0, 1)} cx="151" cy="30" r="2.4" fill="#FF3B30" />
    </>
  )
}

export function GreenScene() {
  return (
    <>
      <circle className={s.ping} style={at(0, 4)} cx="256" cy="48" r="22" fill={SOFT} fillOpacity="0.25" />
      <circle className={s.bob} style={at(0, 6)} cx="256" cy="48" r="15" fill={GOLD} />
      <path d="M0 150q70-46 150-14t120-8 130 6v140H0z" fill="#23441f" />
      <path d="M0 170q90-34 190-10t210-8v120H0z" fill="#2f5a28" />
      {[[134, 158, 1], [176, 150, 1.35], [222, 156, 1.1], [272, 152, 1.25], [80, 156, 1.3], [326, 154, 1.2]].map(([x, y, k], i) => (
        <g key={x} className={m.palm} style={at(-i * 0.8, 4 + (i % 3))}>
          <rect x={x - 2} y={y - 22 * k} width="4" height={22 * k} fill="#6b4423" />
          <circle cx={x} cy={y - 34 * k} r={16 * k} fill={i % 2 ? '#5f8a3c' : '#4a7a34'} />
          <circle cx={x - 8 * k} cy={y - 26 * k} r={10 * k} fill={i % 2 ? '#6f9d47' : '#5a8a40'} />
          <circle cx={x + 8 * k} cy={y - 27 * k} r={9 * k} fill={i % 2 ? '#527a34' : '#3f6b2d'} />
        </g>
      ))}
      {range(9).map((i) => (
        <g key={i} className={m.palm} style={at(-i * 0.4, 3)}>
          <path d={`M${108 + i * 23} 182v-12`} stroke="#86b258" strokeWidth="1.5" />
          <circle cx={108 + i * 23} cy="168" r="3.4" fill={['#E76F6F', SOFT, IVORY][i % 3]} />
        </g>
      ))}
      {[[126, 96, 0, '#FF8A7A'], [196, 78, -3, SOFT], [160, 126, -6, IVORY]].map(([x, y, d, c]) => (
        <g key={String(x)} className={m.flutter} style={at(Number(d), 9)}>
          <g className={m.flap}>
            <path d={`M${x} ${y}c-9-10-13-1-7 3-5 5 3 9 7-3zM${x} ${y}c9-10 13-1 7 3 5 5-3 9-7-3z`} fill={String(c)} />
          </g>
        </g>
      ))}
      {range(6).map((i) => (
        <ellipse key={i} className={m.leaf} style={at(i * 1.2, 7)} cx={112 + i * 28} cy="50" rx="4" ry="2" fill={i % 2 ? '#a8c86a' : SOFT} />
      ))}
    </>
  )
}

const WAVE = `M-80 0${range(16).map(() => 'q10-7 20 0t20 0').join('')}V160H-80z`
export function PoolScene() {
  return (
    <>
      <circle className={s.twinkle} style={at(0, 6)} cx="320" cy="44" r="18" fill={GOLD} />
      <path d="M0 96h400v20H0z" fill="#3b1a12" />
      {/* Umbrellas and loungers */}
      {[[60, '#C62828'], [118, GOLD], [292, GOLD], [350, '#C62828']].map(([x, c], i) => (
        <g key={String(x)}>
          <g className={m.palm} style={at(-i, 4.5)}>
            <path d={`M${x} 98V52`} stroke={IVORY} strokeWidth="2.5" />
            <path d={`M${Number(x) - 26} 62q26-32 52 0z`} fill={String(c)} />
            <path d={`M${Number(x) - 9} 62q9-32 18 0z`} fill={IVORY} fillOpacity="0.85" />
          </g>
          <path d={`M${Number(x) - 18} 98l8-8h26`} stroke={IVORY} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <Palm x={206} y={98} h={58} d={-1} />
      {/* Water */}
      <rect y="108" width="400" height="170" fill="#0d5f78" />
      <g transform="translate(0 116)"><path className={m.waveBack} style={at(0, 9)} d={WAVE} fill="#12809a" /></g>
      <g className={m.swim}>
        <circle cx="72" cy="126" r="6.5" fill="#e6b48f" />
        <path d="M67 121a7 7 0 0 1 12 2z" fill="#C62828" />
        <path d="M34 130q16-9 32 0" stroke="#e6b48f" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path className={s.twinkle} style={at(0, 0.8)} d="M22 130q6-8 10 0M16 134q5-5 8 0" stroke={IVORY} strokeWidth="2" fill="none" />
      </g>
      <g transform="translate(0 132)"><path className={m.wave} style={at(0, 7)} d={WAVE} fill="#1a9bb3" fillOpacity="0.9" /></g>
      <g className={m.ring}>
        <circle cx="304" cy="146" r="15" fill="none" stroke={IVORY} strokeWidth="9" />
        <circle cx="304" cy="146" r="15" fill="none" stroke="#C62828" strokeWidth="9" strokeDasharray="11.8 11.8" />
      </g>
      <g transform="translate(0 154)"><path className={m.waveBack} style={at(0, 6)} d={WAVE} fill="#157f97" fillOpacity="0.92" /></g>
      <g transform="translate(0 180)"><path className={m.wave} style={at(0, 8)} d={WAVE} fill="#0d5f78" fillOpacity="0.95" /></g>
      {range(12).map((i) => (
        <path key={i} className={s.twinkle} style={at((i * 0.45) % 2.4, 2.4)} d={`M${16 + ((i * 67) % 366)} ${140 + ((i * 17) % 46)}h14`} stroke={IVORY} strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
      ))}
    </>
  )
}

export function FitnessScene() {
  return (
    <>
      <circle cx="200" cy="94" r="76" fill="none" stroke={SOFT} strokeOpacity="0.14" strokeWidth="6" />
      <circle className={m.orbit} cx="200" cy="94" r="76" fill="none" stroke={GOLD} strokeWidth="6" strokeLinecap="round" strokeDasharray="130 348" />
      {[0, 1.3].map((d) => (
        <circle key={d} className={s.ping} style={at(d, 2.6)} cx="200" cy="112" r="42" fill={RUBY} fillOpacity="0.35" />
      ))}
      {/* Heartbeat */}
      <path d="M106 112h54l8-18 12 34 12-50 12 48 8-14h82" fill="none" stroke={SOFT} strokeOpacity="0.15" strokeWidth="2" />
      <path className={m.pulse} d="M106 112h54l8-18 12 34 12-50 12 48 8-14h82" fill="none" stroke="#FF8A7A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Lifter */}
      <path className={m.armLeft} d="M186 92l-12-44" stroke="#e6b48f" strokeWidth="8" strokeLinecap="round" />
      <path className={m.armRight} d="M214 92l12-44" stroke="#e6b48f" strokeWidth="8" strokeLinecap="round" />
      <circle cx="200" cy="72" r="11" fill="#e6b48f" />
      <path d="M189 70a11 11 0 0 1 22 0z" fill="#3a1a10" />
      <path d="M183 88h34l-5 38h-24z" fill="#C62828" />
      <path d="M190 126l-10 40M210 126l10 40" stroke={IVORY} strokeWidth="9" strokeLinecap="round" />
      <g className={m.lift}>
        <path d="M134 46h132" stroke={IVORY} strokeWidth="4" strokeLinecap="round" />
        <rect x="126" y="24" width="9" height="44" rx="3" fill={GOLD} />
        <rect x="138" y="30" width="7" height="32" rx="3" fill={SOFT} />
        <rect x="265" y="24" width="9" height="44" rx="3" fill={GOLD} />
        <rect x="255" y="30" width="7" height="32" rx="3" fill={SOFT} />
      </g>
      {range(6).map((i) => (
        <circle key={i} className={s.spark} style={at(i * 0.4, 2, { '--x': `${(i - 2.5) * 8}px` })} cx={200 + (i - 2.5) * 5} cy="66" r="1.8" fill="#9fd8e6" />
      ))}
      <path d="M130 170h140" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
    </>
  )
}

export function ParkingScene() {
  return (
    <>
      {/* Sign */}
      <circle className={s.ping} style={at(0, 3)} cx="252" cy="46" r="22" fill={SOFT} fillOpacity="0.3" />
      <path d="M252 66v78" stroke={IVORY} strokeWidth="3" />
      <g className={s.bob} style={at(0, 4)}>
        <rect x="232" y="26" width="40" height="40" rx="9" fill={RUBY} stroke={GOLD} strokeWidth="2.5" />
        <path d="M246 57V35h9a7 7 0 0 1 0 14h-9" fill="none" stroke={IVORY} strokeWidth="5" />
      </g>
      {/* Free-space lights */}
      {range(6).map((i) => (
        <g key={i}>
          <rect x={110 + i * 19} y="66" width="14" height="22" rx="2" fill="none" stroke={SOFT} strokeOpacity="0.45" />
          <circle className={s.window} style={at(-i * 1.3, 7)} cx={117 + i * 19} cy="77" r="3.4" fill={i % 3 === 1 ? '#FF6B5B' : '#7ED957'} />
        </g>
      ))}
      <rect y="144" width="400" height="130" fill="#14080b" />
      {range(9).map((i) => (
        <path key={i} className={m.chase} style={at(i * 0.16)} d={`M${94 + i * 24} 160l8 6-8 6`} fill="none" stroke={SOFT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* Car */}
      <g className={m.park}>
        <path d="M168 138v-10q0-7 8-8l10-2 10-13q3-4 9-4h22q6 0 9 5l8 12 10 3q7 2 7 9v8z" fill="#C62828" stroke={SOFT} strokeWidth="1.5" />
        <path d="M194 118l8-11h10v11zM216 118v-11h10l6 11z" fill="#FFE9A8" />
        <path className={s.twinkle} style={at(0, 1.6)} d="M261 126l46-8v22l-46-6z" fill="#FFE9A8" fillOpacity="0.35" />
        {[186, 244].map((x) => (
          <g key={x} className={m.orbit} style={{ animationDuration: '1.4s' }}>
            <circle cx={x} cy="139" r="9" fill="#0d0409" stroke={IVORY} strokeWidth="2.5" />
            <path d={`M${x - 7} 139h14M${x} 132v14`} stroke={IVORY} strokeWidth="1.5" />
          </g>
        ))}
      </g>
      {/* Barrier */}
      <rect x="196" y="104" width="10" height="42" rx="2" fill={GOLD} />
      <g className={m.barrier}>
        <rect x="200" y="106" width="76" height="7" rx="3.5" fill={IVORY} />
        {range(4).map((i) => <rect key={i} x={212 + i * 16} y="106" width="8" height="7" fill="#C62828" />)}
      </g>
      <circle className={s.twinkle} style={at(0, 1)} cx="201" cy="101" r="4" fill="#FF6B5B" />
    </>
  )
}

export function AmenityScene({ from, to, children }: { from: string; to: string; children: ReactNode }) {
  const style = { '--from': from, '--to': to, position: 'absolute', inset: 0, height: '100%' } as CSSProperties
  return (
    <span className={s.scene} style={style} aria-hidden="true">
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" focusable="false">
        {children}
      </svg>
    </span>
  )
}
