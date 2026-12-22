import { useEffect, useMemo, useRef, useState } from 'react'

// Real counts from Heat Ledger: 685 controller alarms in six months, 172 real alerts.
const TOTAL = 685
const KEPT = 172
const CELL = 10
const GAP = 4

function useNarrow() {
  const q = '(max-width: 560px)'
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

function keptSet(): Set<number> {
  // Deterministic spread, so the pattern is stable between visits.
  let s = 7
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  const idx = Array.from({ length: TOTAL }, (_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return new Set(idx.slice(0, KEPT))
}

function Grid({ mode, kept, cols }: { mode: 'raw' | 'result'; kept: Set<number>; cols: number }) {
  const rows = Math.ceil(TOTAL / cols)
  const W = cols * CELL + (cols - 1) * GAP
  const H = rows * CELL + (rows - 1) * GAP
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="seam-grid" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {Array.from({ length: TOTAL }, (_, i) => {
        const x = (i % cols) * (CELL + GAP)
        const y = Math.floor(i / cols) * (CELL + GAP)
        const cls = mode === 'raw' ? 'c-raw' : kept.has(i) ? 'c-kept' : 'c-quiet'
        return <rect key={i} x={x} y={y} width={CELL} height={CELL} rx={2} className={cls} />
      })}
    </svg>
  )
}

function Layer(props: { className: string; mode: 'raw' | 'result'; kept: Set<number>; cols: number; labels?: boolean }) {
  // Three identical layers keep the grid and labels aligned. The two clipped layers carry the
  // squares; the top layer carries the labels, so the seam never cuts through words.
  return (
    <div className={'seam-layer ' + props.className} aria-hidden={props.labels ? undefined : true}>
      <p className="seam-label seam-label-raw">
        <span className="num">685</span> alarms raised by the controllers
      </p>
      <p className="seam-label seam-label-end">
        <span className="num">172</span> real alerts sent to a person
      </p>
      <Grid mode={props.mode} kept={props.kept} cols={props.cols} />
    </div>
  )
}

export function Seam() {
  const kept = useMemo(keptSet, [])
  const cols = useNarrow() ? 25 : 35
  const [pos, setPos] = useState(100)
  const touched = useRef(false)
  const fig = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = fig.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!seen) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = 46
    if (reduce) {
      setPos(target)
      return
    }
    let raf = 0
    const start = performance.now() + 350
    const dur = 1100
    // Approximates cubic-bezier(0.23, 1, 0.32, 1): a strong ease-out.
    const ease = (t: number) => 1 - Math.pow(1 - t, 4)
    const tick = (now: number) => {
      if (touched.current) return
      const t = Math.min(1, Math.max(0, (now - start) / dur))
      setPos(100 - (100 - target) * ease(t))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen])

  return (
    <figure ref={fig} className="seam" style={{ ['--seam' as string]: `${pos}%` }}>
      <div className="seam-stage">
        <Layer className="seam-raw" mode="raw" kept={kept} cols={cols} />
        <Layer className="seam-result" mode="result" kept={kept} cols={cols} />
        <Layer className="seam-labels-layer" mode="raw" kept={kept} cols={cols} labels />
        <div className="seam-line" aria-hidden="true">
          <span className="seam-grip" />
        </div>
        <input
          className="seam-input"
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={pos}
          aria-label="Compare the alarms the controllers raised with the alerts Heat Ledger sent"
          aria-valuetext={`${Math.round(pos)}% of the way across`}
          onPointerDown={() => (touched.current = true)}
          onKeyDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true
            setPos(Number(e.target.value))
          }}
        />
      </div>
      <figcaption>
        Heat Ledger, my capstone. Each square is one alarm from six months at three cold-storage plants. Drag the line to
        compare what the controllers raised with what reached a person.
      </figcaption>
    </figure>
  )
}
