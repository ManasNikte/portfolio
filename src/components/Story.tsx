import { MaskTitle } from './MaskTitle'
import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { projects } from '../data'
import { shotFor } from '../data/shots'
import { categoryColor } from '../data/stations'
import { LOGOS } from '../data/logos'
import { LogoTile } from './LogoTile'

const EASE = [0.23, 1, 0.32, 1] as const

/* ------------------------------------------------------------ statement */

const LINE = 'I build the systems, then read what they say.'
const SUB = 'Three years shipping production software to paying clients. Now going deeper on data and AI.'

function Word({ p, i, n, children }: { p: MotionValue<number>; i: number; n: number; children: string }) {
  const a = 0.08 + (i / n) * 0.62
  const opacity = useTransform(p, [a, a + 0.08], [0.14, 1])
  const y = useTransform(p, [a, a + 0.08], [10, 0])
  return <motion.span style={{ opacity, y }}>{children} </motion.span>
}

/** Apple-style: one sentence, pinned, each word lighting up as you scroll. */
export function Statement() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const words = LINE.split(' ')
  const subOpacity = useTransform(scrollYProgress, [0.72, 0.85], [0, 1])
  const subY = useTransform(scrollYProgress, [0.72, 0.85], [20, 0])
  return (
    <section ref={ref} className="statement" aria-label="In one sentence">
      <div className="statement-sticky">
        <p className="statement-line">
          {words.map((w, i) => (
            <Word key={i} p={scrollYProgress} i={i} n={words.length}>
              {w}
            </Word>
          ))}
        </p>
        <motion.p className="statement-sub" style={{ opacity: subOpacity, y: subY }}>
          {SUB}
        </motion.p>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- numbers */

const FACTS = [
  { n: 12, suffix: '+', label: 'production applications shipped', note: 'each one end to end, requirements through to maintenance' },
  { n: 15, suffix: '+', label: 'paying clients', note: 'three years of full stack delivery from Mumbai' },
  { n: 500, suffix: 'K+', label: 'records migrated', note: 'off legacy systems to AWS and MongoDB Atlas, zero data loss' },
  { n: 50, suffix: '+', label: 'data sources, one pipeline', note: 'reporting went from about three days to under ten minutes' },
  { n: projects.length, suffix: '', label: 'projects, documented', note: 'pipelines, LLM agents, ML models and dashboards' },
]

/** Counts from 0 every time `run` changes to a new value, so a number replays each time it arrives. */
function Counter({ to, run }: { to: number; run: number }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!run) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(to)
    setV(0)
    const c = animate(0, to, { duration: 1.4, ease: EASE, onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [run, to])
  return <>{v}</>
}

function Fact({ p, i, n, f, inView }: { p: MotionValue<number>; i: number; n: number; f: (typeof FACTS)[number]; inView: boolean }) {
  const seg = 1 / n
  const a = i * seg
  // Keyframe offsets must stay inside 0..1 and keep increasing: motion hands these to the
  // browser's scroll timeline, which rejects anything else.
  const r = [Math.max(0, a - 0.02), a + seg * 0.2, a + seg * 0.8, Math.min(1, a + seg + 0.02)]
  if (i === 0) r[0] = 0
  if (i === n - 1) r[3] = 1
  const first = i === 0
  const last = i === n - 1
  const opacity = useTransform(p, r, [first ? 1 : 0, 1, 1, last ? 1 : 0])
  const y = useTransform(p, r, [first ? '0%' : '30%', '0%', '0%', last ? '0%' : '-30%'])
  const scale = useTransform(p, r, [first ? 1 : 0.92, 1, 1, last ? 1 : 1.06])
  // This number is "on stage" while scroll sits in its slot and the section is on screen.
  // Each time it comes on stage, bump `run` so the counter replays from zero.
  const inSlot = (v: number) => (first ? v < a + seg * 0.8 : last ? v >= a + seg * 0.05 : v >= a + seg * 0.05 && v < a + seg * 0.8)
  const [slot, setSlot] = useState(() => inSlot(p.get()))
  useMotionValueEvent(p, 'change', (v) => {
    const on = inSlot(v)
    if (on !== slot) setSlot(on)
  })
  const on = slot && inView
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (on) setRun((k) => k + 1)
  }, [on])
  return (
    <motion.div className="fact" style={{ opacity, y, scale }}>
      <p className="fact-num">
        <Counter to={f.n} run={run} />
        <span>{f.suffix}</span>
      </p>
      <p className="fact-label">{f.label}</p>
      <p className="fact-note">{f.note}</p>
    </motion.div>
  )
}

/** Pinned: one big number at a time, counting up as it arrives. */
export function Numbers() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  // Most of the pinned number has to be visible before it counts, or the first one finishes off screen.
  const stage = useRef<HTMLDivElement>(null)
  const inView = useInView(stage, { amount: 0.6 })
  return (
    <section ref={ref} className="numbers" aria-label="By the numbers">
      <div ref={stage} className="numbers-sticky">
        {FACTS.map((f, i) => (
          <Fact key={f.label} p={scrollYProgress} i={i} n={FACTS.length} f={f} inView={inView} />
        ))}
        <div className="numbers-progress" aria-hidden="true">
          <motion.span style={{ width: bar }} />
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- reel */

const FEATURED = [
  'Heat Ledger',
  'Job Autopilot',
  'Learning Auto Pilot',
  'corn-nir-drift',
  'Portfolio Genie, a RAG Chatbot',
  'NYC Taxi Lakehouse',
  'Olist E-Commerce Analytics',
  'Client Services Ops Console',
  'Human Resources Dashboard',
]

/** Pinned section whose vertical scroll drives a horizontal reel of projects. */
export function Reel({ onOpen }: { onOpen: (t: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  const distRef = useRef(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, (v) => -distRef.current * Math.min(1, Math.max(0, (v - 0.05) / 0.9)))
  useEffect(() => {
    const measure = () => {
      const t = track.current
      const d = t ? Math.max(0, t.scrollWidth - window.innerWidth + 64) : 0
      distRef.current = d
      setDist(d)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  // Depth inside each card: as the reel slides, its screenshot drifts the other way, as if it sat
  // a little behind the card's glass. Written straight to a CSS variable, no React renders.
  useMotionValueEvent(x, 'change', () => {
    const t = track.current
    if (!t) return
    const mid = window.innerWidth / 2
    for (const el of t.children as HTMLCollectionOf<HTMLElement>) {
      const r = el.getBoundingClientRect()
      const off = (r.left + r.width / 2 - mid) / window.innerWidth
      el.style.setProperty('--px', (Math.max(-1, Math.min(1, off)) * -28).toFixed(1))
    }
  })
  const list = FEATURED.map((t) => projects.find((p) => p.title === t)!).filter(Boolean)
  return (
    <section ref={ref} className="reel" aria-labelledby="reel-h" style={{ height: `calc(100svh + ${dist}px)` }}>
      <div className="reel-sticky">
        <div className="reel-head">
          <MaskTitle id="reel-h">Selected work</MaskTitle>
          <p className="lede">Keep scrolling. Each one shows what it actually produced.</p>
        </div>
        <motion.div ref={track} className="reel-track" style={{ x }}>
          {list.map((p, i) => {
            const s = shotFor(p.title)
            return (
              <motion.button
                key={p.title}
                type="button"
                className="reel-card"
                style={{ ['--c' as string]: categoryColor[p.category] }}
                onClick={() => onOpen(p.title)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: Math.min(i, 3) * 0.08, ease: EASE }}
                aria-haspopup="dialog"
              >
                {s ? (
                  <span className="reel-img">
                    <img src={s.src} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" />
                  </span>
                ) : (
                  <span className="reel-img reel-noimg" aria-hidden="true">
                    <span className="rn-mark">
                      {p.title
                        .replace(/[^A-Za-z0-9 -]/g, '')
                        .split(/[\s-]+/)
                        .slice(0, 2)
                        .map((w) => w[0].toUpperCase())
                        .join('')}
                    </span>
                    <span className="rn-list">
                      {p.highlights.slice(1, 4).map((h) => (
                        <span key={h}>{h}</span>
                      ))}
                    </span>
                  </span>
                )}
                <span className="reel-meta">
                  <span className="card-cat">
                    <span className="chip-dot" />
                    {p.category}
                  </span>
                  <span className="reel-title">{p.title}</span>
                  <span className="reel-hl">{p.highlights[0]}</span>
                </span>
              </motion.button>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- marquee */

function Row({ names, p, dir }: { names: string[]; p: MotionValue<number>; dir: 1 | -1 }) {
  const x = useTransform(p, [0, 1], dir === 1 ? ['0%', '-30%'] : ['-30%', '0%'])
  return (
    <motion.ul className="mq-row" style={{ x }}>
      {[...names, ...names].map((n, i) => (
        <li key={i}>
          <LogoTile name={n} size={56} label />
        </li>
      ))}
    </motion.ul>
  )
}

/** Two rows of logos that slide in opposite directions as the page scrolls past. */
export function Marquee() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const names = Object.keys(LOGOS)
  const half = Math.ceil(names.length / 2)
  return (
    <div ref={ref} className="marquee" aria-label="Tools I use">
      <Row names={names.slice(0, half)} p={scrollYProgress} dir={1} />
      <Row names={names.slice(half)} p={scrollYProgress} dir={-1} />
    </div>
  )
}

/* ---------------------------------------------------------------- finale */

/** The closing line grows to fill the screen as it scrolls in. */
export function Finale() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.7, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1])
  const inView = useInView(ref, { amount: 0.6 })
  return (
    <motion.div ref={ref} className={'finale' + (inView ? ' is-in' : '')} style={{ scale, opacity }} aria-hidden="true">
      Let&rsquo;s build the next one.
    </motion.div>
  )
}
