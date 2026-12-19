/**
 * Pausa automáticamente el bucle WebGL (`requestAnimationFrame`) cuando:
 *  - La pestaña del navegador pasa a segundo plano (`document.hidden`), o
 *  - El lienzo 3D sale completamente del área visible (`IntersectionObserver`).
 *
 * Mantiene los 60 fps intactos mientras el usuario mira la escena y reduce
 * el consumo de GPU/CPU a 0 % cuando hace scroll o cambia de pestaña.
 */
export function attachRenderPause(element, { onResume } = {}) {
  let inView = true
  let pageVisible = typeof document !== 'undefined' ? !document.hidden : true
  let active = inView && pageVisible
  let io = null

  const update = () => {
    const next = inView && pageVisible
    if (next && !active && typeof onResume === 'function') {
      onResume()
    }
    active = next
  }

  const onVisibility = () => {
    pageVisible = !document.hidden
    update()
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility)
  }

  if (element && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        inView = entry.isIntersecting || entry.intersectionRatio > 0
        update()
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(element)
  }

  return {
    isActive: () => active,
    dispose: () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility)
      }
      if (io) io.disconnect()
    },
  }
}
