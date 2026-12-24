import { scrollToEl, scrollToY } from '../lib/smoothScroll'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import ScreenOS from '../os/ScreenOS'
import { PHASE, journeyState, settleTarget, type JourneyState } from '../scene/phase'
import { journey } from '../data/journey'
import { useMedia } from '../lib/useMedia'
import { IconBriefcase, IconCap } from '../os/icons'
import { LogoTile } from './LogoTile'
import { LEARNED } from '../data/logos'

const LaptopScene = lazy(() => import('../scene/Laptop'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/* ------------------------------------------------------------ skills in */

const ORBIT = [
  'Python', 'React', 'Node.js', 'MongoDB', 'Snowflake', 'Databricks', 'Kafka', 'Docker', 'PyTorch', 'scikit-learn',
  'LangChain', 'Claude API', 'PostgreSQL', 'Airflow', 'AWS', 'Tableau', 'dbt', 'FastAPI',
]

/** Logos hang in an ellipse around the closed laptop, then get pulled in as the lid opens. */
function OrbitLogo({ p, i, n, compact }: { p: MotionValue<number>; i: number; n: number; compact: boolean }) {
  // spread around the laptop, leaving the band above it for the name
  const a = Math.PI * (0.92 + (1.16 * i) / (n - 1)) + (i % 2 ? 0.06 : -0.06)
  const rx = compact ? 44 : 38
  const ry = compact ? 20 : 25
  const sx = Math.cos(a) * rx
  const sy = Math.sin(a) * -ry + (i % 3) * 2.5
  const [s0, s1] = PHASE.skills
  const start = s0 + 0.01 + (i % 9) * ((s1 - s0 - 0.05) / 9)
  const end = start + 0.045
  const x = useTransform(p, [start, end], [`${sx}vw`, '0vw'])
  const y = useTransform(p, [start, end], [`${sy}vh`, '-2vh'])
  const scale = useTransform(p, [start, end], [1, 0.15])
  const opacity = useTransform(p, [0, end - 0.012, end], [1, 1, 0])
  return (
    <motion.span className="orbit-logo" style={{ x, y, scale, opacity, ['--d' as string]: `${(i % 6) * 0.4}s`, ['--z' as string]: 0.6 + ((i * 7) % 5) * 0.25 }}>
      <LogoTile name={ORBIT[i]} size={compact ? 34 : Math.round(Math.min(76, Math.max(44, (typeof window === 'undefined' ? 1440 : window.innerWidth) / 30)))} />
    </motion.span>
  )
}

/** One logo arriving in the tray: it bursts out of the laptop and lands in its slot. */
function TrayLogo({ name, delay, origin }: { name: string; delay: number; origin: { x: number; y: number } }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const dx = origin.x * window.innerWidth - (r.left + r.width / 2)
    const dy = origin.y * window.innerHeight - (r.top + r.height / 2)
    const c = animate(el, { x: [dx, dx * 0.4, 0], y: [dy, dy * 0.4 - 60, 0], scale: [0.3, 1.5, 1], opacity: [0, 1, 1] }, { duration: 1.05, delay, times: [0, 0.55, 1], ease: 'easeOut' })
    return () => c.stop()
  }, [origin.x, origin.y, delay])
  return (
    <li>
      <LogoTile ref={ref} name={name} size={30} />
    </li>
  )
}

function Toolkit({ js, show, compact }: { js: JourneyState; show: boolean; compact: boolean }) {
  const upTo = journey.slice(0, js.stop + 1)
  const all = [...new Set(upTo.flatMap((s) => LEARNED[s.id] ?? []))]
  const fresh = new Set(LEARNED[journey[js.stop]?.id] ?? [])
  const origin = compact ? { x: 0.5, y: 0.3 } : { x: 0.7, y: 0.46 }
  const here = journey[js.stop]
  const gained = (LEARNED[here?.id] ?? []).length
  let k = 0
  return (
    <AnimatePresence>
      {show && (
        <motion.aside className="toolkit" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} aria-label="Toolkit">
          <p className="tk-h">
            Toolkit <span className="tk-n">{all.length}</span>
            <AnimatePresence mode="wait">
              <motion.span key={here?.id} className="tk-gain" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {gained > 0 ? `+${gained} picked up in ${here.place.split(' ·')[0]}` : 'no new tools, new perspective'}
              </motion.span>
            </AnimatePresence>
          </p>
          <ul className="tk-grid">
            {all.map((name) => (
              <TrayLogo key={name} name={name} delay={fresh.has(name) ? 0.15 + k++ * 0.05 : 0} origin={origin} />
            ))}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

/* -------------------------------------------------------------- journey */

function JourneyCard({ js, onOpenProject }: { js: JourneyState; onOpenProject: (t: string) => void }) {
  const s = journey[js.stop]
  return (
    <AnimatePresence mode="wait">
      {js.active && (
        <motion.aside
          key={s.id}
          className="journey-card"
          initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          aria-live="polite"
        >
          <p className="jc-when">{s.when}</p>
          <h2 className="jc-place">
            {s.place}
            <span>{s.country}</span>
          </h2>
          <p className="jc-head">{s.headline}</p>
          <ul className="jc-list">
            {s.entries.map((e, i) => (
              <motion.li key={e.title} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                <span className={'jc-ic jc-' + e.kind} aria-label={e.kind === 'study' ? 'Study' : 'Work'}>
                  {e.kind === 'study' ? <IconCap size={15} /> : <IconBriefcase size={15} />}
                </span>
                <span>
                  <strong>{e.title}</strong>
                  <span className="jc-org">
                    {e.org}
                    {e.when && ` · ${e.when}`}
                  </span>
                </span>
              </motion.li>
            ))}
          </ul>
          {s.built && s.built.length > 0 && (
            <div className="jc-built">
              <p className="jc-built-h">Built here · {s.built.length}</p>
              <ul>
                {s.built.map((b, i) => (
                  <motion.li key={b.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.03 }}>
                    <button type="button" onClick={() => onOpenProject(b.title)}>
                      {b.title.replace(', a RAG Chatbot', '')}
                      <span>{b.when}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

const STRIP = [
  { label: 'Mumbai', when: '2021' },
  { label: 'Boston', when: 'Sep 2025' },
  { label: 'Netherlands', when: 'Feb 2026' },
  { label: 'Brussels', when: 'Mar 2026' },
  { label: 'Boston', when: 'Now' },
]

function Strip({ p, js }: { p: MotionValue<number>; js: JourneyState }) {
  const fill = useTransform(p, [PHASE.journey[0], PHASE.journey[1]], ['0%', '100%'])
  return (
    <AnimatePresence>
      {js.active && (
        <motion.div className="strip" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.4 }} aria-hidden="true">
          <div className="strip-track">
            <motion.span className="strip-fill" style={{ width: fill }} />
          </div>
          <ol className="strip-stops">
            {STRIP.map((s, i) => (
              <li key={i} className={i <= js.stop ? 'is-done' : ''}>
                <span className="strip-dot" />
                <span className="strip-label">{s.label}</span>
                <span className="strip-when">{s.when}</span>
              </li>
            ))}
          </ol>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ----------------------------------------------------------------- intro */

export function Intro({ onOpenProject }: { onOpenProject: (t: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const compact = useMedia('(max-width: 760px), (orientation: portrait) and (max-width: 1100px)')
  const [gl] = useState(hasWebGL)
  const [power, setPower] = useState(false)
  const [hold, setHold] = useState(false)
  const [js, setJs] = useState<JourneyState>(() => journeyState(0))
  const [tray, setTray] = useState(false)

  const sync = (p: number) => {
    setPower(p >= PHASE.power)
    setHold(p >= PHASE.hold - 0.005)
    setTray(p >= PHASE.pull[1] - 0.01 && p < PHASE.zoom[0])
    const next = journeyState(p)
    setJs((cur) => (cur.active === next.active && cur.stop === next.stop ? cur : next))
  }
  useMotionValueEvent(scrollYProgress, 'change', sync)
  useEffect(() => sync(scrollYProgress.get()), [scrollYProgress]) // eslint-disable-line react-hooks/exhaustive-deps

  // Settle: when scrolling comes to rest in the middle of a move (a flight, the lid, the dive into the
  // screen), glide on to the end of that move in the direction the reader was going.
  useEffect(() => {
    if (reduced) return
    let timer = 0
    let last = scrollYProgress.get()
    let dir = 0
    let touching = false
    let settling = false
    const settle = () => {
      const el = ref.current
      if (!el || touching || settling) return
      const p = scrollYProgress.get()
      if (p <= 0 || p >= 1) return
      const to = settleTarget(p, dir)
      if (to === null) return
      const len = el.offsetHeight - window.innerHeight
      const top = el.offsetTop + to * len
      const dist = Math.abs(top - window.scrollY)
      if (dist < 4) return
      settling = true
      scrollToY(top, {
        duration: Math.min(1.6, Math.max(0.6, dist / 1400)),
        onComplete: () => {
          settling = false
        },
      })
      // a safety release in case the glide is interrupted by the reader
      window.setTimeout(() => (settling = false), 1800)
    }
    const onScroll = () => {
      const p = scrollYProgress.get()
      if (Math.abs(p - last) > 0.0002) dir = Math.sign(p - last)
      last = p
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    const down = () => {
      touching = true
      settling = false
    }
    const up = () => {
      touching = false
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 220)
    }
    const userInput = () => {
      settling = false
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchend', up, { passive: true })
    window.addEventListener('touchcancel', up, { passive: true })
    window.addEventListener('wheel', userInput, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
      window.removeEventListener('wheel', userInput)
    }
  }, [reduced, scrollYProgress])

  const nameOpacity = useTransform(scrollYProgress, [0, 0.07, 0.13], [1, 1, 0])
  const nameY = useTransform(scrollYProgress, [0, 0.13], ['0%', '-14%'])
  const nameScale = useTransform(scrollYProgress, [0, 0.13], [1, 0.92])
  const hintOpacity = useTransform(scrollYProgress, [0, 0.02], [1, 0])
  const enterOpacity = useTransform(scrollYProgress, [PHASE.ret[1], PHASE.ret[1] + 0.02, PHASE.zoom[0] + 0.02], [0, 1, 0])

  const skip = () => {
    const next = ref.current?.nextElementSibling as HTMLElement | null
    scrollToEl(next, { immediate: reduced })
  }

  if (!gl) {
    return (
      <section className="intro intro-flat" aria-labelledby="name">
        <h1 id="name" className="intro-name-flat">Manas Nikte</h1>
        <div className="flat-screen">
          <ScreenOS power interactive mobile={compact} />
        </div>
      </section>
    )
  }

  return (
    <section ref={ref} className="intro" aria-labelledby="name">
      <div className="intro-sticky">
        <motion.div className="intro-name" style={{ opacity: nameOpacity, y: nameY, scale: nameScale }}>
          <p className="intro-kicker">Software, data and AI engineer</p>
          <h1 id="name">Manas Nikte</h1>
        </motion.div>

        <div className="skill-field" aria-hidden="true">
          {ORBIT.map((_, i) => (
            <OrbitLogo key={i} p={scrollYProgress} i={i} n={ORBIT.length} compact={compact} />
          ))}
        </div>

        <div className="intro-canvas">
          <Suspense fallback={null}>
            <LaptopScene
              progress={scrollYProgress}
              compact={compact}
              reducedMotion={reduced}
              screenInteractive={hold && !compact}
              screen={<ScreenOS power={power} interactive={hold && !compact} />}
            />
          </Suspense>
        </div>

        <JourneyCard js={js} onOpenProject={onOpenProject} />
        <Toolkit js={js} show={tray} compact={compact} />
        <Strip p={scrollYProgress} js={js} />

        <motion.p className="enter-hint" style={{ opacity: enterOpacity }} aria-hidden="true">
          Now, step inside.
        </motion.p>

        <motion.p className="intro-hint" style={{ opacity: hintOpacity }}>
          <span className="mouse" aria-hidden="true">
            <span />
          </span>
          Scroll to open
        </motion.p>

        <AnimatePresence>
          {hold && compact && (
            <motion.div className="phone-os" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}>
              <ScreenOS power interactive mobile />
            </motion.div>
          )}
        </AnimatePresence>

        <button type="button" className={'skip-intro' + (hold && compact ? ' is-hidden' : '')} onClick={skip}>
          {hold ? 'Continue down the page' : 'Skip the intro'}
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </section>
  )
}
