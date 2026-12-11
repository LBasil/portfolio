/**
 * Balayage sans fin : la liste est rendue trois fois de suite, on se tient sur la copie du milieu
 * et, quand le geste est fini, on revient d'une période en arrière ou en avant. Le contenu est
 * identique, donc le saut ne se voit pas.
 */
export function loopScroller(el: HTMLElement, count: number, list: HTMLElement = el) {
  const items = () => [...list.children] as HTMLElement[]
  const period = () => {
    const list = items()
    if (list.length < count * 2) return 0
    return list[count].getBoundingClientRect().left - list[0].getBoundingClientRect().left
  }
  const jump = (by: number) => {
    const snap = el.style.scrollSnapType
    el.style.scrollSnapType = 'none'
    el.scrollLeft += by
    requestAnimationFrame(() => (el.style.scrollSnapType = snap))
  }
  const start = requestAnimationFrame(() => {
    const w = period()
    if (w) jump(w)
  })
  let timer = 0
  const onScroll = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      const w = period()
      if (!w) return
      const first = items()[0].getBoundingClientRect().left - el.getBoundingClientRect().left
      // `first` vaut 0 quand on est tout au début ; il devient négatif en avançant
      if (first > -w * 0.5) jump(w)
      else if (first < -w * 1.5) jump(-w)
    }, 140)
  }
  el.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    cancelAnimationFrame(start)
    clearTimeout(timer)
    el.removeEventListener('scroll', onScroll)
  }
}
