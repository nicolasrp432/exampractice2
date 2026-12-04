import { useEffect, useRef, useState } from 'react'

/* ─────────────────────────────────────────────────────────────────────────────
   Monta lo de dentro cuando entra en pantalla, no antes.

   POR QUÉ
   -------
   Los cuatro visores 3D de Fundamentos importan three.js: 512 KB que se
   descargaban al abrir la página aunque el visor esté por debajo del pliegue
   y el alumno no llegue nunca a bajar. `lazy()` solo no vale, porque descarga
   en cuanto el componente SE RENDERIZA, y estos se renderizan con la página.

   Se monta una vez y se queda: desmontarlo al salir de pantalla reiniciaría
   la escena cada vez que se hace scroll, que es peor que el coste que ahorra.
   ──────────────────────────────────────────────────────────────────────────── */

export default function CuandoSeVe({ children, alto = 320, margen = '200px', aviso = null }) {
  const caja = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (visible) return
    const el = caja.current
    if (!el) return
    // Sin IntersectionObserver (navegadores viejos) se monta y ya está: mejor
    // pesado que vacío.
    if (typeof IntersectionObserver !== 'function') return setVisible(true)

    const obs = new IntersectionObserver(
      (entradas) => entradas.some((e) => e.isIntersecting) && setVisible(true),
      // Se adelanta `margen` para que llegue cargado, no cargándose.
      { rootMargin: margen }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [visible, margen])

  return (
    <div ref={caja} style={visible ? undefined : { minHeight: alto }}>
      {visible ? children : aviso}
    </div>
  )
}
