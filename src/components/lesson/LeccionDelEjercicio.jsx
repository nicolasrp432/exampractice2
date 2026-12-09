import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cargarLeccion, hayLeccion } from '@/data/lessons'

const LessonView = lazy(() => import('@/components/lesson/LessonView'))

/* ─────────────────────────────────────────────────────────────────────────────
   La lección visual de un ejercicio, dentro de la pestaña Lógica.

   Antes vivía en su propia ruta, `/leccion/:id`, a la que no apuntaba ni un
   enlace ni una llamada a `navigate` en toda la aplicación: una página entera
   inalcanzable. No hacía falta una ruta nueva, hacía falta estar donde el
   alumno ya mira.

   El botón del último paso —«Ir a escribir el código»— lleva a `/practicar`,
   que es lo que esperaba desde el principio: `LessonView` recibe un
   `onFinish` y sin él se queda deshabilitado.
   ──────────────────────────────────────────────────────────────────────────── */
export default function LeccionDelEjercicio({ id }) {
  const navigate = useNavigate()
  const [leccion, setLeccion] = useState(null)

  useEffect(() => {
    if (!hayLeccion(id)) { setLeccion(null); return }
    let vigente = true
    cargarLeccion(id).then((l) => { if (vigente) setLeccion(l) })
    return () => { vigente = false }
  }, [id])

  if (!hayLeccion(id)) return null

  return (
    <section className="rounded-xl border border-accent-line bg-accent-soft/30 p-3">
      <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-accent-ink">
        Lección guiada · {leccion?.steps?.length ?? '—'} pasos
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
