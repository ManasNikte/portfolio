import { scrollToEl } from './lib/smoothScroll'
import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { links } from './data'
import { Intro } from './components/Intro'
import { Boundary } from './components/Boundary'
import ScreenOS from './os/ScreenOS'
import { Capstones } from './components/Capstones'
import { Finale, Marquee, Numbers, Reel, Statement } from './components/Story'
import { ExperienceGlobe } from './components/ExperienceGlobe'
import { StudyGlobe } from './components/StudyGlobe'
import { CaseStudy, Contact, Experience, ProjectDialog, Stack, Study, Work } from './components/Sections'

const nav = [
  ['Capstones', '#capstones'],
  ['Work', '#work'],
  ['Case study', '#case'],
  ['Experience', '#experience'],
  ['Stack', '#stack'],
  ['Contact', '#contact'],
] as const

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [away, setAway] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  useEffect(() => {
    const on = () => {
      const intro = document.querySelector<HTMLElement>('.intro')
      const end = intro ? intro.offsetTop + intro.offsetHeight - window.innerHeight : 0
      const y = window.scrollY
      // Step aside while the camera is inside the laptop screen.
      setAway(!!intro && y > intro.offsetTop + (end - intro.offsetTop) * 0.4 && y < end + 40)
      setScrolled(y > end + 40)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={'site-header' + (scrolled ? ' is-solid' : '') + (away ? ' is-away' : '')}>
      <a className="brand" href="#top" rel="home">
        <span className="brand-mark" aria-hidden="true" />
        Manas Nikte
      </a>
      <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="site-nav" className={'site-nav' + (open ? ' is-open' : '')} aria-label="Sections">
        {nav.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a className="nav-cta" href={links.email}>
          Email
        </a>
      </nav>
      <motion.span className="progress" style={{ scaleX: progress }} aria-hidden="true" />
    </header>
  )
}

export default function App() {
  const [tech, setTech] = useState<string | null>(null)
  const [project, setProject] = useState<string | null>(null)
  const pickTech = (t: string) => {
    setTech(t)
    scrollToEl(document.getElementById('work'), { immediate: matchMedia('(prefers-reduced-motion: reduce)').matches })
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <span id="top" />
        <Boundary
          fallback={
            <section className="intro intro-flat" aria-labelledby="name">
              <h1 id="name" className="intro-name-flat">Manas Nikte</h1>
              <div className="flat-screen">
                <ScreenOS power interactive />
              </div>
            </section>
          }
        >
          <Intro onOpenProject={setProject} />
        </Boundary>
        <Boundary fallback={null}><Statement /></Boundary>
        <Boundary fallback={null}><Numbers /></Boundary>
        <Boundary fallback={null}><Capstones /></Boundary>
        <Boundary fallback={null}><Reel onOpen={setProject} /></Boundary>
        <Work tech={tech} setTech={setTech} onOpen={setProject} />
        <CaseStudy />
        <Boundary fallback={<Experience />}>
          <ExperienceGlobe />
        </Boundary>
        <Boundary fallback={null}><Marquee /></Boundary>
        <Stack onPick={pickTech} />
        <Boundary fallback={<Study />}>
          <StudyGlobe />
        </Boundary>
        <Boundary fallback={null}><Finale /></Boundary>
        <Contact />
      </main>
      <footer className="site-footer">
        <p>Manas Nikte · Software, data and AI · Boston, MA</p>
        <p className="footer-links">
          <a href={links.email}>Email</a>
          <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </p>
        <p>Updated December 2026</p>
      </footer>
      <ProjectDialog title={project} onClose={() => setProject(null)} />
    </>
  )
}
