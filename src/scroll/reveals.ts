/** Observe [data-reveal] dans root : la première fois qu'un élément est vu, il reçoit .is-in. */
export function watchReveals(root: HTMLElement | Document = document) {
  const targets = () => root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')
  if (!('IntersectionObserver' in window)) {
    targets().forEach((el) => el.classList.add('is-in'))
    return () => {}
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -10% 0px' }
  )
  const watch = () => targets().forEach((el) => io.observe(el))
  watch()
  const mo = new MutationObserver(watch)
  mo.observe(root === document ? document.body : (root as HTMLElement), { childList: true, subtree: true })
  // Filet de sécurité : si quelque chose casse, rien ne reste caché.
  const safety = window.setTimeout(() => targets().forEach((el) => el.classList.add('is-in')), 4000)
  return () => {
    mo.disconnect()
    io.disconnect()
    clearTimeout(safety)
  }
}
