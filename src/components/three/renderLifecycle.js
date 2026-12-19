/**
 * Pausa automáticamente el bucle WebGL (`requestAnimationFrame`) cuando:
 *  - La pestaña del navegador pasa a segundo plano (`document.hidden`), o
 *  - El lienzo 3D sale completamente del área visible (`IntersectionObserver`).
 *
 * · Actualiza `active` ANTES de invocar `onResume()` para evitar condiciones de carrera.
 * · Ignora entradas con rectángulo 0×0 durante animaciones de apertura/colapso
 *   para no congelar nunca el primer renderizado de un escenario 3D.
 */
export function attachRenderPause(element, { onResume } = {}) {
  let inView = true
  let pageVisible = typeof document !== 'undefined' ? !document.hidden : true
  let active = inView && pageVisible
  let io = null

  const update = () => {
    const next = inView && pageVisible
    const shouldResume = next && !active
    active = next
    if (shouldResume && typeof onResume === 'function') {
      onResume()
    }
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
        // No pausar si el contenedor aún está animando su apertura desde 0px
        const rect = entry.boundingClientRect
        if (rect && rect.width === 0 && rect.height === 0) return
        inView = entry.isIntersecting || entry.intersectionRatio > 0
        update()
      },
      { rootMargin: '260px 0px' }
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
