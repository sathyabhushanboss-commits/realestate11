import type { CSSProperties, ReactNode } from 'react'
import PlayInView from '@/components/PlayInView'
import type { ProcessStep } from '@/lib/companyContent'
import s from './CompanyScenes.module.css'
import m from './ProcessSteps.module.css'

// "How It Works": one animated scene per step. The scenes are decorative SVG,
// drawn on the server; all motion is CSS.

const GOLD = '#D4A017'
const SOFT = '#E9C866'
const IVORY = '#F8F5EF'
const RUBY = '#C62828'

const at = (d: number, t?: number, extra?: Record<string, string>) =>
  ({ '--d': `${d}s`, ...(t ? { '--t': `${t}s` } : {}), ...extra }) as CSSProperties
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

function Sparkles({ points }: { points: [number, number][] }) {
  return points.map(([x, y], i) => (
    <path key={i} className={s.twinkle} style={at(i * 0.6, 2.4)} d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z`} fill={SOFT} />
  ))
}

function Paper({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x + 5} y={y + 5} width={w} height={h} rx="5" fill="#000" fillOpacity="0.3" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill={IVORY} />
    </>
  )
}

function ChatScene() {
  return (
    <>
      <g className={m.say} style={at(0)}>
        <path d="M38 34h92a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H62l-16 14V82h-8a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" fill={IVORY} />
        {/* Home, budget, place */}
        <path className={s.bob} style={at(0, 2.4)} d="M42 59l12-10 12 10v13H42z" fill={RUBY} />
        <g className={s.bob} style={at(0.3, 2.4)}>
          <circle cx="84" cy="61" r="11" fill={GOLD} />
          <path d="M79 55h10M79 59h10M79 55q8 0 8 4t-8 4l7 6" stroke={IVORY} strokeWidth="1.8" fill="none" />
        </g>
        <path className={s.bob} style={at(0.6, 2.4)} d="M114 73c-7-9-9-12-9-16a9 9 0 0 1 18 0c0 4-2 7-9 16z" fill={RUBY} />
      </g>
      <g className={m.say} style={at(1.4, undefined, { '--o': 'right bottom' })}>
        <path d="M146 76h58a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10h-4v12l-14-12h-40a10 10 0 0 1-10-10V86a10 10 0 0 1 10-10z" fill={RUBY} />
        {range(3).map((i) => <circle key={i} className={m.typing} style={at(i * 0.16)} cx={161 + i * 14} cy="94" r="4" fill={IVORY} />)}
      </g>
      <circle className={s.ping} style={at(0, 3)} cx="176" cy="44" r="13" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <Sparkles points={[[176, 44], [206, 58], [20, 112], [112, 116]]} />
    </>
  )
}

function VisitScene() {
  const stops: [number, number][] = [[38, 112], [96, 86], [150, 118], [196, 82]]
  return (
    <>
      <path d="M0 120q60-40 120-14t120-20v70H0z" fill="#000" fillOpacity="0.25" />
      <path d="M38 112L96 86l54 32 46-36" stroke={SOFT} strokeOpacity="0.3" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
      <path className={m.draw} pathLength="100" d="M38 112L96 86l54 32 46-36" stroke={GOLD} strokeWidth="3" strokeLinecap="round" fill="none" />
      {stops.map(([x, y], i) => (
        <g key={x}>
          <circle className={s.ping} style={at(i * 0.7, 2.8)} cx={x} cy={y} r="12" fill="none" stroke={SOFT} strokeWidth="1.5" />
          <g className={s.bob} style={at(i * 0.4, 2.6)}>
            <path d={`M${x - 14} ${y - 18}l14-12 14 12v16h-28z`} fill={i % 2 ? RUBY : IVORY} stroke={GOLD} strokeWidth="1.5" />
            <rect x={x - 3.5} y={y - 12} width="7" height="10" fill={GOLD} />
          </g>
        </g>
      ))}
      <g className={m.travel}>
        <circle cx="38" cy="112" r="7" fill={RUBY} stroke={IVORY} strokeWidth="2.5" />
      </g>
      <Sparkles points={[[64, 34], [130, 46], [222, 40]]} />
    </>
  )
}

function DocumentsScene() {
  return (
    <>
      <g className={s.bob} style={at(0, 5)}><g transform="rotate(-7 80 80)"><Paper x={44} y={24} w={74} h={100} /></g></g>
      <Paper x={84} y={18} w={84} h={112} />
      <path d="M94 32h38" stroke={RUBY} strokeWidth="4" strokeLinecap="round" />
      {range(4).map((i) => (
        <g key={i}>
          <rect x="94" y={44 + i * 20} width="11" height="11" rx="2.5" fill="none" stroke={GOLD} strokeWidth="1.6" />
          <path className={m.tick} style={at(i * 1.1)} pathLength="100" d={`M96 ${50 + i * 20}l3.5 3.5 7-9`} stroke="#2E7D32" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M112 ${50 + i * 20}h${[44, 34, 40, 28][i]}`} stroke="#4A1F12" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <g className={m.lens}>
        <circle cx="132" cy="54" r="17" fill="#BFE6F2" fillOpacity="0.35" stroke={GOLD} strokeWidth="5" />
        <path d="M144 67l15 16" stroke={GOLD} strokeWidth="7" strokeLinecap="round" />
      </g>
      <g className={s.bob} style={at(0.5, 3)}>
        <path d="M204 30l18 7v14c0 14-9 21-18 25-9-4-18-11-18-25V37z" fill={RUBY} stroke={SOFT} strokeWidth="2" />
        <path className={m.tick} style={at(4.2)} pathLength="100" d="M196 52l6 6 11-12" stroke={IVORY} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </g>
      <Sparkles points={[[26, 40], [204, 104], [30, 112]]} />
    </>
  )
}

function LoanScene() {
  return (
    <>
      {range(5).map((i) => (
        <rect key={i} className={m.bar} style={at(i * 0.25)} x={134 + i * 17} y={108 - i * 14} width="11" height={18 + i * 14} rx="2" fill={i === 4 ? RUBY : GOLD} />
      ))}
      <path className={m.draw} style={at(0.8, 6)} pathLength="100" d="M134 92l24-16 18 4 36-44" stroke={IVORY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M124 126h98" stroke={IVORY} strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      {/* Coins dropping into the house */}
      {range(4).map((i) => (
        <g key={i} className={m.coin} style={at(i * 0.8)}>
          <circle cx={54 + (i % 2) * 22} cy="58" r="9" fill={GOLD} stroke={SOFT} strokeWidth="2" />
          <path d={`M${50 + (i % 2) * 22} 54h8M${50 + (i % 2) * 22} 57.5h8M${52 + (i % 2) * 22} 54q6 4-1 6l5 4`} stroke={IVORY} strokeWidth="1.3" fill="none" />
        </g>
      ))}
      <path d="M22 88l43-30 43 30v40H22z" fill="#7d1a1a" stroke={GOLD} strokeWidth="2" />
      <path d="M46 78h38" stroke="#1E0C07" strokeWidth="5" strokeLinecap="round" />
      <rect className={s.twinkle} style={at(0, 3)} x="34" y="98" width="16" height="16" fill="#FFE9A8" />
      <rect className={s.twinkle} style={at(1.2, 3)} x="80" y="98" width="16" height="16" fill="#FFE9A8" />
      <rect x="57" y="102" width="16" height="26" fill={GOLD} />
      <Sparkles points={[[122, 40], [222, 30], [18, 50]]} />
    </>
  )
}

function RegisterScene() {
  return (
    <>
      <Paper x={44} y={18} w={96} h={114} />
      <rect x="44" y="18" width="96" height="20" rx="5" fill={RUBY} />
      <path d="M62 28h60" stroke={SOFT} strokeWidth="3.5" strokeLinecap="round" />
      {range(3).map((i) => <path key={i} d={`M56 ${52 + i * 12}h${[70, 58, 66][i]}`} stroke="#4A1F12" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />)}
      <path className={m.draw} style={at(0, 6)} pathLength="100" d="M56 112c6-16 10-14 9-4s7 4 10-4 6 8 11 2 8-4 14-2" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <g className={m.mark}>
        <circle cx="116" cy="102" r="14" fill="none" stroke={RUBY} strokeWidth="2.5" />
        <path d="M109 102l5 5 9-10" stroke={RUBY} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g className={m.stamp}>
        <rect x="102" y="84" width="28" height="9" rx="2" fill="#4A1F12" stroke={GOLD} strokeWidth="1.5" />
        <path d="M111 84l1-12a8 8 0 1 1 8 0l1 12z" fill={GOLD} />
      </g>
      <circle className={s.ping} style={at(0, 3)} cx="188" cy="74" r="22" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <g className={s.keySwing}>
        <circle cx="188" cy="50" r="12" fill="none" stroke={GOLD} strokeWidth="6" />
        <path d="M188 63v42M188 92h11M188 103h14" stroke={GOLD} strokeWidth="6" strokeLinecap="round" />
      </g>
      <Sparkles points={[[158, 34], [216, 60], [160, 116], [218, 112], [24, 70]]} />
    </>
  )
}

function BlueprintScene() {
  return (
    <>
      <rect x="28" y="16" width="148" height="116" rx="6" fill="#163a5c" stroke={SOFT} strokeWidth="1.5" />
      {range(6).map((i) => <path key={i} d={`M${49 + i * 21} 16v116`} stroke={IVORY} strokeOpacity="0.1" />)}
      {range(5).map((i) => <path key={i} d={`M28 ${35 + i * 19}h148`} stroke={IVORY} strokeOpacity="0.1" />)}
      {['M46 34h112v80H46z', 'M100 34v46M46 80h74', 'M120 80v34M138 80h20', 'M62 114v-14h16v14', 'M112 34v-6h30v6'].map((d, i) => (
        <path key={d} className={m.draw} style={at(i * 0.6, 8)} pathLength="100" d={d} stroke={i ? '#BFE6F2' : IVORY} strokeWidth={i ? 2 : 3} fill="none" />
      ))}
      <g className={m.pen}>
        <path d="M46 34l5-14 9 6zM51 20l18-26 9 6-18 26z" fill={GOLD} stroke="#1E0C07" strokeWidth="1" />
      </g>
      <g className={s.bob} style={at(0, 3)}>
        <rect x="186" y="50" width="38" height="52" rx="5" fill={IVORY} />
        <rect x="191" y="55" width="28" height="11" rx="2" fill="#4A1F12" />
        {range(9).map((i) => <rect key={i} className={s.window} style={at(-i * 0.9, 5)} x={191 + (i % 3) * 10} y={71 + Math.floor(i / 3) * 10} width="8" height="7" rx="1.5" fill={i === 8 ? RUBY : GOLD} />)}
      </g>
      <Sparkles points={[[206, 30], [212, 118]]} />
    </>
  )
}

function BuildScene() {
  return (
    <>
      <path d="M10 130h220" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
      {range(4).map((r) =>
        range(5).map((c) => (
          <rect key={`${r}-${c}`} className={m.brick} style={at((r * 5 + c) * 0.18)} x={54 + c * 24 + (r % 2 ? 7 : 0)} y={114 - r * 14} width="22" height="12" rx="1.5" fill={(r + c) % 3 ? '#b5472f' : '#cf6a45'} stroke="#3a0d0d" strokeWidth="0.8" />
        ))
      )}
      <g className={m.hammer}>
        <path d="M196 98L168 62" stroke="#a9743a" strokeWidth="6" strokeLinecap="round" />
        <path d="M154 66l20-16 7 9-20 16z" fill={IVORY} stroke="#4A1F12" strokeWidth="1.5" />
      </g>
      {range(5).map((i) => <circle key={i} className={s.spark} style={at(i * 0.26, 1.3, { '--x': `${(i - 2) * 7}px` })} cx="162" cy="72" r="1.8" fill={SOFT} />)}
      <g className={s.bob} style={at(0, 3)}>
        <path d="M18 60a20 20 0 0 1 40 0z" fill={GOLD} />
        <path d="M12 61h52" stroke={SOFT} strokeWidth="5" strokeLinecap="round" />
        <path d="M38 40v20" stroke={SOFT} strokeWidth="5" />
      </g>
      <Sparkles points={[[96, 30], [208, 36]]} />
    </>
  )
}

function HandoverScene() {
  return (
    <>
      <path d="M36 74l58-44 58 44v56H36z" fill="#7d1a1a" stroke={GOLD} strokeWidth="2.5" />
      <path d="M26 80l68-52 68 52" stroke={SOFT} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="80" y="86" width="30" height="44" fill="#FFE9A8" />
      <g className={m.door}>
        <rect x="80" y="86" width="30" height="44" fill={GOLD} stroke="#4A1F12" strokeWidth="1.5" />
        <circle cx="104" cy="109" r="2" fill="#4A1F12" />
      </g>
      {[50, 122].map((x, i) => <rect key={x} className={s.twinkle} style={at(i, 3)} x={x} y="88" width="18" height="18" fill="#FFE9A8" />)}
      <circle className={s.ping} style={at(0, 2.8)} cx="192" cy="76" r="22" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <g className={m.turnKey}>
        <circle cx="174" cy="76" r="11" fill="none" stroke={GOLD} strokeWidth="6" />
        <path d="M186 76h34M208 76v10M218 76v12" stroke={GOLD} strokeWidth="6" strokeLinecap="round" />
      </g>
      {range(12).map((i) => (
        <rect key={i} className={m.confetti} style={at((i * 0.37) % 4, 4, { '--x': `${((i * 37) % 70) - 35}px`, '--y': `${46 + ((i * 13) % 40)}px` })} x={30 + ((i * 53) % 180)} y={12 + ((i * 7) % 18)} width="5" height="8" rx="1" fill={[SOFT, RUBY, IVORY, '#7ED957'][i % 4]} />
      ))}
    </>
  )
}

const SCENES: Record<ProcessStep['scene'], ReactNode> = {
  talk: <ChatScene />,
  visit: <VisitScene />,
  documents: <DocumentsScene />,
  loan: <LoanScene />,
  register: <RegisterScene />,
  design: <BlueprintScene />,
  build: <BuildScene />,
  handover: <HandoverScene />,
}

export default function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <section className="lazy-section relative overflow-hidden bg-ink py-16 md:py-24" aria-labelledby="process-heading">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-ruby/50 blur-3xl" />
        <div className="absolute -bottom-52 -left-40 w-[520px] h-[520px] rounded-full bg-gold/20 blur-3xl" />
      </div>
      <PlayInView className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0" aria-hidden="true">
          {range(14).map((i) => (
            <span
              key={i}
              className={m.ember}
              style={at(-i * 1.1, 8 + (i % 5), { left: `${(i * 37 + 5) % 97}%`, bottom: `${(i * 23) % 60}%`, width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px` })}
            />
          ))}
        </div>
      </PlayInView>

      <div className="relative max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center">
          <p className="text-gold-soft uppercase tracking-[0.3em] text-xs md:text-sm font-semibold">{steps.length} simple steps</p>
          <h2 id="process-heading" className="mt-4 text-4xl md:text-6xl font-black text-white">
            How It <span className="text-gold">Works</span>
          </h2>
        </div>

        <PlayInView as="ol" className="mt-12 md:mt-16 grid lg:grid-cols-4 gap-10 lg:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <div className={`${s.sweep} group relative h-full overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-b from-[#3a150d] to-[#250e08] shadow-[0_25px_60px_-20px_rgba(0,0,0,0.8)] transition duration-500 hover:border-gold hover:-translate-y-1`}>
                <div className={`${s.goldLine} absolute z-10 inset-x-0 top-0 h-1 bg-gradient-to-r from-ruby via-gold-soft to-ruby`} />
                <span className={s.scene} style={{ '--from': '#5c1414', '--to': '#2a0d08', height: '12rem' } as CSSProperties} aria-hidden="true">
                  <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" focusable="false">{SCENES[step.scene]}</svg>
                </span>
                <div className="relative px-6 pb-7">
                  <span className="relative -mt-8 flex w-16 h-16" aria-hidden="true">
                    <span className={m.ringGlow} />
                    <span className="relative flex w-full h-full items-center justify-center rounded-full bg-ruby text-2xl font-black text-white">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-4 text-xl md:text-2xl font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-white/75 leading-relaxed">{step.description}</p>
                </div>
              </div>
              {i < steps.length - 1 && (
                <span className={`${m.flow} left-1/2 top-full h-10 w-[3px] lg:left-full lg:top-24 lg:h-[3px] lg:w-8`} aria-hidden="true" />
              )}
            </li>
          ))}
        </PlayInView>
      </div>
    </section>
  )
}
