/** Ajuste la taille d'une ligne de texte pour qu'elle occupe exactement la largeur de son parent. */
export function fitText(el: HTMLElement) {
  const parent = el.parentElement
  if (!parent) return () => {}
  const PROBE = 100
  const fit = () => {
    el.style.fontSize = `${PROBE}px`
    const cs = getComputedStyle(parent)
    const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    const natural = el.offsetWidth
    if (natural > 0) el.style.fontSize = `${(PROBE * available) / natural}px`
  }
  fit()
  document.fonts?.ready.then(fit)
  const ro = new ResizeObserver(fit)
  ro.observe(parent)
  return () => ro.disconnect()
}
