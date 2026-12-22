import { MaskTitle } from './MaskTitle'
import { pauseSmoothScroll } from '../lib/smoothScroll'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react'
import {
  caseStudy,
  categories,
  certifications,
  experience,
  links,
  offScreen,
  projects,
  recognition,
  stack,
  type Project,
  usesTech,
} from '../data'
import { categoryColor } from '../data/stations'
import { Seam } from './Seam'
import { galleryFor, shotFor } from '../data/shots'
import { Gallery } from './Capstones'

const EASE = [0.23, 1, 0.32, 1] as const

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

function Ext({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

function SectionHead({ id, title, lede }: { id: string; title: string; lede?: string }) {
  return (
    <div className="section-head">
      <MaskTitle id={id}>{title}</MaskTitle>
      {lede && (
        <Reveal delay={0.18}>
          <p className="lede">{lede}</p>
        </Reveal>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ Ledger */

const ledger: [string, string, string][] = [
  ['~3 days', '<10 min', 'Reporting turnaround after the AWS pipeline at NM Infocom'],
  ['50+ sources', '1 pipeline', 'Heterogeneous data consolidated into query-ready Athena tables'],
  ['500K+ records', '0 lost', 'Migrated off legacy on-prem systems to AWS and MongoDB Atlas'],
  ['685 alarms', '172 alerts', 'Heat Ledger: only what nobody could account for reached a person'],
  ['~160K postings', '~4 min', 'Job Autopilot sweeps ~4K public boards per run'],
  ['970 numbers', '0 wrong', 'Every number in a Heat Ledger review re-checked at source'],
]

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-h">
      <div className="about-grid">
        <Reveal>
          <h2 id="about-h" className="h2">Engineer first, analyst&nbsp;second.</h2>
        </Reveal>
        <Reveal delay={0.08} className="about-copy">
          <p className="big">So I can tell you what the number is, and whether the system that produced it can be trusted.</p>
          <p>
            Three years in Mumbai as a full stack developer, shipping 12+ production applications for 15+ paying clients
            and handling each one end to end, from requirements through to maintenance. A year in the US since, going
            deeper on data and AI systems through my MS in Business Analytics at Northeastern, and teaching some of it.
          </p>
        </Reveal>
      </div>

      <div className="ledger">
        {ledger.map(([a, b, c], i) => (
          <motion.div
            className="ledger-card"
            key={c}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: EASE }}
          >
            <div className="ledger-io">
              <span className="ledger-in">{a}</span>
              <span className="ledger-arrow" aria-hidden="true">
                <span />
              </span>
              <span className="ledger-out">{b}</span>
            </div>
            <p>{c}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- Case study */

export function CaseStudy() {
  const [tab, setTab] = useState(0)
  const d = caseStudy.decisions[tab]
  const n = caseStudy.decisions.length
  const go = (i: number) => {
    setTab(i)
    document.getElementById(`dt-${i}`)?.focus()
  }
  return (
    <section id="case" className="section" aria-labelledby="case-h">
      <SectionHead
        id="case-h"
        title="Heat Ledger, taken apart"
        lede="My MS capstone, built by a team of six with Contextual for an industry client. A list of projects tells you what I shipped, not how I decided, so here is the decision log."
      />
      <div className="case-grid">
        <Reveal className="case-wall">
          <Seam />
        </Reveal>
        <Reveal delay={0.1} className="case-brief">
          <p>{caseStudy.brief}</p>
          <ul className="outcomes">
            {caseStudy.outcome.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          <p className="muted small">{caseStudy.linkLabel}</p>
        </Reveal>
      </div>

      <Reveal className="decisions">
        <div className="decision-tabs" role="tablist" aria-label="Decisions" aria-orientation="vertical">
          {caseStudy.decisions.map((x, i) => (
            <button
              key={x.question}
              role="tab"
              id={`dt-${i}`}
              aria-selected={tab === i}
              aria-controls="decision-panel"
              tabIndex={tab === i ? 0 : -1}
              className="decision-tab"
              onClick={() => setTab(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                  e.preventDefault()
                  go((i + 1) % n)
                }
                if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                  e.preventDefault()
                  go((i - 1 + n) % n)
                }
              }}
            >
              {tab === i && <motion.span layoutId="tab-bg" className="decision-tab-bg" transition={{ duration: 0.35, ease: EASE }} />}
              <span className="decision-tab-text">{x.question}</span>
            </button>
          ))}
        </div>
        <div id="decision-panel" role="tabpanel" aria-labelledby={`dt-${tab}`} className="decision-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <div className="versus">
                <div className="versus-a">
                  <h3>The obvious call</h3>
                  <p>{d.obvious}</p>
                </div>
                <div className="versus-b">
                  <h3>What I did instead</h3>
                  <p>{d.chose}</p>
                </div>
              </div>
              <h3 className="why-h">Why it mattered</h3>
              <p className="why">{d.why}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>

      <Reveal className="mistake">
        <h3>{caseStudy.mistake.label}</h3>
        <p>{caseStudy.mistake.body}</p>
      </Reveal>
    </section>
  )
}

/* ---------------------------------------------------------------- Projects */

function TiltCard({ p, onOpen, featured }: { p: Project; onOpen: () => void; featured?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${(0.5 - y) * 5}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 7}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = () => {
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
  }
  const color = categoryColor[p.category] ?? '#BFD2E2'
  return (
    <button
      ref={ref}
      type="button"
      className={'card' + (featured ? ' card-featured' : '')}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={onOpen}
      style={{ ['--c' as string]: color }}
      aria-haspopup="dialog"
    >
      <span className="card-shine" aria-hidden="true" />
      {shotFor(p.title) && (
        <span className="card-thumb" aria-hidden="true">
          <img src={shotFor(p.title)!.src} alt="" width={shotFor(p.title)!.w} height={shotFor(p.title)!.h} loading="lazy" decoding="async" />
        </span>
      )}
      <span className="card-cat">
        <span className="chip-dot" />
        {p.category}
      </span>
      <span className="card-title">{p.title}</span>
      <span className="card-desc">{p.description}</span>
      <span className="card-hl">{p.highlights[0]}</span>
      <span className="card-foot">
        <span className="card-tech">{p.tech.slice(0, 4).join(' · ')}</span>
        <span className="card-open" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14">
            <path d="M4 12L12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </span>
    </button>
  )
}

export function Work({
  tech,
  setTech,
  onOpen,
}: {
  tech: string | null
  setTech: (t: string | null) => void
  onOpen: (title: string) => void
}) {
  const [cat, setCat] = useState('All')
  const [all, setAll] = useState(false)
  const matched = useMemo(
    () =>
      projects.filter(
        (p) =>
          (cat === 'All' || p.category === cat) &&
          (!tech || usesTech(p, tech)),
      ),
    [cat, tech],
  )
  const filters = ['All', ...categories]
  const plain = cat === 'All' && !tech
  const LIMIT = 8
  const shown = plain && !all ? matched.slice(0, LIMIT) : matched
  return (
    <section id="work" className="section" aria-labelledby="work-h">
      <SectionHead
        id="work-h"
        title={`All ${projects.length} projects`}
        lede="Full-stack apps, pipelines, dashboards and models. Filter by practice, or pick a tool in the stack below."
      />
      <div className="work-filters">
        <div className="filters" role="group" aria-label="Filter by practice">
          {filters.map((f) => {
            const n = f === 'All' ? projects.length : projects.filter((p) => p.category === f).length
            return (
              <button key={f} type="button" className="filter" aria-pressed={cat === f} onClick={() => setCat(f)}>
                {cat === f && <motion.span layoutId="filter-bg" className="filter-bg" transition={{ duration: 0.3, ease: EASE }} />}
                <span className="filter-text">
                  {f} <span className="count">{n}</span>
                </span>
              </button>
            )
          })}
        </div>
        {tech && (
          <button type="button" className="tech-pill" onClick={() => setTech(null)}>
            Using {tech}
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="sr-only">, clear this filter</span>
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} projects shown
      </p>
      <motion.ul layout className="cards">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              layout
              key={p.title}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={plain && i < 2 ? 'card-wide' : undefined}
            >
              <TiltCard p={p} onOpen={() => onOpen(p.title)} featured={plain && i < 2} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {shown.length === 0 && <p className="muted">No projects match. Clear a filter to see more.</p>}
      {plain && (
        <button type="button" className="btn btn-ghost more-btn more-center" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? 'Show fewer' : `Show all ${projects.length} projects`}
        </button>
      )}
    </section>
  )
}

export function ProjectDialog({ title, onClose }: { title: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const p = projects.find((x) => x.title === title)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (p && !d.open) d.showModal()
    if (!p && d.open) d.close()
    pauseSmoothScroll(!!p)
  }, [p])
  const color = p ? categoryColor[p.category] : undefined
  return (
    <dialog
      ref={ref}
      className="dialog"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      style={{ ['--c' as string]: color }}
      aria-labelledby="dialog-title"
    >
      {p && (
        <div className="dialog-inner">
          <div className="dialog-head">
            <span className="card-cat">
              <span className="chip-dot" />
              {p.category}
            </span>
            <button type="button" className="panel-close" onClick={onClose} aria-label="Close">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <h2 id="dialog-title" className="dialog-title">{p.title}</h2>
          {galleryFor(p.title).length > 0 && <Gallery items={galleryFor(p.title)} label={p.title} url={p.link?.replace(/^https?:\/\//, '')} />}
          <p className="dialog-desc">{p.description}</p>
          <h3 className="panel-sub">What it produced</h3>
          <ul className="outcomes">
            {p.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <p className="dialog-tech">{p.tech.join(' · ')}</p>
          <div className="dialog-links">
            {p.link && (
              <Ext href={p.link} className="btn btn-light">
                {p.linkLabel ?? 'Open project'}
              </Ext>
            )}
            {p.repo && (
              <Ext href={p.repo} className="btn btn-ghost">
                Repository
              </Ext>
            )}
            {!p.link && !p.repo && <p className="muted small">{p.status ?? 'Client work, no public link.'}</p>}
          </div>
        </div>
      )}
    </dialog>
  )
}

/* -------------------------------------------------------------- Experience */

export function Experience() {
  const work = experience.filter((e) => e.type === 'work')
  const [showAll, setShowAll] = useState(false)
  const list = showAll ? work : work.slice(0, 6)
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const height = useTransform(fill, (v) => `${v * 100}%`)

  return (
    <section id="experience" className="section" aria-labelledby="exp-h">
      <SectionHead
        id="exp-h"
        title="Where I've done the work"
        lede="Software engineering, data engineering and analytics, including three years of full stack delivery to paying clients."
      />
      <ol className="timeline" ref={ref}>
        <span className="timeline-track" aria-hidden="true">
          <motion.span className="timeline-fill" style={{ height }} />
        </span>
        {list.map((e) => (
          <motion.li
            key={e.title + e.company}
            className="tl-item"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <span className="tl-node" aria-hidden="true" />
            <div className="tl-when">
              <span>{e.period}</span>
              {e.employment && <span className="muted">{e.employment}</span>}
            </div>
            <div className="tl-card">
              <h3>{e.title}</h3>
              <p className="muted">
                {e.company} · {e.location}
              </p>
              <ul className="bullets">
                {e.description.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="tl-skills">{e.skills.join(' · ')}</p>
            </div>
          </motion.li>
        ))}
      </ol>
      {work.length > 6 && (
        <button type="button" className="btn btn-ghost more-btn" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}>
          {showAll ? 'Show fewer roles' : `Show ${work.length - 6} earlier roles`}
        </button>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------- Stack */

export function Stack({ onPick }: { onPick: (t: string) => void }) {
  const usage = (name: string) => projects.filter((p) => usesTech(p, name)).length
  return (
    <section id="stack" className="section" aria-labelledby="stack-h">
      <SectionHead
        id="stack-h"
        title="The stack, grouped by what it's for"
        lede="No proficiency scores; the projects are a better guide. Pick any tool with a count to see the projects that use it."
      />
      <div className="stack-grid">
        {stack.map((g, gi) => (
          <Reveal key={g.label} delay={(gi % 3) * 0.06} className="stack-card">
            <h3>{g.label}</h3>
            <p className="muted small">{g.note}</p>
            <ul className="tools">
              {g.items.map((i) => {
                const n = usage(i.name)
                return (
                  <li key={i.name}>
                    {n > 0 ? (
                      <button type="button" className="tool tool-live" onClick={() => onPick(i.name)}>
                        {i.name}
                        <span className="tool-n">{n}</span>
                        <span className="sr-only"> projects, show them</span>
                      </button>
                    ) : (
                      <span className="tool">{i.name}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- Study */

export function Study() {
  const edu = experience.filter((e) => e.type === 'education')
  const [allCerts, setAllCerts] = useState(false)
  const certs = allCerts ? certifications : certifications.slice(0, 6)
  return (
    <section id="study" className="section" aria-labelledby="study-h">
      <SectionHead id="study-h" title="Study and credentials" />
      <div className="study-grid">
        <div className="edu">
          {edu.map((e, i) => (
            <Reveal key={e.title} delay={i * 0.06} className="edu-card">
              <p className="muted small">{e.period}</p>
              <h3>{e.title}</h3>
              <p className="muted">
                {e.company} · {e.location}
              </p>
              <ul className="bullets">
                {e.description.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <div className="side">
          <Reveal className="rec">
            <h3>Recognition</h3>
            <dl>
              {recognition.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="certs-card" delay={0.08}>
            <h3>Certifications</h3>
            <ul className="certs">
              {certs.map((c) => (
                <li key={c.title}>
                  <span>{c.title}</span>
                  <span className="muted small">
                    {c.issuer} · {c.date}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="link-btn" onClick={() => setAllCerts((s) => !s)} aria-expanded={allCerts}>
              {allCerts ? 'Show fewer' : `Show all ${certifications.length}`}
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Contact */

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.emailText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = links.email
    }
  }
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <div className="contact-inner">
        <Reveal>
          <h2 id="contact-h" className="contact-title">
            Looking for a full-time role starting February&nbsp;2027.
          </h2>
        </Reveal>
        <div className="contact-grid">
          <Reveal className="contact-copy">
            <p className="big">
              Software engineering, data engineering, business or data analyst, BI, or anything sitting across them.
              Happy to relocate anywhere in the U.S., and open to remote, hybrid or onsite.
            </p>
            <p>
              I don&rsquo;t keep one generic resume. Send me the job description and I&rsquo;ll send back a resume
              written against it, usually the same day.
            </p>
            <div className="contact-actions">
              <a className="btn btn-light btn-lg" href={links.email}>
                Email me
              </a>
              <button type="button" className="btn btn-ghost btn-lg" onClick={copy}>
                <span aria-live="polite">{copied ? 'Copied to clipboard' : 'Copy address'}</span>
              </button>
            </div>
            <p className="contact-links">
              <Ext href={links.linkedin}>LinkedIn</Ext>
              <Ext href={links.github}>GitHub</Ext>
            </p>
            <p className="muted small auth">
              Work authorization: F-1 student, eligible for 12 months of OPT plus 24 months of STEM OPT on graduation, so
              no visa sponsorship is needed until 2030.
            </p>
          </Reveal>
          <Reveal className="contact-side" delay={0.08}>
            <h3>Away from the screen</h3>
            <dl>
              {offScreen.map((o) => (
                <div key={o.label}>
                  <dt>{o.label}</dt>
                  <dd>{o.detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
