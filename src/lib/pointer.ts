/**
 * The cursor position in -1..1 on both axes, shared by every 3D scene for parallax.
 * One window listener for the whole page; stays at 0,0 on touch screens and with reduced motion.
 */
export const pointer = { x: 0, y: 0 }
let started = false

export function trackPointer() {
  if (started || typeof window === 'undefined') return
  started = true
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.x = 0
    pointer.y = 0
  })
  // A damped copy on the root as --mx / --my, for DOM layers that parallax with the 3D scenes.
  const root = document.documentElement.style
  let mx = 0
  let my = 0
  const tick = () => {
    const nx = mx + (pointer.x - mx) * 0.06
    const ny = my + (pointer.y - my) * 0.06
    if (Math.abs(nx - mx) + Math.abs(ny - my) > 0.0005) {
      mx = nx
      my = ny
      root.setProperty('--mx', mx.toFixed(4))
      root.setProperty('--my', my.toFixed(4))
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
