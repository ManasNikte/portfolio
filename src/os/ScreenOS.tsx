import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Case, Experience, Mail, Projects, Readme, Skills, Study, Terminal, type AppId, type Open } from './apps'
import { IconBriefcase, IconCap, IconFlame, IconFolder, IconLayers, IconMail, IconTerminal, IconUser } from './icons'
import './os.css'

type Meta = { title: string; icon: (p: { size?: number }) => React.ReactElement; w: number; h: number; x: number; y: number; tint: string }

const APPS: Record<AppId, Meta> = {
  readme: { title: 'README.md', icon: IconUser, w: 600, h: 520, x: 56, y: 64, tint: '#F5A524' },
  projects: { title: 'Projects', icon: IconFolder, w: 940, h: 590, x: 170, y: 66, tint: '#60A5FA' },
  skills: { title: 'skills.txt', icon: IconLayers, w: 820, h: 570, x: 230, y: 80, tint: '#2DD4BF' },
  experience: { title: 'experience.log', icon: IconBriefcase, w: 760, h: 580, x: 260, y: 70, tint: '#E9D8A6' },
  terminal: { title: 'Terminal — zsh', icon: IconTerminal, w: 600, h: 380, x: 620, y: 300, tint: '#A3E635' },
  mail: { title: 'New message', icon: IconMail, w: 600, h: 560, x: 340, y: 74, tint: '#FF6B4A' },
  case: { title: 'heat-ledger.case', icon: IconFlame, w: 880, h: 600, x: 200, y: 64, tint: '#FF6B4A' },
  study: { title: 'education', icon: IconCap, w: 720, h: 590, x: 300, y: 66, tint: '#C4B5FD' },
}

const DOCK: AppId[] = ['readme', 'projects', 'skills', 'experience', 'terminal', 'mail']
const DESKTOP_ICONS: AppId[] = ['case', 'study']

type Win = { id: AppId; z: number; x: number; y: number; payload?: { project?: string; tool?: string } }

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  return <span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
}

export default function ScreenOS({ power, interactive, mobile = false }: { power: boolean; interactive: boolean; mobile?: boolean }) {
  const [phase, setPhase] = useState<'off' | 'boot' | 'desktop'>(power ? 'desktop' : 'off')
  const [wins, setWins] = useState<Win[]>([])
  const zTop = useRef(1)
  const root = useRef<HTMLDivElement>(null)
  const [autoplay, setAutoplay] = useState(false)

  const open: Open = useCallback((id, payload) => {
    setWins((ws) => {
      const z = ++zTop.current
      const existing = ws.find((w) => w.id === id)
      if (existing) return ws.map((w) => (w.id === id ? { ...w, z, payload: payload ?? w.payload } : w))
      const m = APPS[id]
      return [...ws, { id, z, x: m.x, y: m.y, payload }]
    })
  }, [])
  const close = (id: AppId) => setWins((ws) => ws.filter((w) => w.id !== id))
  const focus = (id: AppId) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z: ++zTop.current } : w)))

  // power on → boot → desktop
  useEffect(() => {
    if (!power) {
      setPhase('off')
      return
    }
    if (phase !== 'off') return
    setPhase('boot')
    const t = setTimeout(() => setPhase('desktop'), 1500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [power])

  useEffect(() => {
    if (interactive && phase === 'desktop' && !autoplay) {
      setAutoplay(true)
      // On phones, focusing the terminal would pop the keyboard, so start on the desktop.
      if (!mobile) open('terminal')
    }
  }, [interactive, phase, autoplay, open, mobile])

  const top = wins.reduce<Win | undefined>((a, w) => (!a || w.z > a.z ? w : a), undefined)

  const startDrag = (e: React.PointerEvent, id: AppId) => {
    if (mobile || (e.target as HTMLElement).closest('button')) return
    const el = root.current
    if (!el) return
    focus(id)
    const scale = el.getBoundingClientRect().width / el.offsetWidth || 1
    const w = wins.find((x) => x.id === id)
    if (!w) return
    const sx = e.clientX
    const sy = e.clientY
    const ox = w.x
    const oy = w.y
    const target = e.currentTarget as HTMLElement
    target.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      const m = APPS[id]
      const nx = Math.min(Math.max(ox + (ev.clientX - sx) / scale, -m.w + 120), el.offsetWidth - 120)
      const ny = Math.min(Math.max(oy + (ev.clientY - sy) / scale, 30), el.offsetHeight - 110)
      setWins((ws) => ws.map((x) => (x.id === id ? { ...x, x: nx, y: ny } : x)))
    }
    const up = () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', up)
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
  }

  const renderApp = (w: Win) => {
    switch (w.id) {
      case 'readme':
        return <Readme open={open} />
      case 'projects':
        return <Projects initial={w.payload?.project} tool={w.payload?.tool} />
      case 'skills':
        return <Skills open={open} />
      case 'experience':
        return <Experience />
      case 'terminal':
        return <Terminal open={open} active={!mobile && top?.id === 'terminal' && interactive} autoplay={autoplay && !mobile} />
      case 'mail':
        return <Mail />
      case 'case':
        return <Case />
      case 'study':
        return <Study />
    }
  }

  return (
    <div ref={root} className={'os' + (mobile ? ' os-mobile' : '') + ' os-' + phase} inert={!interactive || undefined}>
      <AnimatePresence>
        {phase === 'boot' && (
          <motion.div key="boot" className="boot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <span className="boot-mark" aria-hidden="true" />
            <span className="boot-bar">
              <span />
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'desktop' && (
        <motion.div className="desk" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}>
          <div className="menubar">
            <span className="mb-left">
              <span className="mb-mark" aria-hidden="true" />
              <strong>{top ? APPS[top.id].title : 'Manas Nikte'}</strong>
              {!mobile && <span className="dim">Boston, MA</span>}
            </span>
            <span className="mb-right">
              <span className="mb-avail">
                <span className="live-dot" aria-hidden="true" /> {mobile ? 'Feb 2027' : 'Available February 2027'}
              </span>
              <Clock />
            </span>
          </div>

          {!mobile && (
            <div className="desk-icons">
              {DESKTOP_ICONS.map((id) => {
                const m = APPS[id]
                const I = m.icon
                return (
                  <button key={id} type="button" className="desk-icon" onClick={() => open(id)} style={{ ['--t' as string]: m.tint }}>
                    <span className="di-glyph">
                      <I size={28} />
                    </span>
                    <span className="di-label">{m.title}</span>
                  </button>
                )
              })}
            </div>
          )}

          {wins.length === 0 && (
            <p className="desk-hint">
              {mobile ? (
                <>
                  Tap an app below to look around.
                  <span className="desk-hint-sub">Projects, skills, experience and contact.</span>
                </>
              ) : (
                <>
                  Pick something from the dock, or open the terminal and type <code>help</code>.
                </>
              )}
            </p>
          )}

          <AnimatePresence>
            {wins
              .filter((w) => !mobile || w.id === top?.id)
              .map((w) => {
                const m = APPS[w.id]
                const I = m.icon
                const isTop = top?.id === w.id
                return (
                  <motion.section
                    key={w.id}
                    className={'win' + (isTop ? ' is-top' : '')}
                    style={mobile ? { zIndex: w.z } : { zIndex: w.z, left: w.x, top: w.y, width: m.w, height: m.h }}
                    initial={{ opacity: 0, scale: 0.94, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 10 }}
                    transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
                    onPointerDown={() => !isTop && focus(w.id)}
                    aria-label={m.title}
                  >
                    <header className="win-bar" onPointerDown={(e) => startDrag(e, w.id)}>
                      <span className="lights">
                        <button type="button" className="light light-close" onClick={() => close(w.id)} aria-label={`Close ${m.title}`} />
                        <span className="light light-min" aria-hidden="true" />
                        <span className="light light-max" aria-hidden="true" />
                      </span>
                      <span className="win-title">
                        <span style={{ color: m.tint }}>
                          <I size={15} />
                        </span>
                        {m.title}
                      </span>
                    </header>
                    <div className="win-body">{renderApp(w)}</div>
                  </motion.section>
                )
              })}
          </AnimatePresence>

          <nav className="dock" aria-label="Apps">
            {DOCK.map((id) => {
              const m = APPS[id]
              const I = m.icon
              const running = wins.some((w) => w.id === id)
              return (
                <button key={id} type="button" className="dock-item" onClick={() => open(id)} style={{ ['--t' as string]: m.tint }} aria-label={m.title}>
                  <span className="dock-glyph">
                    <I size={mobile ? 22 : 26} />
                  </span>
                  <span className="dock-tip" aria-hidden="true">
                    {m.title}
                  </span>
                  {running && <span className="dock-run" aria-hidden="true" />}
                </button>
              )
            })}
          </nav>
        </motion.div>
      )}
    </div>
  )
}
