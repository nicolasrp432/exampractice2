import { useState } from 'react'
import clsx from 'clsx'
import { Lightbulb, Check, X } from 'lucide-react'
import RecorridoOficial from '@/components/trace/RecorridoOficial'
import LeccionDelEjercicio from '@/components/lesson/LeccionDelEjercicio'
import Plegable from '@/components/common/Plegable'
import { arquetipoDe, contenidoPropioDe } from '@/data/exerciseThinkingRegistry'

/* ─────────────────────────────────────────────────────────────────────────────
   Cómo se piensa ESTE ejercicio, antes de escribir una línea.

   QUÉ SE QUITÓ Y POR QUÉ
   ----------------------
   Solo 8 de los 56 ejercicios tenían contenido propio en el registro. Los
   otros 48 recibían una plantilla genérica presentada como si fuera suya
   —«Patrón de resolución estructurado para ft_atoi»— con cuatro pasos
   siempre iguales:

     1. Guardián de Argumentos (argc)
     2. Inicializar Punteros e Índices en la Pila   → `int i = 0;`
     3. El Bucle Principal de Transformación        → `while (str[i] != '\0')`
     4. Cierre y Retorno Limpio

   A `pgcd` —que no toca una sola cadena— le enseñaba `while (str[i] != '\0')`
   como «su» bucle principal. Es el mismo defecto que tenía el 3D antiguo:
   56 ejercicios repartidos en 8 moldes, así que casi ninguno veía algo suyo.
   Y una explicación equivocada con pinta de autoridad es peor que ninguna,
   porque el alumno no tiene cómo saber que le están mintiendo.

   Lo gracioso es que el contenido verdadero ya existía y no se usaba: los 56
   ejercicios tienen `formulaClave`, `desglose` y `trampas` escritos a mano,
   uno por uno. Esta pestaña ahora se construye solo con eso. Si un dato no
   está, su bloque no se pinta: antes que inventarlo, no decir nada.

   Del registro se conserva únicamente el arquetipo, que es una clasificación
   real aunque gruesa, y se presenta como lo que es —una etiqueta de familia—,
   no como el análisis de este ejercicio.
   ──────────────────────────────────────────────────────────────────────────── */

const MONO = { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }


function Bloque({ titulo, pie, children }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-3.5">
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{titulo}</h3>
      {children}
      {pie && <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">{pie}</p>}
    </section>
  )
}

/** La fórmula y un ejemplo resuelto: entrada → cálculo → resultado. */
function FormulaClave({ formulaClave }) {
  const { descripcion, formula, ejemplo } = formulaClave || {}
  if (!formula && !descripcion) return null

  return (
    <Bloque titulo="La idea, en una línea">
      {descripcion && <p className="mb-2 text-[13px] leading-relaxed text-ink">{descripcion}</p>}
      {formula && (
        <pre
          className="overflow-x-auto rounded-lg border border-line bg-code-bg px-3 py-2 text-[11px] leading-relaxed text-code-ink"
          style={MONO}
        >
          {formula}
        </pre>
      )}
      {ejemplo?.calculo && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]" style={MONO}>
          {ejemplo.entrada && (
            <span className="rounded-md border border-line bg-paper px-2 py-0.5 text-ink-soft">
              {ejemplo.entrada}
            </span>
          )}
          <span className="text-ink-faint">→</span>
          <span className="rounded-md border border-line bg-paper px-2 py-0.5 text-ink-soft">
            {ejemplo.calculo}
          </span>
          {ejemplo.resultado !== undefined && (
            <>
              <span className="text-ink-faint">→</span>
              <span className="rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 font-semibold text-accent-ink">
                {ejemplo.resultado}
              </span>
            </>
          )}
        </div>
      )}
    </Bloque>
  )
}

function Analogia({ texto, desnudo }) {
  if (!texto) return null
  if (desnudo) {
    return (
      <p className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-soft">
        <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-600" />
        <span>{texto}</span>
      </p>
    )
  }
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
      <h3 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
        <Lightbulb size={13} />
        Pensado de otra manera
      </h3>
      <p className="text-[13px] leading-relaxed text-amber-900">{texto}</p>
    </section>
  )
}

/**
 * El cuestionario: una pregunta, y el porqué solo DESPUÉS de contestar.
 *
 * Enseñar la explicación antes convierte el cuestionario en otro párrafo que
 * se salta. Obligando a elegir primero, el alumno descubre si lo sabía o
 * creía saberlo, que no es lo mismo y es justo lo que distingue aprobar el
 * examen de suspenderlo. Se puede cambiar de respuesta: el objetivo es
 * entenderlo, no puntuar.
 */
function Quiz({ quiz, desnudo }) {
  const [elegida, setElegida] = useState(null)
  if (!quiz?.question || !quiz?.options?.length) return null
  const acertada = elegida === quiz.correctIdx
  const Caja = desnudo ? 'div' : 'section'

  return (
    <Caja className={desnudo ? undefined : 'rounded-xl border border-line bg-surface p-3.5'}>
      {!desnudo && (
        <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Compruébalo
        </h3>
      )}
      <p className="mb-2 text-[13px] font-medium leading-relaxed text-ink">{quiz.question}</p>
      <ul className="space-y-1.5">
        {quiz.options.map((opcion, i) => {
          const marcada = elegida === i
          const esLaBuena = i === quiz.correctIdx
          // Al acertar se señala solo la elegida. Al fallar se señalan las dos:
          // saber cuál era la correcta es la mitad de la lección.
          const revela = elegida !== null && (marcada || (!acertada && esLaBuena))
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setElegida(marcada ? null : i)}
                aria-pressed={marcada}
                className={clsx(
                  'flex w-full items-start gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[12px] leading-relaxed transition-colors',
                  !revela && 'border-line bg-paper text-ink-soft hover:border-accent-line',
                  revela && esLaBuena && 'border-emerald-300 bg-emerald-50 text-emerald-900',
                  revela && !esLaBuena && 'border-red-300 bg-red-50 text-red-900'
                )}
              >
                <span className="mt-0.5 shrink-0">
                  {revela
                    ? (esLaBuena ? <Check size={13} /> : <X size={13} />)
                    : <span className="block h-[13px] w-[13px] rounded-full border border-current opacity-40" />}
                </span>
                <span>{opcion}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {elegida !== null && quiz.explanation && (
        <p className="mt-2 rounded-lg border border-line bg-sunk px-2.5 py-1.5 text-[11px] leading-relaxed text-ink-soft">
          {quiz.explanation}
        </p>
      )}
    </Caja>
  )
}

export default function AlgorithmThinkingGuide({ exercise }) {
  if (!exercise) return null

  const { formulaClave, tipoEntrega } = exercise
  const arquetipo = arquetipoDe(exercise)
  const propio = contenidoPropioDe(exercise)
  const esPrograma = tipoEntrega === 'programa'

  // El recorrido no depende del desglose: sale de ejecutar la solución. Así
  // que un ejercicio sin prosa no se queda con la pestaña vacía.
  // `desglose` y `trampas` ya no se pintan aquí (ver abajo), así que no
  // pueden seguir decidiendo si esta pestaña tiene algo que enseñar.
  const hayAlgo = formulaClave || propio
  if (!hayAlgo) {
    return (
      <div className="space-y-2.5">
        <LeccionDelEjercicio id={exercise.id} />
        <RecorridoOficial exercise={exercise} />
        <p className="py-8 text-center text-sm text-ink-faint">
          Este ejercicio todavía no tiene desglose escrito.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      {/* La ficha de familia: lo que este ejercicio comparte con otros. No es
          su análisis, y por eso ocupa una línea y no media pantalla. */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span
          className={clsx(
            'rounded-md border px-2 py-0.5 font-semibold',
            esPrograma
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          )}
        >
          {esPrograma ? 'Programa (lleva main)' : 'Función (sin main)'}
        </span>
        {arquetipo?.name && (
          <span className="rounded-md border border-line bg-sunk px-2 py-0.5 text-ink-soft">
            Familia: {arquetipo.name}
          </span>
        )}
        {arquetipo?.timeComplexity && (
          <span className="rounded-md border border-line bg-sunk px-2 py-0.5 text-ink-soft" style={MONO}>
            {arquetipo.timeComplexity}
          </span>
        )}
      </div>

      {/* Antes que el texto. El pedido era «menos texto, más visual», y el
          orden es parte de eso: quien abre esta pestaña sin saber hacer el
          ejercicio puede verlo resolverse y leer el plan después, en vez de
          tener que atravesar tres bloques de prosa para llegar al dibujo. */}
      {/* La lección guiada va primero cuando existe: cuenta POR QUÉ el
          algoritmo es así, con sus trampas. El recorrido, debajo, enseña QUÉ
          pasa al ejecutarlo. Lo primero no se puede derivar de la traza. */}
      <LeccionDelEjercicio id={exercise.id} />

      <RecorridoOficial exercise={exercise} />

      <FormulaClave formulaClave={formulaClave} />

      {propio?.analogia && (
        <Plegable titulo="Pensado de otra manera">
          <Analogia texto={propio.analogia} desnudo />
        </Plegable>
      )}

      {/* AQUÍ NO VA EL PLAN, NI LAS TRAMPAS. Y no por ahorrar sitio.

          `desglose.lineas` se pintaba en TRES sitios, uno por cada fase del
          recorrido del alumno: el «EL PLAN» del Simulador (Ejecutar), el paso
          «Investiga» del Dojo (Practicar) y este bloque (Entender). Las tres
          veces las mismas cuatro frases. En los dos primeros sitios el plan
          hace algo —en el Simulador se ilumina solo mientras la traza avanza,
          en el Dojo es el paso 2 del método PRIMM—; aquí era una copia que se
          leía 1.100 px por debajo de una lección guiada que ya recorre el
          código con su propia barra de pasos.

          `trampas` se pintaba en DOS: aquí y en Pruébate. En Pruébate están
          justo antes de escribir la solución de memoria, que es cuando esos
          avisos sirven. Aquí se leían antes de haber intentado nada, o sea
          advirtiendo de errores que todavía no se pueden cometer.

          Medido en rot_13: esta pestaña pasó de 2.623 letras y 1.836 px a lo
          que queda abajo. La lección guiada, que es lo que de verdad explica
          el ejercicio y existe en los 56, deja de estar enterrada. */}

      {propio?.quiz?.options?.length > 0 && (
        <Plegable titulo="Compruébalo">
          <Quiz quiz={propio.quiz} desnudo />
        </Plegable>
      )}
    </div>
  )
}
