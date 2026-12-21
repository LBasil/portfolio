// Défilement natif du navigateur : pas de lissage ajouté, la molette et le doigt réagissent comme partout ailleurs.
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Liens d'ancre : défilement doux natif (le décalage du menu vient de scroll-padding-top). */
export function scrollToTarget(selector: string) {
  const target = document.querySelector<HTMLElement>(selector)
  if (!target) return
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
}
