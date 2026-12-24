import Lenis from 'lenis'

/**
 * Inertial wheel scrolling on desktop, so every scroll-linked scene glides instead of stepping
 * notch by notch. Touch keeps the platform's own scrolling, and reduced motion turns it off.
 * Programmatic jumps go through `scrollToY` / `scrollToEl` so they ride the same curve.
 */
let lenis: Lenis | null = null

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined') return
  const fine = matchMedia('(pointer: fine)').matches
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!fine || reduced) return
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.085,
    wheelMultiplier: 0.9,
    anchors: { offset: -72 },
    // let inner scroll areas (the laptop's windows, dialogs, long cards) scroll themselves
    allowNestedScroll: true,
    prevent: (node) => !!node.closest?.('.screen-html, [role="dialog"], .journey-card, .st-certs, .xp-card, textarea'),
  })
}

export function scrollToY(top: number, opts: { immediate?: boolean; duration?: number; onComplete?: () => void } = {}) {
  if (lenis) {
    lenis.scrollTo(top, {
      immediate: opts.immediate,
      duration: opts.duration ?? 1.4,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onComplete: opts.onComplete,
    })
  } else {
    window.scrollTo({ top, behavior: opts.immediate ? 'auto' : 'smooth' })
    if (opts.onComplete) window.setTimeout(opts.onComplete, (opts.duration ?? 1) * 1000)
  }
}

export function scrollToEl(el: Element | null, opts: { immediate?: boolean } = {}) {
  if (!el) return
  if (lenis) lenis.scrollTo(el as HTMLElement, { immediate: opts.immediate, duration: 1.6, offset: 0 })
  else el.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' })
}

/** Freeze page scrolling under a modal, and resume after. */
export function pauseSmoothScroll(paused: boolean) {
  if (!lenis) return
  if (paused) lenis.stop()
  else lenis.start()
}
