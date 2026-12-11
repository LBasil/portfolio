export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Où se trouve v entre a et b, borné à 0–1 : l'unité de toutes les étapes d'animation. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
export const smoothstep = (t: number) => t * t * (3 - 2 * t)

/** Progression dans une section haute dont l'enfant est en position: sticky (0 au début, 1 à la fin). */
export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh }
}
