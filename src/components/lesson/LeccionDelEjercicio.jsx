import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cargarLeccion, hayLeccion } from '@/data/lessons'
import { cargarGuion, hayGuion } from '@/data/guiones'
import { cargarRecorrido, aPasos } from '@/utils/recorridoOficial'
import { construirLeccion } from '@/utils/leccionDesdeGuion'

const LessonView = lazy(() => import('@/components/lesson/LessonView'))

/* ─────────────────────────────────────────────────────────────────────────────
   La lección visual de un ejercicio, dentro de la pestaña Lógica.

   Antes vivía en su propia ruta, `/leccion/:id`, a la que no apuntaba ni un
   enlace ni una llamada a `navigate` en toda la aplicación: una página entera
   inalcanzable. No hacía falta una ruta nueva, hacía falta estar donde el
   alumno ya mira.

   DOS ORÍGENES, UN SOLO RENDERIZADOR
   ----------------------------------
   `LessonView` pinta la lección venga de donde venga, y hay dos sitios de
   donde puede venir:

   1. Una lección ESCRITA entera a mano (`src/data/lessons/`), con sus escenas
      dibujadas una por una. Solo `repeat_alpha`, y gana cuando existe: su
      escena enseña la entrada y la salida a la vez, que la traza no da.
   2. Un GUION (`src/data/guiones/`) más la traza real. El guion son veinte
      líneas —los compases, con su texto y su número de línea— y la escena de
      cada compás sale de `sceneAt` en el paso donde se ejecuta esa línea.

   Lo segundo es lo que escala a 56. Lo primero es lo que se escribe cuando un
   ejercicio merece una escena que la traza no sabe dibujar.

   El botón del último paso —«Ir a escribir el código»— lleva a `/practicar`,
   que es lo que `LessonView` esperaba desde el principio con su `onFinish`.
   ──────────────────────────────────────────────────────────────────────────── */

export function tieneLeccion(id) {
  return hayLeccion(id) || hayGuion(id)
}

export default function LeccionDelEjercicio({ id }) {
  const navigate = useNavigate()
  const [leccion, setLeccion] = useState(null)

  useEffect(() => {
    if (!tieneLeccion(id)) { setLeccion(null); return }
    let vigente = true
    setLeccion(null)
    ;(async () => {
      if (hayLeccion(id)) {
        const l = await cargarLeccion(id)
        if (vigente) setLeccion(l)
        return
      }
      const [guion, recorrido] = await Promise.all([cargarGuion(id), cargarRecorrido(id)])
      if (!vigente) return
      setLeccion(construirLeccion(guion, recorrido, aPasos(recorrido)))
    })()
    return () => { vigente = false }
  }, [id])

  if (!tieneLeccion(id)) return null

  return (
    <section className="rounded-xl border border-accent-line bg-accent-soft/30 p-3">
      <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-accent-ink">
        Lección guiada{leccion?.steps?.length ? ` · ${leccion.steps.length} pasos` : ''}
      </h3>
      {leccion ? (
        <Suspense fallback={<Reserva />}>
          <LessonView lesson={leccion} onFinish={() => navigate(`/practicar/${id}`)} />
        </Suspense>
      ) : (
        <Reserva />
      )}
    </section>
  )
}

function Reserva() {
  return (
    <div className="grid h-[420px] place-items-center rounded-xl border border-line bg-surface">
      <p className="animate-pulse text-sm text-ink-faint">Preparando la lección…</p>
    </div>
  )
}
