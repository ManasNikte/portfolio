/** Scroll timeline, as fractions (0..1) of the pinned intro section. */
export const PHASE = {
  skills: [0.0, 0.13] as const, // tools fly into the laptop
  open: [0.02, 0.12] as const, // lid opens, laptop turns to face us
  power: 0.09, // screen powers on
  pull: [0.14, 0.22] as const, // camera pulls back, map appears, laptop shrinks onto Mumbai
  journey: [0.22, 0.7] as const, // Mumbai → Boston → Netherlands → Brussels → Boston
  ret: [0.7, 0.78] as const, // back to full size in Boston, map fades
  zoom: [0.79, 0.9] as const, // camera moves into the screen
  hold: 0.9, // the screen is usable
}

/** Within the journey: hold at a stop, then fly the leg to the next one. Values are fractions of the journey span. */
const SCHED: { hold: [number, number]; fly?: [number, number] }[] = [
  { hold: [0, 0.08], fly: [0.08, 0.27] }, // Mumbai, then the long flight to Boston
  { hold: [0.27, 0.37], fly: [0.37, 0.52] }, // Boston → Netherlands
  { hold: [0.52, 0.62], fly: [0.62, 0.68] }, // Netherlands → Brussels
  { hold: [0.68, 0.78], fly: [0.78, 0.92] }, // Brussels → Boston
  { hold: [0.92, 1] }, // Boston, now
]

export type JourneyState = { active: boolean; stop: number; flying: boolean; leg: number; t: number }

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

export function journeyState(p: number): JourneyState {
  const [a, b] = PHASE.journey
  const active = p >= PHASE.pull[1] - 0.01 && p < PHASE.ret[0] + 0.02
  const u = clamp01((p - a) / (b - a))
  for (let i = 0; i < SCHED.length; i++) {
    const s = SCHED[i]
    if (u <= s.hold[1]) return { active, stop: i, flying: false, leg: -1, t: 0 }
    if (s.fly && u <= s.fly[1]) {
      const t = (u - s.fly[0]) / (s.fly[1] - s.fly[0])
      // the caption switches to the destination halfway through the flight
      return { active, stop: t < 0.5 ? i : i + 1, flying: true, leg: i, t }
    }
  }
  return { active, stop: SCHED.length - 1, flying: false, leg: -1, t: 0 }
}
