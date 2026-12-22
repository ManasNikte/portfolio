import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, PerformanceMonitor } from '@react-three/drei'
import { pointer, trackPointer } from '../lib/pointer'
import { maxDpr } from '../lib/dpr'
import * as THREE from 'three'
import landDots from '../data/land-dots.json'
import cityDots from '../data/city-dots.json'
import globeLines from '../data/globe-lines.json'

/** One scroll step on the globe: where it happened. Steps at the same place share a label. */
export type GlobeStep = { place: string; lat: number; lon: number }

const R = 2

function toVec(lat: number, lon: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat)
  const theta = THREE.MathUtils.degToRad(lon + 180)
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

/** Where the place changes: an arc draws from step i-1 to step i. */
function transitions(steps: GlobeStep[]) {
  const out: { i: number; from: GlobeStep; to: GlobeStep }[] = []
  for (let i = 1; i < steps.length; i++) if (steps[i].place !== steps[i - 1].place) out.push({ i, from: steps[i - 1], to: steps[i] })
  return out
}
/** 0..1 progress of the arc into step i, given the fractional step position f. */
const legT = (f: number, i: number) => THREE.MathUtils.clamp(f - (i - 0.6), 0, 1)

/* ------------------------------------------------------------------ pieces */

function Dots({ dots, size, color, fade }: { dots: number[][]; size: number; color: string; fade: (d: number) => number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const camera = useThree((st) => st.camera)
  useFrame(() => {
    if (mat.current) {
      const o = fade(camera.position.z)
      mat.current.opacity = o
      if (ref.current) ref.current.visible = o > 0.01
    }
  })
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    dots.forEach(([lon, lat, edge], i) => {
      const p = toVec(lat, lon, R * 1.002)
      o.position.copy(p)
      o.lookAt(p.clone().multiplyScalar(2))
      // dots carrying an edge distance shrink and dim toward the rim of their patch
      const k = edge === undefined ? 1 : 1 - THREE.MathUtils.smoothstep(edge, 0.55, 1)
      o.scale.setScalar(edge === undefined ? 1 : 0.4 + 0.6 * k)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, c.set(color).multiplyScalar(edge === undefined ? 1 : 0.25 + 0.75 * k))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [dots, color])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, dots.length]}>
      <circleGeometry args={[size, 6]} />
      <meshBasicMaterial ref={mat} transparent depthWrite={false} />
    </instancedMesh>
  )
}

/** Polylines of [lon, lat] drawn as crisp 1px segments just above the surface, faded by camera distance. */
function Lines({ lines, color, fade }: { lines: number[][][]; color: string; fade: (z: number) => number }) {
  const geom = useMemo(() => {
    const pos: number[] = []
    for (const l of lines) {
      for (let i = 0; i < l.length - 1; i++) {
        const a = toVec(l[i][1], l[i][0], R * 1.0025)
        const b = toVec(l[i + 1][1], l[i + 1][0], R * 1.0025)
        pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    return g
  }, [lines])
  const mat = useRef<THREE.LineBasicMaterial>(null)
  const seg = useRef<THREE.LineSegments>(null)
  const camera = useThree((st) => st.camera)
  useFrame(() => {
    const o = fade(camera.position.z)
    if (mat.current) mat.current.opacity = o
    if (seg.current) seg.current.visible = o > 0.01
  })
  return (
    <lineSegments ref={seg} geometry={geom}>
      <lineBasicMaterial ref={mat} color={color} transparent depthWrite={false} />
    </lineSegments>
  )
}

/** A soft rim of light around the globe (fresnel on the back faces of a slightly larger sphere). */
function Atmosphere({ color }: { color: string }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color(color) } },
        vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i; }`,
      }),
    [color],
  )
  return (
    <mesh material={mat} scale={1.16}>
      <sphereGeometry args={[R, 64, 64]} />
    </mesh>
  )
}

function Arc({ from, to, progress, color }: { from: GlobeStep; to: GlobeStep; progress: () => number; color: string }) {
  const geom = useMemo(() => {
    const a = toVec(from.lat, from.lon)
    const b = toVec(to.lat, to.lon)
    const lift = 1.1 + a.distanceTo(b) * 0.12
    const mid = a.clone().add(b).normalize().multiplyScalar(R * lift)
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    return new THREE.TubeGeometry(curve, 160, 0.0055, 8, false)
  }, [from, to])
  const full = geom.index ? geom.index.count : 0
  useFrame(() => {
    geom.setDrawRange(0, Math.floor((full * progress()) / 6) * 6)
  })
  return (
    <mesh geometry={geom}>
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  )
}

function Pillars({ steps, active, accent, done }: { steps: GlobeStep[]; active: { current: number }; accent: string; done: string }) {
  const items = useMemo(() => {
    const count: Record<string, number> = {}
    return steps.map((s, i) => {
      const k = (count[s.place] = (count[s.place] ?? 0) + 1) - 1
      // fan the pillars for one place out in a small ring so each step is visible
      const a = (k / 6) * Math.PI * 2
      const off = k > 0 ? 0.9 : 0
      const base = toVec(s.lat + Math.sin(a) * off, s.lon + Math.cos(a) * off, R)
      return { i, base, n: base.clone().normalize() }
    })
  }, [steps])
  const refs = useRef<THREE.Mesh[]>([])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  useFrame((_, dt) => {
    const a = active.current
    refs.current.forEach((m, idx) => {
      const it = items[idx]
      const target = it.i < a ? 0.07 : it.i === a ? 0.16 : 0.001
      const h = THREE.MathUtils.damp(m.scale.y, target, 7, Math.min(dt, 0.1))
      m.scale.y = h
      q.setFromUnitVectors(up, it.n)
      m.quaternion.copy(q)
      m.position.copy(it.base).addScaledVector(it.n, h / 2)
      ;(m.material as THREE.MeshBasicMaterial).color.set(it.i === a ? accent : done)
    })
  })
  return (
    <group>
      {items.map((_, k) => (
        <mesh
          key={k}
          ref={(m) => {
            if (m) refs.current[k] = m
          }}
          scale={[1, 0.001, 1]}
        >
          <cylinderGeometry args={[0.005, 0.005, 1, 10]} />
          <meshBasicMaterial color={done} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function PlaceLabel({ step, on }: { step: GlobeStep; on: boolean }) {
  const p = useMemo(() => toVec(step.lat, step.lon, R * 1.02), [step])
  const g = useRef<THREE.Group>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const v = useMemo(() => ({ w: new THREE.Vector3(), toCam: new THREE.Vector3() }), [])
  useFrame(({ camera }) => {
    if (!g.current || !tag.current) return
    g.current.getWorldPosition(v.w)
    v.toCam.copy(camera.position).sub(v.w)
    const facing = v.w.normalize().dot(v.toCam.normalize())
    tag.current.style.opacity = facing > 0.15 ? '1' : '0'
  })
  return (
    <group position={p} ref={g}>
      <mesh>
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial color={on ? '#FFB547' : '#BFD2E2'} toneMapped={false} />
      </mesh>
      <Html center zIndexRange={[3, 0]} style={{ pointerEvents: 'none' }}>
        <span ref={tag} className={'globe-tag' + (on ? ' is-on' : '')}>
          {step.place}
        </span>
      </Html>
    </group>
  )
}

/* ------------------------------------------------------------------- scene */

type Theme = { atmosphere: string; arc: string; accent: string; done: string }

function Rig({ steps, progress, reduced, compact, theme }: { steps: GlobeStep[]; progress: { get: () => number }; reduced: boolean; compact: boolean; theme: Theme }) {
  const globe = useRef<THREE.Group>(null)
  const active = useRef(0)
  const fRef = useRef(0)
  const smooth = useRef(0)
  const zoom = useRef(0)
  const target = useMemo(() => new THREE.Quaternion(), [])
  const facing = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera
  const size = useThree((st) => st.size)
  const legs = useMemo(() => transitions(steps), [steps])
  const places = useMemo(() => steps.filter((s, i) => steps.findIndex((x) => x.place === s.place) === i), [steps])
  const [placeOn, setPlaceOn] = useState(steps[0].place)
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const n = steps.length
  const look = useRef({ x: 0, y: 0 })
  useEffect(trackPointer, [])

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.1)
    look.current.x = THREE.MathUtils.damp(look.current.x, pointer.x, 2.5, d)
    look.current.y = THREE.MathUtils.damp(look.current.y, pointer.y, 2.5, d)
    smooth.current = reduced ? progress.get() : THREE.MathUtils.damp(smooth.current, progress.get(), 6, d)
    const f = smooth.current * n
    fRef.current = f
    const idx = Math.min(n - 1, Math.max(0, Math.floor(f)))
    active.current = idx
    if (steps[idx].place !== placeOn) setPlaceOn(steps[idx].place)

    // Face the current place; while an arc is drawing, travel along it.
    let travel = 0
    const v = toVec(steps[idx].lat, steps[idx].lon).normalize()
    for (const leg of legs) {
      const t = legT(f, leg.i)
      if (t > 0 && t < 1) {
        const a = toVec(leg.from.lat, leg.from.lon).normalize()
        const b = toVec(leg.to.lat, leg.to.lon).normalize()
        v.copy(a).lerp(b, t * t * (3 - 2 * t)).normalize()
        travel = Math.max(travel, Math.sin(Math.PI * t))
      }
    }
    target.setFromUnitVectors(v, facing)
    if (globe.current) {
      globe.current.quaternion.slerp(target, reduced ? 1 : 1 - Math.exp(-4 * d))
      globe.current.position.y = reduced ? 0 : Math.sin(clock.elapsedTime * 0.6) * 0.02
    }

    // Zoom: in from the whole globe as the section starts, out while travelling between places,
    // and a small breath between steps at the same place.
    const enter = THREE.MathUtils.smoothstep(f, 0, 0.45)
    const fr = f - Math.floor(f)
    const edge = Math.min(fr, 1 - fr)
    const b = Math.floor(f + 0.5)
    const samePlace = b > 0 && b < n && steps[b - 1].place === steps[b].place
    const breath = samePlace ? Math.max(0, 1 - edge / 0.14) * 0.3 : 0
    const want = enter * (1 - travel) * (1 - breath)
    zoom.current = reduced ? want : THREE.MathUtils.damp(zoom.current, want, 5, d)
    const z = zoom.current
    const far = compact ? 9.6 : 7.6
    const near = R + (compact ? 2.4 : 1.55)
    const dist = THREE.MathUtils.lerp(far, near, z * z * (3 - 2 * z))
    // Measured at the globe's surface, so the place keeps its spot on screen at every zoom.
    const halfH = (dist - R) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const halfW = halfH * (size.width / size.height)
    const ox = compact ? 0 : halfW * 0.46
    const oy = compact ? -halfH * 0.38 : 0
    // orbit a touch toward the cursor; scaled by distance so city-level zoom stays steady
    const sway = (dist - R) * 0.06
    camera.position.set(ox + look.current.x * sway, oy - look.current.y * sway * 0.6, dist)
    camera.lookAt(ox, oy, 0)
  })

  return (
    <group ref={globe}>
      <mesh>
        <sphereGeometry args={[R * 0.995, 64, 64]} />
        <meshBasicMaterial color="#0a0f16" />
      </mesh>
      <Dots dots={landDots as number[][]} size={0.0105} color="#6d84a0" fade={(zz) => THREE.MathUtils.smoothstep(zz, 3.9, 5.4)} />
      <Dots dots={cityDots as number[][]} size={0.0021} color="#a9bfd8" fade={(zz) => 1 - THREE.MathUtils.smoothstep(zz, 4.2, 5.6)} />
      <Lines lines={(globeLines as { borders: number[][][] }).borders} color="#3c5068" fade={(zz) => 0.35 + 0.35 * THREE.MathUtils.smoothstep(zz, 3.9, 5.4)} />
      <Lines lines={(globeLines as { coast: number[][][] }).coast} color="#8fb0d4" fade={(zz) => 0.85 * (1 - THREE.MathUtils.smoothstep(zz, 4.0, 5.4))} />
      <Atmosphere color={theme.atmosphere} />
      {legs.map((leg) => (
        <Arc key={leg.i} from={leg.from} to={leg.to} color={theme.arc} progress={() => legT(fRef.current, leg.i)} />
      ))}
      <Pillars steps={steps} active={active} accent={theme.accent} done={theme.done} />
      {ready && places.map((p) => <PlaceLabel key={p.place} step={p} on={p.place === placeOn} />)}
    </group>
  )
}

export type GlobeTheme = Theme
const DEFAULT_THEME: Theme = { atmosphere: '#5aa0ff', arc: '#F5A524', accent: '#FFB547', done: '#2DD4BF' }

export default function GlobeScene({
  steps,
  progress,
  active,
  reduced,
  compact,
  theme = DEFAULT_THEME,
}: {
  steps: GlobeStep[]
  progress: { get: () => number }
  active: boolean
  reduced: boolean
  compact: boolean
  theme?: Theme
}) {
  const [dpr, setDpr] = useState(() => maxDpr(compact ? 2.6e6 : 4.2e6))
  return (
    <Canvas dpr={dpr} frameloop={active ? 'always' : 'never'} camera={{ position: [2.3, 0, 7.6], fov: 35, near: 0.05, far: 50 }} gl={{ antialias: true, alpha: true }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr(compact ? 2.6e6 : 4.2e6))} flipflops={3} onFallback={() => setDpr(1)} />
      <Rig steps={steps} progress={progress} reduced={reduced} compact={compact} theme={theme} />
    </Canvas>
  )
}
