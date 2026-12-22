import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, PerformanceMonitor, RoundedBox } from '@react-three/drei'
import { maxDpr } from '../lib/dpr'
import { pointer, trackPointer } from '../lib/pointer'
import type { MotionValue } from 'motion/react'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { PHASE, journeyState } from './phase'
import { journey, project } from '../data/journey'
import { projects } from '../data'
import { categoryColor } from '../data/stations'
import landDots from '../data/land-dots.json'

RectAreaLightUniformsLib.init()

/* Screen geometry. The display is 16:10 and the HTML inside it is 1280 x 800 CSS px. */
export const SCREEN_PX = { w: 1280, h: 800 }
const DISPLAY = { w: 2.96, h: 1.85 }
// drei maps 1 CSS px to (distanceFactor || 10) / 400 world units in transform mode.
const HTML_SCALE = DISPLAY.w / (SCREEN_PX.w * (10 / 400))
const HINGE: [number, number, number] = [0, 0.1, -1.08]
const LID_CLOSED = Math.PI / 2
const LID_OPEN = -0.2
const TRAVEL_SCALE = 0.42

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/* ------------------------------------------------------------------ places */

const STOPS = journey.map((s) => {
  const [x, z] = project(s.lat, s.lon)
  return new THREE.Vector3(x, 0, z)
})
const LEGS = STOPS.slice(0, -1).map((a, i) => {
  const b = STOPS[i + 1]
  const d = a.distanceTo(b)
  const mid = a.clone().lerp(b, 0.5).setY(Math.min(2.4, 0.6 + d * 0.1))
  return { curve: new THREE.QuadraticBezierCurve3(a, mid, b), dist: d }
})
const CITIES = [
  { name: 'Mumbai', note: '2021 – 2025', lat: 19.076, lon: 72.8777 },
  { name: 'Boston', note: '2025 – now', lat: 42.3601, lon: -71.0589 },
  { name: 'Amsterdam', note: 'Feb 2026', lat: 52.3676, lon: 4.9041 },
  { name: 'The Hague', note: '', lat: 52.0705, lon: 4.3007 },
  { name: 'Rotterdam', note: '', lat: 51.9244, lon: 4.4777 },
  { name: 'Brussels', note: 'Feb – Mar 2026', lat: 50.8503, lon: 4.3517 },
].map((c) => {
  const [x, z] = project(c.lat, c.lon)
  return { ...c, pos: new THREE.Vector3(x, 0, z) }
})

/* -------------------------------------------------------------------- map */

function WorldMap({ vis }: { vis: { current: number } }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const group = useRef<THREE.Group>(null)
  const dots = landDots as [number, number][]
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new THREE.Object3D()
    dots.forEach(([lon, lat], i) => {
      const [x, z] = project(lat, lon)
      o.position.set(x, 0.002, z)
      o.rotation.set(-Math.PI / 2, 0, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }, [dots])
  useFrame(() => {
    const v = vis.current
    if (group.current) group.current.visible = v > 0.001
    if (mat.current) mat.current.opacity = v * 0.9
  })
  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[undefined, undefined, dots.length]}>
        <circleGeometry args={[0.03, 8]} />
        <meshBasicMaterial ref={mat} color="#4a5d72" transparent opacity={0} depthWrite={false} />
      </instancedMesh>
    </group>
  )
}

function Trails({ progress, vis }: { progress: { current: number }; vis: { current: number } }) {
  const PER = 60
  const ref = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)
  const pts = useMemo(() => LEGS.flatMap((l) => Array.from({ length: PER }, (_, k) => l.curve.getPoint(k / (PER - 1)))), [])
  const lit = useMemo(() => new THREE.Color('#F5A524').multiplyScalar(1.8), [])
  const dim = useMemo(() => new THREE.Color('#2a3542'), [])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new THREE.Object3D()
    pts.forEach((p, i) => {
      o.position.copy(p)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, dim)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [pts, dim])
  useFrame(() => {
    const m = ref.current
    if (group.current) group.current.visible = vis.current > 0.001
    if (!m) return
    const js = journeyState(progress.current)
    LEGS.forEach((_, li) => {
      const done = js.leg === li ? js.t : js.stop > li && js.leg !== li ? 1 : js.leg > li ? 1 : 0
      for (let k = 0; k < PER; k++) m.setColorAt(li * PER + k, k / (PER - 1) <= done ? lit : dim)
    })
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
        <sphereGeometry args={[0.026, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

function Cities({ show, current, flying }: { show: boolean; current: number; flying: boolean }) {
  const rings = useRef<THREE.Mesh[]>([])
  useFrame(({ clock }) => {
    rings.current.forEach((r, i) => {
      const t = (clock.elapsedTime * 0.6 + i * 0.17) % 1
      r.scale.setScalar(0.4 + t * 1.6)
      ;(r.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.7
    })
  })
  const id = journey[current]?.id
  return (
    <group>
      {CITIES.map((c, i) => {
        const on =
          (id === 'mumbai' && c.name === 'Mumbai') ||
          (id?.startsWith('boston') && c.name === 'Boston') ||
          (id === 'netherlands' && ['Amsterdam', 'The Hague', 'Rotterdam'].includes(c.name)) ||
          (id === 'brussels' && c.name === 'Brussels')
        const big = c.name === 'Mumbai' || c.name === 'Boston'
        return (
          <group key={c.name} position={c.pos}>
            <mesh rotation-x={-Math.PI / 2} position-y={0.01} visible={show}>
              <circleGeometry args={[big ? 0.13 : 0.08, 24]} />
              <meshBasicMaterial color={on ? '#F5A524' : '#9fb2c4'} toneMapped={false} />
            </mesh>
            <mesh
              ref={(m) => {
                if (m) rings.current[i] = m
              }}
              rotation-x={-Math.PI / 2}
              position-y={0.012}
              visible={show}
            >
              <ringGeometry args={[0.16, 0.2, 32]} />
              <meshBasicMaterial color={on ? '#F5A524' : '#9fb2c4'} transparent toneMapped={false} />
            </mesh>
            <Html position={[0, 0.25, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
              <div className={'city-tag' + (on ? ' is-on' : '') + (show && big && !on ? '' : ' is-hidden')}>
                <strong>{c.name}</strong>
                {c.note && <span>{c.note}</span>}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

/** Projects built at each place rise around its city, coloured by practice. */
function Pins({ current, vis }: { current: number; vis: { current: number } }) {
  const items = useMemo(() => {
    const out: { pos: THREE.Vector3; color: string; stop: number }[] = []
    journey.forEach((s, si) => {
      const list = s.built ?? []
      const [cx, cz] = project(s.lat, s.lon)
      const ring = s.id === 'boston-now' ? 1.9 : 1.35
      list.forEach((b, k) => {
        const a = (k / list.length) * Math.PI * 2 + si
        const cat = projects.find((x) => x.title === b.title)?.category ?? ''
        out.push({ pos: new THREE.Vector3(cx + Math.cos(a) * ring, 0, cz + Math.sin(a) * ring * 0.8), color: categoryColor[cat] ?? '#BFD2E2', stop: si })
      })
    })
    return out
  }, [])
  const refs = useRef<THREE.Mesh[]>([])
  const group = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (group.current) group.current.visible = vis.current > 0.001
    refs.current.forEach((m, i) => {
      const it = items[i]
      const target = it.stop < current ? 0.22 : it.stop === current ? 0.42 : 0.001
      const h = THREE.MathUtils.damp(m.scale.y, target, 6, Math.min(dt, 0.1))
      m.scale.y = h
      m.position.y = h / 2
    })
  })
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) refs.current[i] = m
          }}
          position={it.pos}
          scale={[1, 0.001, 1]}
        >
          <cylinderGeometry args={[0.032, 0.032, 1, 10]} />
          <meshStandardMaterial color={it.color} emissive={it.color} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ laptop */

const ALU = { color: '#9aa0a8', metalness: 0.78, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.25 }
// The closed lid shows its broad flat back to the camera. A near-mirror metal there reflects the dark sky and
// reads as a black slab, so the lid uses a satin finish that takes most of its tone from the key light.
const LID_ALU = { color: '#b9c0c9', metalness: 0.42, roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.4 }

function Keyboard() {
  const keys = useMemo(() => {
    const out: { x: number; z: number; w: number }[] = []
    const rows = [14, 14, 13, 12, 11]
    const pitch = 0.188
    rows.forEach((n, r) => {
      const width = n * pitch
      for (let i = 0; i < n; i++) out.push({ x: -width / 2 + pitch / 2 + i * pitch, z: -0.82 + r * pitch, w: 0.15 })
    })
    out.push({ x: 0, z: -0.82 + 5 * 0.188, w: 0.9 })
    ;[-1.05, -0.86, -0.67, 0.67, 0.86, 1.05].forEach((x) => out.push({ x, z: -0.82 + 5 * 0.188, w: 0.15 }))
    return out
  }, [])
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new THREE.Object3D()
    keys.forEach((k, i) => {
      o.position.set(k.x, 0.112, k.z)
      o.scale.set(k.w / 0.15, 1, 1)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }, [keys])
  return (
    <group>
      <mesh position={[0, 0.101, -0.45]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2.86, 1.08]} />
        <meshStandardMaterial color="#1b1f24" roughness={0.8} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, keys.length]}>
        <boxGeometry args={[0.15, 0.022, 0.15]} />
        <meshStandardMaterial color="#121418" roughness={0.55} metalness={0.2} />
      </instancedMesh>
      <mesh position={[0, 0.1015, 0.6]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.25, 0.78]} />
        <meshPhysicalMaterial color="#7a8089" metalness={0.8} roughness={0.25} clearcoat={0.6} />
      </mesh>
    </group>
  )
}

function Lid({ angle, power, children }: { angle: { current: number }; power: { current: number }; children: React.ReactNode }) {
  const lid = useRef<THREE.Group>(null)
  const display = useRef<THREE.MeshStandardMaterial>(null)
  const glow = useRef<THREE.RectAreaLight>(null)
  useFrame(() => {
    if (lid.current) lid.current.rotation.x = angle.current
    const on = power.current
    if (display.current) display.current.emissiveIntensity = 0.05 + on * 0.9
    if (glow.current) glow.current.intensity = on * 4
  })
  return (
    <group ref={lid} position={HINGE}>
      <RoundedBox args={[3.2, 2.12, 0.06]} radius={0.03} smoothness={4} position={[0, 1.06, 0]}>
        <meshPhysicalMaterial {...LID_ALU} />
      </RoundedBox>
      <mesh position={[0, 1.06, 0.0305]}>
        <planeGeometry args={[3.12, 2.04]} />
        <meshStandardMaterial color="#050607" roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.08, 0.031]}>
        <planeGeometry args={[DISPLAY.w, DISPLAY.h]} />
        <meshStandardMaterial ref={display} color="#05070a" emissive="#1b2740" emissiveIntensity={0.05} roughness={0.1} />
      </mesh>
      <rectAreaLight ref={glow} position={[0, 1.08, 0.05]} width={DISPLAY.w} height={DISPLAY.h} color="#9fb6d8" intensity={0} />
      <mesh position={[0, 2.06, 0.0312]}>
        <circleGeometry args={[0.012, 16]} />
        <meshBasicMaterial color="#1a1f26" />
      </mesh>
      {/* lid mark: a softly lit logo (a mirror-metal disc reflects nothing here and reads as a black hole) */}
      <mesh position={[0, 1.06, -0.0312]} rotation-y={Math.PI}>
        <ringGeometry args={[0.1, 0.13, 64]} />
        <meshStandardMaterial color="#d8dee6" emissive="#cfd8e3" emissiveIntensity={0.55} metalness={0.2} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.06, -0.0312]} rotation-y={Math.PI}>
        <circleGeometry args={[0.045, 32]} />
        <meshStandardMaterial color="#d8dee6" emissive="#cfd8e3" emissiveIntensity={0.55} metalness={0.2} roughness={0.35} />
      </mesh>
      <group position={[0, 1.08, 0.033]}>{children}</group>
    </group>
  )
}

/* ------------------------------------------------------------------- scene */

type Props = {
  progress: MotionValue<number>
  screen: React.ReactNode
  screenInteractive: boolean
  reducedMotion: boolean
  compact: boolean
}

function Rig({ progress, screen, screenInteractive, reducedMotion, compact }: Props) {
  const carrier = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const anchor = useRef<THREE.Group>(null)
  const angle = useRef(LID_CLOSED)
  const htmlRef = useRef<HTMLDivElement>(null)
  const power = useRef(0)
  const mapVis = useRef(0)
  const smooth = useRef(0)
  const [mapOn, setMapOn] = useState(false)
  const [stop, setStop] = useState(0)
  const [flying, setFlying] = useState(false)
  const [ready, setReady] = useState(false)
  // Mount the screen's HTML after the canvas is in the page: drei's <Html> picks its DOM parent on
  // first render, and if that is empty the root it re-creates later is never filled.
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  // Pointer parallax: the camera drifts a little toward the cursor, like looking around an object on a desk.
  const pt = useRef({ sx: 0, sy: 0 })
  useEffect(trackPointer, [])
  const fov = useRef(32)
  const size = useThree((s) => s.size)
  const v = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tmp: new THREE.Vector3(),
      introCam: new THREE.Vector3(),
      introLook: new THREE.Vector3(),
      followCam: new THREE.Vector3(),
      followLook: new THREE.Vector3(),
      cam: new THREE.Vector3(),
      look: new THREE.Vector3(),
      end: new THREE.Vector3(),
      center: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      q: new THREE.Quaternion(),
    }),
    [],
  )

  useFrame(({ clock }, dt) => {
    const target = progress.get()
    const step = Math.min(dt, 0.1)
    smooth.current = reducedMotion ? target : THREE.MathUtils.damp(smooth.current, target, 5, step)
    const ps = pt.current
    ps.sx = THREE.MathUtils.damp(ps.sx, pointer.x, 3, step)
    ps.sy = THREE.MathUtils.damp(ps.sy, pointer.y, 3, step)
    const p = smooth.current

    const open = easeInOut(range(p, PHASE.open[0], PHASE.open[1]))
    const pull = easeInOut(range(p, PHASE.pull[0], PHASE.pull[1]))
    const ret = easeInOut(range(p, PHASE.ret[0], PHASE.ret[1]))
    const zoom = easeInOut(range(p, PHASE.zoom[0], PHASE.zoom[1]))
    const js = journeyState(p)
    power.current = easeOut(range(p, PHASE.power, PHASE.power + 0.04))
    mapVis.current = pull * (1 - ret)

    // where the laptop is on the map
    let flyLift = 0
    if (js.flying) {
      const leg = LEGS[js.leg]
      leg.curve.getPoint(easeInOut(js.t), v.pos)
      flyLift = Math.sin(Math.PI * js.t) * Math.min(1, leg.dist / 6)
    } else {
      v.pos.copy(STOPS[js.stop])
    }
    if (p < PHASE.journey[0]) v.pos.copy(STOPS[0])

    // lid: opens, and folds partway while flying
    const fold = js.flying ? Math.sin(Math.PI * js.t) * 0.4 : 0
    angle.current = THREE.MathUtils.lerp(LID_CLOSED, LID_OPEN, open) + fold
    // The screen is a DOM layer, not a mesh: with the lid shut it would show through the lid from behind
    // as a black slab. Hide it until the lid has opened far enough to face the camera.
    const h = htmlRef.current
    if (h) {
      const vis = angle.current < LID_CLOSED - 0.45 ? 'visible' : 'hidden'
      if (h.style.visibility !== vis) h.style.visibility = vis
    }

    const away = pull * (1 - ret)
    if (carrier.current) {
      carrier.current.position.copy(v.pos)
      carrier.current.scale.setScalar(THREE.MathUtils.lerp(1, TRAVEL_SCALE, away))
      carrier.current.rotation.z = js.flying ? Math.sin(Math.PI * js.t) * 0.12 * Math.sign(LEGS[js.leg].curve.v2.x - LEGS[js.leg].curve.v0.x || 1) : 0
    }
    if (body.current) {
      body.current.rotation.y = THREE.MathUtils.lerp(-0.62, 0, open)
      body.current.position.y = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.1) * 0.06 * (1 - open)
    }

    // React-level state only when it changes
    const wantMap = mapVis.current > 0.2
    if (wantMap !== mapOn) setMapOn(wantMap)
    if (js.stop !== stop) setStop(js.stop)
    if (js.flying !== flying) setFlying(js.flying)

    // camera: intro framing → follow on the map → intro framing again (in Boston) → into the screen
    const base = v.pos
    v.introCam.set(base.x, compact ? 6.6 : 3.1, base.z + (compact ? 21.5 : 8.4))
    v.introLook.set(base.x, 0.55, base.z)
    const lift = flyLift * (compact ? 7 : 6)
    // Offset the camera itself (not the projection) so the laptop sits right of the card on wide
    // screens and above it on phones, and drei's screen HTML stays glued to the 3D screen.
    const sx = compact ? 0 : -2.1 - lift * 0.25
    const sz = compact ? 2.6 : 0
    v.followCam.set(base.x + sx, (compact ? 11 : 7.6) + lift, base.z + (compact ? 8 : 5.6) + sz + lift * 0.5)
    v.followLook.set(base.x + sx, 0.1, base.z - 0.3 + sz)
    v.cam.lerpVectors(v.introCam, v.followCam, away)
    v.look.lerpVectors(v.introLook, v.followLook, away)
    // parallax, strongest on the closed laptop and gone by the time we dive into the screen
    const par = (1 - zoom) * (1 - 0.55 * away)
    v.cam.x += ps.sx * 0.55 * par
    v.cam.y -= ps.sy * 0.32 * par

    if (anchor.current) {
      anchor.current.getWorldPosition(v.center)
      anchor.current.getWorldQuaternion(v.q)
      v.normal.set(0, 0, 1).applyQuaternion(v.q)
    }
    const aspect = size.width / size.height
    const vfov = THREE.MathUtils.degToRad(camera.fov)
    const fill = compact ? 1.0 : 0.94
    const dist = Math.max(DISPLAY.h / 2 / Math.tan(vfov / 2) / fill, DISPLAY.w / 2 / (Math.tan(vfov / 2) * aspect) / fill)
    v.end.copy(v.center).addScaledVector(v.normal, dist)
    camera.position.lerpVectors(v.cam, v.end, zoom)
    // A slight lens widening at the top of each flight reads as speed. Off once the camera fits the screen.
    const wantFov = reducedMotion ? 32 : 32 + flyLift * 5 * (1 - zoom)
    if (Math.abs(fov.current - wantFov) > 0.01) {
      fov.current = wantFov
      camera.fov = wantFov
      camera.updateProjectionMatrix()
    }

    v.tmp.lerpVectors(v.look, v.center, Math.max(zoom, open * 0.35 * (1 - away)))
    camera.lookAt(v.tmp)
  })

  return (
    <>
      <WorldMap vis={mapVis} />
      <Trails progress={smooth} vis={mapVis} />
      <Cities show={mapOn} current={stop} flying={flying} />
      <Pins current={stop} vis={mapVis} />
      <group ref={carrier}>
        <group ref={body}>
          <RoundedBox args={[3.2, 0.1, 2.2]} radius={0.045} smoothness={4} position={[0, 0.05, 0]}>
            <meshPhysicalMaterial {...ALU} />
          </RoundedBox>
          <Keyboard />
          <Lid angle={angle} power={power}>
            <group ref={anchor}>
              {ready && <Html
                ref={htmlRef}
                transform
                scale={HTML_SCALE}
                zIndexRange={[5, 0]}
                style={{ pointerEvents: screenInteractive ? 'auto' : 'none', backfaceVisibility: 'hidden', visibility: 'hidden' }}
                className="screen-html"
              >
                {screen}
              </Html>}
            </group>
          </Lid>
        </group>
        <ContactShadows position={[0, -0.001, 0]} opacity={0.6} scale={8} blur={2.4} far={2.5} color="#000" />
        <pointLight position={[0, 4, 3]} intensity={6} distance={12} color="#ffffff" />
      </group>
    </>
  )
}

export default function LaptopScene(props: Props) {
  const [dpr, setDpr] = useState(() => maxDpr(props.compact ? 2.6e6 : 4.2e6))
  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 3.1, 8.4], fov: 32, near: 0.05, far: 120 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
        requestAnimationFrame(() => document.documentElement.classList.add('scene-ready'))
      }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 4]} intensity={1.2} color="#ffffff" />
      <spotLight position={[-4, 7, 2]} angle={0.5} penumbra={1} intensity={30} color="#ffd8a8" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 2, 1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#ffe3c2" />
        <Lightformer form="rect" intensity={1.4} position={[5, 2, 1]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#bcd4ff" />
        <Lightformer form="ring" intensity={1.6} position={[0, 3, 6]} scale={3} color="#ffffff" />
        {/* a broad soft panel behind and above: what flat tops (the closed lid, the deck) reflect toward the camera */}
        <Lightformer form="rect" intensity={1.3} position={[0, 7, -12]} rotation-x={0.45} scale={[34, 12, 1]} color="#dfe7f0" />
        <Lightformer form="rect" intensity={0.6} position={[0, -6, 4]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} color="#2a3440" />
      </Environment>
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr(props.compact ? 2.6e6 : 4.2e6))} flipflops={3} onFallback={() => setDpr(1)} />
      <Rig {...props} />
    </Canvas>
  )
}
