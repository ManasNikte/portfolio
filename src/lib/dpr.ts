/**
 * Pixel ratio for a WebGL canvas: as sharp as the screen allows, but within a pixel budget so a
 * 4K TV or a large desktop doesn't render 8+ million pixels a frame. PerformanceMonitor drops it
 * to 1 when frames run slow.
 */
export function maxDpr(budget = 4.2e6) {
  if (typeof window === 'undefined') return 1
  const device = Math.min(window.devicePixelRatio || 1, 2)
  const area = window.innerWidth * window.innerHeight
  return Math.max(1, Math.min(device, Math.sqrt(budget / Math.max(area, 1))))
}
