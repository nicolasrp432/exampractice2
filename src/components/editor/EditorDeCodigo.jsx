import { Suspense } from 'react'
import { lazyWithRetry } from '@/utils/lazyWithRetry'

/* ─────────────────────────────────────────────────────────────────────────────
   El editor, cargado cuando hace falta y escrito una sola vez.

   QUÉ HABÍA
   ---------
   Cuatro sitios repetían las mismas dos líneas —`import Editor from
   '@monaco-editor/react'` y `import '@/lib/monacoSetup'`— y las dos son
   estáticas, así que los 2,2 MB de Monaco entraban en la ruta entera.
   `ExerciseDetail` ya lo había resuelto para el Dojo con un `lazy`, pero solo
   ahí; `/examen` y `/practicar` seguían pagándolo entero.

   Medido sobre el build: `/examen` cargaba 3201 KB antes de pintar nada, de
   los cuales 2272 son Monaco. Es la página con cronómetro. Lo primero que el
   alumno necesita ahí es leer el subject y que el reloj arranque, no un editor
   que todavía no va a usar.

   POR QUÉ UN COMPONENTE Y NO UN `lazy` EN CADA SITIO
   --------------------------------------------------
   Porque entonces serían cuatro `lazy` distintos, cuatro `Suspense` y cuatro
   reservas de hueco escritas a mano, y este proyecto ya arrastraba cinco
   copias del entrecomillado de shell de las que una estaba mal. Las copias no
   se arreglan todas: se arregla una.
   ──────────────────────────────────────────────────────────────────────────── */

const Monaco = lazyWithRetry(async () => {
  // El orden importa: `monacoSetup` registra el Monaco empaquetado ANTES de
  // que `@monaco-editor/react` intente bajarlo de jsdelivr. Al revés, la
  // primera carga saldría del CDN y la PWA dejaría de funcionar sin red.
  await import('@/lib/monacoSetup')
  return import('@monaco-editor/react')
})

/** El hueco exacto que va a ocupar el editor, para que nada salte al llegar. */
function Reserva({ height }) {
  return (
    <div
      style={{ height }}
      className="flex w-full items-center justify-center rounded-lg border border-line bg-code-bg"
    >
      <span className="animate-pulse text-[11px] font-medium tracking-wide text-code-faint">
        Cargando el editor…
      </span>
    </div>
  )
}

export default function EditorDeCodigo({ height = '320px', ...props }) {
  return (
    <Suspense fallback={<Reserva height={height} />}>
      <Monaco height={height} {...props} />
    </Suspense>
  )
}
