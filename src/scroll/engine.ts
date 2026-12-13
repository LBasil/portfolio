import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { pinProgress } from './math'

// Une seule boucle rAF pour toute la page : Lenis avance d'abord, puis chaque section lit sa
// position et écrit ses styles directement. Rien ne passe par l'état de Vue pendant le scroll.
type Frame = (time: number) => void
const subscribers = new Set<Frame>()
let lenis: Lenis | null = null

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** À appeler une fois à l'affichage de la page d'accueil ; renvoie la fonction d'arrêt. */
export function startScroll() {
  if (!prefersReducedMotion()) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 })
  let raf = 0
  const loop = (time: number) => {
    lenis?.raf(time)
    subscribers.forEach((fn) => fn(time))
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => {
    cancelAnimationFrame(raf)
    lenis?.destroy()
    lenis = null
  }
}

export function onFrame(fn: Frame) {
  subscribers.add(fn)
  return () => {
    subscribers.delete(fn)
  }
}

/** Appelle render(p) pour une section épinglée, seulement quand elle est visible et que p a bougé. */
export function drive(section: HTMLElement, render: (p: number) => void, scroller?: () => HTMLElement | null) {
  let last = -1
  return onFrame(() => {
    const { p, visible } = pinProgress(section, scroller?.())
    if (!visible) return
    if (Math.abs(p - last) < 0.00005) return
    last = p
    render(p)
  })
}

/** Les liens d'ancre glissent via Lenis ; sans Lenis (mouvement réduit), saut direct. */
export function scrollToTarget(selector: string) {
  const target = document.querySelector<HTMLElement>(selector)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else target.scrollIntoView()
}

/** Défile jusqu'à une position précise de la page, avec Lenis s'il est actif. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}
