import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

   UN SOLO ORIGEN
   --------------
   Un GUION (`src/data/guiones/`) más la traza real. El guion son veinte
   líneas —los compases, con su texto y su número de línea— y la escena de
   cada compás sale de `sceneAt` en el paso donde se ejecuta esa línea.

   Hubo un segundo origen: lecciones escritas enteras a mano en
   `src/data/lessons/`, que ganaban cuando existían. Llegó a haber una, la de
   `repeat_alpha`, con 212 líneas; su propio índice calculaba que las 56
   serían unas 11 000. Lo único que daba y el guion no era ver la entrada y la
   salida a la vez, y eso cabe en una escena de veinte líneas. Con 56 de 56
   cubiertas por guion, mantener dos caminos para pintar lo mismo solo
   garantiza que uno de los dos se quede atrás.

   El botón del último paso —«Ir a escribir el código»— lleva a `/practicar`,
   que es lo que `LessonView` esperaba desde el principio con su `onFinish`.
   ──────────────────────────────────────────────────────────────────────────── */

export function tieneLeccion(id) {
  return hayGuion(id)
}

export default function LeccionDelEjercicio({ id, exercise = null, compact = false }) {
  const navigate = useNavigate()
  const [leccion, setLeccion] = useState(null)

  useEffect(() => {
    if (!tieneLeccion(id)) { setLeccion(null); return }
    let vigente = true
    setLeccion(null)
    ;(async () => {
      const [guion, recorrido] = await Promise.all([cargarGuion(id), cargarRecorrido(id)])
      if (!vigente) return
      setLeccion(construirLeccion(guion, recorrido, aPasos(recorrido)))
    })()
    return () => { vigente = false }
  }, [id])

  if (!tieneLeccion(id)) return null

  return (
    <section className={compact ? 'space-y-2' : 'rounded-xl border border-accent-line bg-accent-soft/25 p-2.5 sm:p-3.5'}>
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-accent-ink">
        Animación guiada{leccion?.steps?.length ? ` · ${leccion.steps.length} pasos` : ''}
      </h3>
      {leccion ? (
        <Suspense fallback={<Reserva />}>
          <LessonView
            lesson={leccion}
            exercise={exercise}
            compact={compact}
            onFinish={() => navigate(`/practicar/${id}`)}
          />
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
