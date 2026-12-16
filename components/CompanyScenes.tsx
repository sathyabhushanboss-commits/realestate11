import type { CSSProperties, ReactNode } from 'react'
import type { CompanySlug } from '@/lib/companies'
import s from './CompanyScenes.module.css'

// Decorative looping illustrations, drawn with plain SVG + CSS (no browser code).
// Motion lives in CompanyScenes.module.css.

const GOLD = '#D4A017'
const SOFT = '#E9C866'
const IVORY = '#F8F5EF'

// Start delay and loop length of one shape
const at = (d: number, t?: number, extra?: Record<string, string>) =>
  ({ '--d': `${d}s`, ...(t ? { '--t': `${t}s` } : {}), ...extra }) as CSSProperties
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ---------- Developers: a layout being planned, plot by plot ----------
const iso = (x: number, y: number): [number, number] => [200 + (x - y) * 30, 62 + (x + y) * 15]
const COLS = 5
// A road runs between the second and third row
const ROWS = [0, 1, 2.7, 3.7]
const diamond = (x: number, y: number, size = 0.88) =>
  [iso(x, y), iso(x + size, y), iso(x + size, y + size), iso(x, y + size)].map((p) => p.join(',')).join(' ')

function Tree({ x, y, d }: { x: number; y: number; d: number }) {
  const [cx, cy] = iso(x, y)
  return (
    <g className={s.grow} style={at(d)}>
      <rect x={cx - 1} y={cy - 6} width="2" height="7" fill="#5b3a1c" />
      <circle cx={cx} cy={cy - 10} r="6" fill="#5f8a3c" />
      <circle cx={cx - 2} cy={cy - 12} r="2.5" fill="#86b258" />
    </g>
  )
}

function Pin({ x, y, d }: { x: number; y: number; d: number }) {
  const [cx, cy] = iso(x, y)
  return (
    <g>
      <ellipse className={s.ping} style={at(d)} cx={cx} cy={cy} rx="11" ry="5.5" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <g className={s.bob} style={at(d)}>
        <path d={`M${cx} ${cy}c-9-11-10-14-10-18a10 10 0 0 1 20 0c0 4-1 7-10 18z`} fill="#C62828" stroke={IVORY} strokeWidth="1.2" />
        <circle cx={cx} cy={cy - 18} r="3.6" fill={IVORY} />
      </g>
    </g>
  )
}

function Cloud({ y, d, t, scale = 1 }: { y: number; d: number; t: number; scale?: number }) {
  return (
    <g className={s.drift} style={at(d, t)} opacity="0.16">
      <path d={`M0 ${y}h${46 * scale}a9 9 0 0 0 0-${16 * scale}a14 14 0 0 0-${26 * scale}-4a10 10 0 0 0-${20 * scale} ${20 * scale}z`} fill={IVORY} />
    </g>
  )
}

function DevelopersScene() {
  const road = [iso(-0.6, 2), iso(5.6, 2), iso(5.6, 2.6), iso(-0.6, 2.6)].map((p) => p.join(',')).join(' ')
  return (
    <>
      <g className={s.rays}>
        {range(12).map((i) => {
          const ray = (r: number) => [56 + r * Math.cos((i * Math.PI) / 6), 42 + r * Math.sin((i * Math.PI) / 6)].map((v) => v.toFixed(1))
          const [x1, y1] = ray(20)
          const [x2, y2] = ray(27)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={SOFT} strokeWidth="2" strokeLinecap="round" />
        })}
      </g>
      <circle className={s.twinkle} style={at(0, 5)} cx="56" cy="42" r="14" fill={GOLD} />
      <Cloud y={40} d={0} t={30} />
      <Cloud y={64} d={-14} t={38} scale={0.8} />

      <polygon points={road} fill="#1b0c07" />
      {range(7).map((i) => {
        const [x1, y1] = iso(i * 0.85 - 0.3, 2.3)
        const [x2, y2] = iso(i * 0.85 + 0.1, 2.3)
        return <line key={i} className={s.twinkle} style={at(i * 0.2, 2.8)} x1={x1} y1={y1} x2={x2} y2={y2} stroke={SOFT} strokeWidth="1.4" />
      })}

      {ROWS.map((y, r) =>
        range(COLS).map((x) => (
          <g key={`${r}-${x}`} className={s.lay} style={at((x + r) * 0.28)}>
            <polygon points={diamond(x, y)} fill={(x + r) % 3 === 0 ? '#b98a3a' : (x + r) % 3 === 1 ? '#8f5f2a' : '#a5752f'} stroke={SOFT} strokeWidth="1" />
            <polygon points={diamond(x + 0.22, y + 0.22, 0.44)} fill="none" stroke={IVORY} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="3 2" />
          </g>
        ))
      )}

      <g className={s.carA} style={at(0, 7)}>
        <ellipse cx={iso(2.5, 2.22)[0]} cy={iso(2.5, 2.22)[1]} rx="7" ry="4" fill={IVORY} />
        <ellipse cx={iso(2.5, 2.22)[0]} cy={iso(2.5, 2.22)[1] - 2.5} rx="4" ry="2.4" fill="#9B1C1C" />
      </g>
      <g className={s.carB} style={at(-3, 9)}>
        <ellipse cx={iso(2.5, 2.42)[0]} cy={iso(2.5, 2.42)[1]} rx="7" ry="4" fill="#C62828" />
        <ellipse cx={iso(2.5, 2.42)[0]} cy={iso(2.5, 2.42)[1] - 2.5} rx="4" ry="2.4" fill={SOFT} />
      </g>

      {range(5).map((i) => <Tree key={i} x={i + 0.1} y={4.85} d={2 + i * 0.25} />)}
      <Tree x={5.2} y={0.4} d={2.4} />
      <Tree x={5.2} y={1.3} d={2.7} />
      <Pin x={1.4} y={0.5} d={0} />
      <Pin x={3.5} y={1.4} d={0.8} />
      <Pin x={2.4} y={3.2} d={1.5} />
    </>
  )
}

// ---------- Constructions: a tower going up floor by floor ----------
const FLOORS = 6
function ConstructionsScene() {
  return (
    <>
      <Cloud y={46} d={-6} t={34} />
      <Cloud y={84} d={-22} t={44} scale={0.8} />
      <rect x="0" y="204" width="400" height="16" fill="#240808" />

      {/* Tower */}
      {range(FLOORS).map((f) => {
        const y = 204 - (f + 1) * 24
        return (
          <g key={f} className={`${s.floor} ${s[`floor${f}`]}`}>
            <g>
              <rect x="96" y={y} width="124" height="24" fill={f % 2 ? '#5c1212' : '#6d1717'} />
              <rect x="92" y={y} width="132" height="4" fill={GOLD} />
              {range(4).map((c) => <rect key={c} x={96 + c * 40} y={y + 4} width="4" height="20" fill="#c9a24a" />)}
            </g>
            {range(3).map((c) => (
              <rect key={c} className={s.window} style={at(-((f * 2.3 + c * 1.7) % 7), 7)} x={107 + c * 40} y={y + 9} width="22" height="11" rx="1" fill="#FFE9A8" />
            ))}
          </g>
        )
      })}

      {/* Welding sparks */}
      {range(6).map((i) => (
        <circle key={i} className={s.spark} style={at(i * 0.23, 1.4, { '--x': `${(i - 2.5) * 6}px` })} cx="222" cy="130" r="1.6" fill={SOFT} />
      ))}

      {/* Crane */}
      <g stroke={SOFT} strokeWidth="2" fill="none">
        <path d="M300 204V34M312 204V34" />
        {range(8).map((i) => <path key={i} d={`M300 ${204 - i * 21}l12-21M312 ${204 - i * 21}l-12-21`} strokeWidth="1.2" />)}
        <path d="M150 34H362M306 14L180 34M306 14l48 20M306 14v20" />
      </g>
      <rect x="344" y="34" width="18" height="14" fill={GOLD} />
      <circle className={s.twinkle} style={at(0, 1.2)} cx="306" cy="12" r="3.5" fill="#FF6B5B" />
      <g className={s.trolley}>
        <rect x="254" y="33" width="14" height="6" fill={IVORY} />
        <g className={s.load}>
          <path d="M261 39v22M261 61l-12 8M261 61l12 8" stroke={IVORY} strokeWidth="1.2" />
          <rect x="247" y="69" width="28" height="7" fill={GOLD} />
        </g>
      </g>

      {/* Concrete mixer */}
      <path d="M26 204l9-20h22l9 20" stroke={SOFT} strokeWidth="2" fill="none" />
      <g className={s.drum}>
        <circle cx="46" cy="176" r="15" fill={GOLD} stroke={IVORY} strokeWidth="1.5" />
        <path d="M46 161v30M31 176h30" stroke="#6d1717" strokeWidth="2.5" />
      </g>

      {/* Flags and barrier lights */}
      {range(6).map((i) => (
        <circle key={i} className={s.twinkle} style={at(i * 0.25, 1.5)} cx={236 + i * 26} cy="210" r="3" fill={i % 2 ? '#FF6B5B' : SOFT} />
      ))}
    </>
  )
}

// ---------- Real estate: the city lighting up at night ----------
const TOWERS: [x: number, w: number, floors: number][] = [[14, 46, 6], [70, 54, 9], [132, 42, 5], [236, 48, 8], [292, 40, 6], [340, 50, 10]]
function RealEstateScene() {
  return (
    <>
      {range(12).map((i) => (
        <circle key={i} className={s.twinkle} style={at((i * 0.7) % 3, 2.4 + (i % 4) * 0.7)} cx={18 + ((i * 83) % 372)} cy={10 + ((i * 37) % 56)} r={i % 3 ? 1.1 : 1.8} fill={IVORY} />
      ))}
      <circle className={s.twinkle} style={at(0, 6)} cx="206" cy="36" r="13" fill={SOFT} opacity="0.9" />
      <Cloud y={58} d={-10} t={40} />

      {TOWERS.map(([x, w, floors], t) => {
        const top = 198 - floors * 15 - 6
        const cols = Math.floor((w - 8) / 12)
        return (
          <g key={x}>
            <rect x={x} y={top} width={w} height={198 - top} fill={t % 2 ? '#2a0d1b' : '#371023'} stroke={GOLD} strokeOpacity="0.7" strokeWidth="1" />
            {range(floors).map((f) =>
              range(cols).map((c) => {
                // One window in four switches on and off, the rest stay lit or dark
                const k = (f * 7 + c * 5 + t * 3) % 4
                return (
                  <rect
                    key={`${f}-${c}`}
                    className={k < 1 ? s.window : undefined}
                    style={k < 1 ? at(-((f * 1.7 + c * 2.3 + t) % 7), 5 + ((f + c) % 4)) : undefined}
                    x={x + 7 + c * 12}
                    y={top + 8 + f * 15}
                    width="6"
                    height="8"
                    fill={k === 3 ? '#5a2236' : '#FFD978'}
                  />
                )
              })
            )}
          </g>
        )
      })}

      {/* House with a swinging key */}
      <path d="M178 198v-32l26-20 26 20v32z" fill="#9B1C1C" stroke={SOFT} strokeWidth="1.5" />
      <rect x="198" y="178" width="12" height="20" fill={SOFT} />
      <circle className={s.ping} style={at(0, 3)} cx="204" cy="112" r="20" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <circle className={s.ping} style={at(1.5, 3)} cx="204" cy="112" r="20" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <g className={s.keySwing}>
        <circle cx="204" cy="100" r="9" fill="none" stroke={GOLD} strokeWidth="5" />
        <path d="M204 110v27M204 128h8M204 136h10" stroke={GOLD} strokeWidth="5" />
      </g>

      {/* Street */}
      <rect x="0" y="198" width="400" height="22" fill="#0d0409" />
      {range(9).map((i) => (
        <rect key={i} className={s.twinkle} style={at(i * 0.15, 2.4)} x={8 + i * 46} y="208" width="18" height="1.6" fill={SOFT} />
      ))}
      {range(3).map((i) => (
        <g key={i} className={s.street} style={at(-i * 2.9, 8)}>
          <rect x="0" y="200" width="20" height="5" rx="2.5" fill={i === 1 ? '#C62828' : IVORY} />
          <circle cx="20" cy="202.5" r="2.2" fill="#FFE9A8" />
        </g>
      ))}
      {range(2).map((i) => (
        <g key={i} className={s.streetBack} style={at(-i * 4.5, 10)}>
          <rect x="0" y="212" width="20" height="5" rx="2.5" fill={i ? GOLD : '#b9a9a0'} />
          <circle cx="1" cy="214.5" r="2.2" fill="#FFE9A8" />
        </g>
      ))}
    </>
  )
}

const SCENES: Record<CompanySlug, [className: string, art: ReactNode]> = {
  developers: [s.developers, <DevelopersScene key="d" />],
  constructions: [s.constructions, <ConstructionsScene key="c" />],
  'real-estate': [s.realEstate, <RealEstateScene key="r" />],
}

export default function CompanyScene({ slug }: { slug: CompanySlug }) {
  const [className, art] = SCENES[slug]
  return (
    <span className={`${s.scene} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" focusable="false">
        {art}
      </svg>
    </span>
  )
}
