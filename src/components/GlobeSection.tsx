import { MaskTitle } from './MaskTitle'
import { scrollToY } from '../lib/smoothScroll'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useMedia } from '../lib/useMedia'
import type { GlobeStep, GlobeTheme } from '../scene/Globe'

const GlobeScene = lazy(() => import('../scene/Globe'))
const EASE = [0.23, 1, 0.32, 1] as const

type Props = {
  id: string
  title: string
  lede: string
  className?: string
  steps: GlobeStep[]
  theme?: GlobeTheme
  card: (i: number) => React.ReactNode
  rail: (i: number) => { label: string; sub: string }
}

/**
 * A scroll-driven globe with one card per step.
 * Wide screens: the section pins; scrolling advances the steps and swaps the card beside the globe.
 * Phones and portrait tablets: the globe pins in a strip at the top and every card flows at full
 * length below it, so no text is ever clipped. The card in view drives the globe.
 */
export function GlobeSection({ id, title, lede, className, steps, theme, card, rail }: Props) {
  const flow = useMedia('(max-width: 1000px), (orientation: portrait) and (max-width: 1100px)')
  return flow ? (
    <FlowLayout id={id} title={title} lede={lede} className={className} steps={steps} theme={theme} card={card} rail={rail} />
  ) : (
    <PinnedLayout id={id} title={title} lede={lede} className={className} steps={steps} theme={theme} card={card} rail={rail} />
  )
}

function useNear(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return near
}

function PinnedLayout({ id, title, lede, className, steps, theme, card, rail }: Props) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const [idx, setIdx] = useState(0)
  const near = useNear(ref)
  const n = steps.length
  useMotionValueEvent(scrollYProgress, 'change', (p) => setIdx(Math.min(n - 1, Math.max(0, Math.floor(p * n)))))
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const jump = (i: number) => {
    const el = ref.current
    if (!el) return
    const len = el.offsetHeight - window.innerHeight
    scrollToY(el.offsetTop + len * ((i + 0.5) / n), { immediate: reduced })
  }
  return (
    <section id={id} ref={ref} className={'xp ' + (className ?? '')} style={{ height: `${n * 75 + 100}svh` }} aria-labelledby={`${id}-h`}>
      <div className="xp-sticky">
        <div className="xp-head">
          <MaskTitle id={`${id}-h`}>{title}</MaskTitle>
          <p className="lede">{lede}</p>
        </div>
        <div className="xp-globe" aria-hidden="true">
          <Suspense fallback={null}>
            <GlobeScene steps={steps} progress={scrollYProgress} active={near} reduced={reduced} compact={false} theme={theme} />
          </Suspense>
        </div>
        <div className="xp-card-wrap">
          <AnimatePresence mode="wait">
            <motion.article
              key={idx}
              className="xp-card"
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: EASE }}
              aria-live="polite"
            >
              {card(idx)}
            </motion.article>
          </AnimatePresence>
        </div>
        <nav className="xp-rail" aria-label={title}>
          <span className="xp-rail-track" aria-hidden="true">
            <motion.span style={{ height: fill }} />
          </span>
          {steps.map((_, i) => {
            const r = rail(i)
            return (
              <button key={i} type="button" className={'xp-rail-item' + (i === idx ? ' is-on' : '') + (i < idx ? ' is-done' : '')} onClick={() => jump(i)} aria-current={i === idx ? 'step' : undefined}>
                <span className="xp-rail-dot" aria-hidden="true" />
                <span className="xp-rail-text">
                  {r.label}
                  <small>{r.sub}</small>
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </section>
  )
}

function FlowLayout({ id, title, lede, className, steps, theme, card }: Props) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const near = useNear(ref)
  const n = steps.length
  const [idx, setIdx] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])
  // The globe reads progress through get(); point it at the middle of the card in view.
  const idxRef = useRef(0)
  idxRef.current = idx
  const progress = useMemo(() => ({ get: () => (idxRef.current + 0.5) / n }), [n])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = cards.current.indexOf(e.target as HTMLElement)
            if (i >= 0) setIdx(i)
          }
        }
      },
      // a card counts as "in view" when it crosses the band just under the pinned globe
      { rootMargin: '-45% 0px -45% 0px' },
    )
    cards.current.forEach((c) => c && io.observe(c))
    return () => io.disconnect()
  }, [n])
  return (
    <section id={id} ref={ref} className={'xp xp-flow ' + (className ?? '')} aria-labelledby={`${id}-h`}>
      <div className="xp-flow-head">
        <MaskTitle id={`${id}-h`}>{title}</MaskTitle>
        <p className="lede">{lede}</p>
      </div>
      <div className="xp-flow-globe" aria-hidden="true">
        <Suspense fallback={null}>
          <GlobeScene steps={steps} progress={progress} active={near} reduced={reduced} compact theme={theme} />
        </Suspense>
        <p className="xp-flow-step">
          <span>{idx + 1}</span> / {n}
        </p>
      </div>
      <ol className="xp-flow-cards">
        {steps.map((_, i) => (
          <motion.li
            key={i}
            ref={(el) => {
              cards.current[i] = el
            }}
            className={'xp-card' + (i === idx ? ' is-on' : '')}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {card(i)}
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
