import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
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
  usesTech,
  type Project,
} from '../data'
import { categoryColor } from '../data/stations'
import { IconArrowLeft, IconExternal } from './icons'
import { shotFor } from '../data/shots'

export type AppId = 'readme' | 'projects' | 'skills' | 'experience' | 'terminal' | 'mail' | 'case' | 'study'
export type Open = (app: AppId, payload?: { project?: string; tool?: string }) => void

const EASE = [0.23, 1, 0.32, 1] as const

function Ext({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

/* ----------------------------------------------------------------- README */

const ledger: [string, string, string][] = [
  ['~3 days', '<10 min', 'reporting turnaround, AWS pipeline'],
  ['50+ sources', '1 pipeline', 'consolidated at NM Infocom'],
  ['500K+ records', '0 lost', 'legacy migration to AWS + Atlas'],
  ['685 alarms', '172 alerts', 'Heat Ledger, real ones only'],
]

export function Readme({ open }: { open: Open }) {
  return (
    <div className="app readme">
      <div className="readme-head">
        <div className="avatar" aria-hidden="true">MN</div>
        <div>
          <h2>Manas Nikte</h2>
          <p className="dim">Software, data and AI engineer · Boston, MA</p>
        </div>
      </div>
      <p className="readme-lede">
        I build the systems, then read what they say. Three years in Mumbai as a full stack developer, shipping 12+
        production applications for 15+ paying clients end to end. Now an MS in Business Analytics at Northeastern,
        going deeper on data and AI systems, and teaching some of it.
      </p>
      <p className="avail-line">
        <span className="live-dot" aria-hidden="true" /> Open to full-time roles from February 2027 · no sponsorship needed until 2030
      </p>
      <div className="mini-ledger">
        {ledger.map(([a, b, c]) => (
          <div key={c} className="ml-row">
            <span className="ml-in">{a}</span>
            <span className="ml-arrow" aria-hidden="true">→</span>
            <span className="ml-out">{b}</span>
            <span className="ml-what">{c}</span>
          </div>
        ))}
      </div>
      <div className="row-btns">
        <button type="button" className="os-btn os-btn-primary" onClick={() => open('projects')}>
          Browse {projects.length} projects
        </button>
        <button type="button" className="os-btn" onClick={() => open('terminal')}>
          Open terminal
        </button>
        <button type="button" className="os-btn" onClick={() => open('mail')}>
          Get in touch
        </button>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- Projects */

function initials(t: string) {
  return t
    .replace(/[^A-Za-z0-9 -]/g, '')
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

export function Projects({ initial, tool: initialTool }: { initial?: string; tool?: string }) {
  const [cat, setCat] = useState('All')
  const [tool, setTool] = useState<string | undefined>(initialTool)
  const [detail, setDetail] = useState<string | undefined>(initial)
  useEffect(() => setDetail(initial), [initial])
  useEffect(() => setTool(initialTool), [initialTool])
  const list = useMemo(
    () => projects.filter((p) => (cat === 'All' || p.category === cat) && (!tool || usesTech(p, tool))),
    [cat, tool],
  )
  const p = projects.find((x) => x.title === detail)
  return (
    <div className="app projects">
      <aside className="sidebar">
        <p className="side-h">Practice</p>
        {['All', ...categories].map((c) => (
          <button
            key={c}
            type="button"
            className="side-item"
            aria-pressed={cat === c && !detail}
            onClick={() => {
              setCat(c)
              setDetail(undefined)
            }}
          >
            {c !== 'All' && <span className="dot" style={{ background: categoryColor[c] }} />}
            {c}
            <span className="side-n">{c === 'All' ? projects.length : projects.filter((x) => x.category === c).length}</span>
          </button>
        ))}
        {tool && (
          <>
            <p className="side-h">Tool</p>
            <button type="button" className="side-item" aria-pressed onClick={() => setTool(undefined)}>
              {tool}
              <span className="side-n">×</span>
            </button>
          </>
        )}
      </aside>
      <div className="pane">
        <AnimatePresence mode="wait" initial={false}>
          {p ? (
            <motion.div key={p.title} className="detail" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.25, ease: EASE }}>
              <ProjectDetail p={p} back={() => setDetail(undefined)} />
            </motion.div>
          ) : (
            <motion.div key={cat + tool} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <p className="pane-path">
                ~/projects{cat !== 'All' ? `/${cat.toLowerCase().replace(/[^a-z]+/g, '-')}` : ''}
                {tool ? ` · using ${tool}` : ''} <span className="dim">· {list.length} items</span>
              </p>
              <ul className="tiles">
                {list.map((x, i) => (
                  <motion.li key={x.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.025, duration: 0.3, ease: EASE }}>
                    <button type="button" className="tile" style={{ ['--c' as string]: categoryColor[x.category] }} onClick={() => setDetail(x.title)}>
                      <span className="tile-icon" aria-hidden="true">{initials(x.title)}</span>
                      <span className="tile-title">{x.title}</span>
                      <span className="tile-hl">{x.highlights[0]}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function ProjectDetail({ p, back }: { p: Project; back: () => void }) {
  return (
    <div className="pd" style={{ ['--c' as string]: categoryColor[p.category] }}>
      <button type="button" className="back" onClick={back}>
        <IconArrowLeft size={16} /> All projects
      </button>
      <div className="pd-head">
        <span className="tile-icon tile-icon-lg" aria-hidden="true">{initials(p.title)}</span>
        <div>
          <p className="dim small">{p.category}</p>
          <h3>{p.title}</h3>
        </div>
      </div>
      {shotFor(p.title) && (
        <div className="pd-shot">
          <img src={shotFor(p.title)!.src} alt={shotFor(p.title)!.alt} loading="lazy" decoding="async" />
        </div>
      )}
      <p className="pd-desc">{p.description}</p>
      <ul className="pd-hl">
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <p className="dim small">{p.tech.join(' · ')}</p>
      <div className="row-btns">
        {p.link && (
          <Ext href={p.link} className="os-btn os-btn-primary">
            {p.linkLabel ?? 'Open project'} <IconExternal size={15} />
          </Ext>
        )}
        {p.repo && (
          <Ext href={p.repo} className="os-btn">
            Repository <IconExternal size={15} />
          </Ext>
        )}
        {!p.link && !p.repo && <span className="dim small">{p.status ?? 'Client work, no public link.'}</span>}
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Skills */

export function Skills({ open }: { open: Open }) {
  const usage = (n: string) => projects.filter((p) => usesTech(p, n)).length
  return (
    <div className="app skills">
      <p className="pane-path">~/skills.txt <span className="dim">· tools with a number open the projects that use them</span></p>
      <div className="skill-groups">
        {stack.map((g) => (
          <section key={g.label} className="sg">
            <h3>{g.label}</h3>
            <p className="dim small">{g.note}</p>
            <div className="tags">
              {g.items.map((i) => {
                const n = usage(i.name)
                return n ? (
                  <button key={i.name} type="button" className="tag tag-live" onClick={() => open('projects', { tool: i.name })}>
                    {i.name} <span className="tag-n">{n}</span>
                  </button>
                ) : (
                  <span key={i.name} className="tag">
                    {i.name}
                  </span>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- Experience */

export function Experience() {
  const work = experience.filter((e) => e.type === 'work')
  const [openIdx, setOpenIdx] = useState(0)
  return (
    <div className="app exp">
      <p className="pane-path">~/experience.log</p>
      <ol className="exp-list">
        {work.map((e, i) => {
          const on = openIdx === i
          return (
            <li key={e.title + e.company} className={'exp-item' + (on ? ' is-open' : '')}>
              <button type="button" className="exp-row" aria-expanded={on} onClick={() => setOpenIdx(on ? -1 : i)}>
                <span className="exp-when">{e.period}</span>
                <span className="exp-title">{e.title}</span>
                <span className="exp-co dim">{e.company}</span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    className="exp-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                    <ul>
                      {e.description.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <p className="dim small">{e.skills.join(' · ')}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ Study */

export function Study() {
  const edu = experience.filter((e) => e.type === 'education')
  return (
    <div className="app study">
      <p className="pane-path">~/education</p>
      {edu.map((e) => (
        <section key={e.title} className="study-item">
          <p className="dim small">{e.period}</p>
          <h3>{e.title}</h3>
          <p className="dim">{e.company}</p>
          <ul>
            {e.description.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      ))}
      <h3 className="study-sub">Recognition</h3>
      <ul className="rec-list">
        {recognition.map((r) => (
          <li key={r.label}>
            <strong>{r.label}</strong> <span className="dim">{r.detail}</span>
          </li>
        ))}
      </ul>
      <h3 className="study-sub">Certifications · {certifications.length}</h3>
      <ul className="cert-list">
        {certifications.map((c) => (
          <li key={c.title}>
            <span>{c.title}</span>
            <span className="dim small">
              {c.issuer} · {c.date}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------- Case */

export function Case() {
  const [i, setI] = useState(0)
  const d = caseStudy.decisions[i]
  return (
    <div className="app case">
      <p className="pane-path">~/heat-ledger.case <span className="dim">· {caseStudy.linkLabel}</span></p>
      <p className="case-brief">{caseStudy.brief}</p>
      <div className="case-out">
        {caseStudy.outcome.map((o) => (
          <span key={o}>{o}</span>
        ))}
      </div>
      <div className="case-dec">
        <div className="case-qs" role="tablist" aria-label="Decisions">
          {caseStudy.decisions.map((x, k) => (
            <button key={x.question} type="button" role="tab" aria-selected={i === k} className="case-q" onClick={() => setI(k)}>
              {x.question}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} className="case-a" role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <p className="dim small">The obvious call</p>
            <p>{d.obvious}</p>
            <p className="accent small">What I did instead</p>
            <p className="strong">{d.chose}</p>
            <p className="dim small">Why it mattered</p>
            <p>{d.why}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------- Mail */

export function Mail() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="app mail">
      <div className="mail-fields">
        <p>
          <span className="dim">To</span> {links.emailText}
        </p>
        <p>
          <span className="dim">Subject</span> Full-time role, starting February 2027
        </p>
      </div>
      <div className="mail-body">
        <p>Hi Manas,</p>
        <p className="dim">
          Send the job description and you&rsquo;ll get back a resume written against it, usually the same day. Open to
          software engineering, data engineering, AI/ML, and business or data analyst roles. Happy to relocate anywhere in
          the U.S.; remote, hybrid or onsite.
        </p>
        <p className="dim small">
          F-1 student, eligible for 12 months of OPT plus 24 months of STEM OPT on graduation, so no visa sponsorship is
          needed until 2030.
        </p>
      </div>
      <div className="row-btns">
        <a className="os-btn os-btn-primary" href={links.email}>
          Open in your mail app
        </a>
        <button
          type="button"
          className="os-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(links.emailText)
              setCopied(true)
              setTimeout(() => setCopied(false), 1600)
            } catch {
              window.location.href = links.email
            }
          }}
        >
          <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
        </button>
        <Ext href={links.linkedin} className="os-btn">
          LinkedIn
        </Ext>
        <Ext href={links.github} className="os-btn">
          GitHub
        </Ext>
      </div>
      <div className="offscreen">
        {offScreen.map((o) => (
          <p key={o.label}>
            <strong>{o.label}</strong> <span className="dim">{o.detail}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- Terminal */

type Line = { kind: 'in' | 'out' | 'accent' | 'dim'; text: string }
const PROMPT = 'manas@portfolio ~ %'

function run(cmd: string, open: Open): Line[] | 'clear' {
  const c = cmd.trim()
  const [head, ...rest] = c.split(/\s+/)
  const arg = rest.join(' ')
  const out = (text: string, kind: Line['kind'] = 'out'): Line => ({ kind, text })
  switch (head.toLowerCase()) {
    case '':
      return []
    case 'help':
      return [
        out('Commands', 'accent'),
        out('  whoami            who this is'),
        out('  ls                what is on this machine'),
        out(`  projects          list all ${projects.length} projects`),
        out('  open <n|name>     open a project, e.g. open 1 or open heat'),
        out('  skills            the stack, grouped'),
        out('  experience        roles, newest first'),
        out('  contact           how to reach me'),
        out('  clear             clear the screen'),
      ]
    case 'whoami':
      return [
        out('Manas Nikte, software, data and AI engineer.', 'accent'),
        out('3 years shipping production software to paying clients in Mumbai.'),
        out('MS Business Analytics @ Northeastern, Boston. Graduate TA.'),
        out('Open to full-time roles from February 2027.'),
        out("Type 'help' to look around.", 'dim'),
      ]
    case 'ls':
      if (arg.startsWith('proj')) return run('projects', open)
      return [out('projects/   skills.txt   experience.log   heat-ledger.case   education/   contact.txt')]
    case 'projects':
      return [
        ...projects.map((p, i) => out(`${String(i + 1).padStart(2, ' ')}  ${p.title.padEnd(34, ' ')} ${p.category}`)),
        out("Try 'open 1'.", 'dim'),
      ]
    case 'open':
    case 'cat': {
      if (!arg) return [out('usage: open <number or name>', 'dim')]
      const a = arg.toLowerCase()
      if (a.includes('heat-ledger.case') || a === 'case') {
        open('case')
        return [out('Opening heat-ledger.case …', 'dim')]
      }
      if (a.startsWith('skill')) return (open('skills'), [out('Opening skills.txt …', 'dim')])
      if (a.startsWith('exp')) return (open('experience'), [out('Opening experience.log …', 'dim')])
      if (a.startsWith('edu')) return (open('study'), [out('Opening education/ …', 'dim')])
      if (a.startsWith('contact')) return (open('mail'), [out('Opening contact.txt …', 'dim')])
      const n = Number(a)
      const p = Number.isInteger(n) && n >= 1 && n <= projects.length ? projects[n - 1] : projects.find((x) => x.title.toLowerCase().includes(a))
      if (!p) return [out(`open: no project matches "${arg}"`, 'dim')]
      open('projects', { project: p.title })
      return [out(`Opening ${p.title} …`, 'dim')]
    }
    case 'skills':
      return stack.map((g) => out(`${g.label.padEnd(26, ' ')} ${g.items.map((i) => i.name).join(', ')}`))
    case 'experience':
      return experience
        .filter((e) => e.type === 'work')
        .map((e) => out(`${e.period.padEnd(22, ' ')} ${e.title}, ${e.company}`))
    case 'contact':
      return [out(`email     ${links.emailText}`), out(`linkedin  ${links.linkedin}`), out(`github    ${links.github}`), out("Or type 'sudo hire-me'.", 'dim')]
    case 'sudo':
      if (arg === 'hire-me') {
        open('mail')
        return [out('Permission granted. Opening mail …', 'accent')]
      }
      return [out('sudo: nice try', 'dim')]
    case 'clear':
      return 'clear'
    default:
      return [out(`command not found: ${head}. Type 'help'.`, 'dim')]
  }
}

export function Terminal({ open, active, autoplay }: { open: Open; active: boolean; autoplay: boolean }) {
  const [lines, setLines] = useState<Line[]>([{ kind: 'dim', text: 'Last login: today on ttys001' }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const hist = useRef<string[]>([])
  const hi = useRef(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const played = useRef(false)

  const exec = (cmd: string) => {
    const res = run(cmd, open)
    if (cmd.trim()) hist.current.unshift(cmd)
    hi.current = -1
    if (res === 'clear') return setLines([])
    setLines((l) => [...l, { kind: 'in', text: cmd }, ...res])
  }

  useEffect(() => {
    if (!autoplay || played.current) return
    played.current = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cmd = 'whoami'
    if (reduce) return exec(cmd)
    setTyping(true)
    let i = 0
    const t = setInterval(() => {
      i++
      setInput(cmd.slice(0, i))
      if (i >= cmd.length) {
        clearInterval(t)
        setTimeout(() => {
          setInput('')
          setTyping(false)
          exec(cmd)
        }, 260)
      }
    }, 95)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [lines])

  useEffect(() => {
    if (active && !typing) inputRef.current?.focus({ preventScroll: true })
  }, [active, typing])

  return (
    <div className="app term" ref={scroller} onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      {lines.map((l, i) =>
        l.kind === 'in' ? (
          <p key={i} className="t-line">
            <span className="t-prompt">{PROMPT}</span> {l.text}
          </p>
        ) : (
          <p key={i} className={'t-line t-' + l.kind}>
            {l.text}
          </p>
        ),
      )}
      <form
        className="t-line t-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (typing) return
          exec(input)
          setInput('')
        }}
      >
        <label htmlFor="t-input" className="t-prompt">
          {PROMPT}
        </label>
        <input
          id="t-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              hi.current = Math.min(hi.current + 1, hist.current.length - 1)
              if (hist.current[hi.current]) setInput(hist.current[hi.current])
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              hi.current = Math.max(hi.current - 1, -1)
              setInput(hi.current < 0 ? '' : hist.current[hi.current])
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Terminal command"
        />
      </form>
    </div>
  )
}
