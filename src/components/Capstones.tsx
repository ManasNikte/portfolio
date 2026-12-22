import { MaskTitle } from './MaskTitle'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'motion/react'
import { projects } from '../data'
import { shots, type Shot } from '../data/shots'

const EASE = [0.23, 1, 0.32, 1] as const

export function Gallery({ items, label, url }: { items: Shot[]; label: string; url?: string }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!inView || paused || reduce || items.length < 2) return
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 4200)
    return () => clearInterval(t)
  }, [inView, paused, reduce, items.length])
  const cur = items[i]
  return (
    <div className="gallery" ref={ref} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className="browser">
        <div className="browser-bar" aria-hidden="true">
          <span className="b-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="b-url">{url ?? label}</span>
        </div>
        <div className="browser-view">
          <AnimatePresence initial={false}>
            <motion.img
              key={cur.src}
              src={cur.src}
              alt={cur.alt}
              width={cur.w}
              height={cur.h}
              loading="lazy"
              decoding="async"
              className={cur.tall ? 'is-tall' : undefined}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            />
          </AnimatePresence>
        </div>
      </div>
      {items.length > 1 && (
        <div className="thumbs" role="group" aria-label={`${label} screenshots`}>
          {items.map((s, k) => (
            <button key={s.src} type="button" className="thumb" aria-pressed={i === k} onClick={() => setI(k)} aria-label={s.alt}>
              <img src={s.src} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" />
              {i === k && !paused && !reduce && inView && <span className="thumb-timer" key={`t${i}`} />}
            </button>
          ))}
        </div>
      )}
      <p className="caption">{cur.alt}</p>
    </div>
  )
}

function Capstone({
  title,
  degree,
  school,
  year,
  extra,
  media,
  phone,
  flip,
  visual,
  team,
}: {
  title: string
  degree: string
  school: string
  year: string
  extra?: React.ReactNode
  media: Shot[]
  phone?: Shot
  flip?: boolean
  visual?: React.ReactNode
  team?: string
}) {
  const p = projects.find((x) => x.title.startsWith(title))!
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const phoneY = useTransform(scrollYProgress, [0, 1], [80, -60])
  // Apple-style: the screenshots tilt up and grow into place as the section scrolls in.
  const mediaScale = useTransform(scrollYProgress, [0.05, 0.42], [0.8, 1])
  const mediaTilt = useTransform(scrollYProgress, [0.05, 0.42], [18, 0])
  const mediaOpacity = useTransform(scrollYProgress, [0.05, 0.25], [0, 1])
  return (
    <article ref={ref} className={'capstone' + (flip ? ' is-flip' : '')} aria-labelledby={`cap-${title}`}>
      <motion.div className="cap-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: EASE }}>
        <p className="cap-badge">
          <span>{degree} capstone</span>
          {school} · {year}
        </p>
        {team && <p className="cap-team">{team}</p>}
        <h3 id={`cap-${title}`} className="cap-title">{p.title}</h3>
        <p className="cap-desc">{p.description}</p>
        <ul className="cap-results">
          {p.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <p className="cap-tech">{p.tech.join(' · ')}</p>
        <div className="cap-links">
          {p.link && (
            <a className="btn btn-light" href={p.link} target="_blank" rel="noreferrer">
              {p.linkLabel ?? 'Open'}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {extra}
          {!p.link && p.status && <span className="muted small">{p.status}</span>}
        </div>
      </motion.div>
      <motion.div className="cap-media" style={{ scale: mediaScale, rotateX: mediaTilt, opacity: mediaOpacity, transformPerspective: 1400 }}>
        {visual}
        {media.length > 0 && <Gallery items={media} label={p.title} url={p.link ? p.link.replace(/^https?:\/\//, '').replace(/\/$/, '') : `${p.title.toLowerCase().replace(/[^a-z]+/g, '-')}.local`} />}
        {phone && (
          <motion.figure className="phone" style={{ y: phoneY }}>
            <div className="phone-screen">
              <img src={phone.src} alt={phone.alt} width={phone.w} height={phone.h} loading="lazy" decoding="async" />
            </div>
          </motion.figure>
        )}
      </motion.div>
    </article>
  )
}

export function Capstones() {
  const hl = shots['Heat Ledger'] ?? []
  const ova = shots['OvaCare – HealthGuard'] ?? []
  return (
    <section id="capstones" className="section capstones" aria-labelledby="cap-h">
      <motion.div className="section-head" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: EASE }}>
        <MaskTitle id="cap-h">Two degrees, two capstones</MaskTitle>
        <p className="lede">One for each degree: an ML system for women&rsquo;s health that became a published paper, and a monitoring system built for an industry partner&rsquo;s cold-storage plants.</p>
      </motion.div>
      <Capstone
        title="Heat Ledger"
        degree="MS"
        school="Northeastern University"
        year="2026"
        team="Team capstone of six, built with Contextual for an industry client"
        media={hl.filter((s) => !s.tall)}
        phone={hl.find((s) => s.tall)}
        extra={
          <a className="btn btn-ghost" href="#case">
            Read the decision log
          </a>
        }
      />
      <Capstone
        title="OvaCare"
        degree="BE"
        school="University of Mumbai"
        year="2025"
        media={ova}
        flip
        extra={<span className="paper-pill">Published · ICTMT-25, April 2025</span>}
        visual={ova.length === 0 ? <PaperCard /> : undefined}
      />
    </section>
  )
}

/** OvaCare's live app could not be captured, so its capstone shows the published result instead. */
function PaperCard() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  return (
    <div className="paper" ref={ref}>
      <div className="paper-head">
        <span className="paper-venue">ICTMT-25 · International Conference · April 2025</span>
        <h4>OvaCare in Machine Learning</h4>
        <p>PCOS risk assessment with an ensemble over seven algorithms, served through role-based dashboards for patients, doctors and administrators.</p>
      </div>
      <div className="paper-stat">
        <span className="paper-num">
          <motion.span initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : undefined} transition={{ duration: 0.4 }}>
            93.39
          </motion.span>
          <small>%</small>
        </span>
        <span className="paper-label">accuracy from the ensemble model</span>
        <span className="paper-bar">
          <motion.span initial={{ scaleX: 0 }} animate={inView ? { scaleX: 0.9339 } : undefined} transition={{ duration: 1.4, ease: EASE }} />
        </span>
      </div>
      <div className="paper-algos" aria-label="Seven algorithms trained and compared">
        {Array.from({ length: 7 }, (_, i) => (
          <motion.span
            key={i}
            className={i === 6 ? 'is-best' : undefined}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 0.3 + i * 0.07, duration: 0.4, ease: EASE }}
          />
        ))}
        <p>Seven algorithms trained and compared, then combined.</p>
      </div>
    </div>
  )
}
