import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, Play, Pause, RotateCcw } from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import { CodePanel, DataPanel } from '@/components/lesson/panels'
import useStepPlayer from '@/hooks/useStepPlayer'
import { planScene, sceneAt, pareceDeBits } from '@/utils/trace/sceneFromTrace'
import { anotarTraza, notaPara } from '@/utils/trace/anotarTraza'

/* ─────────────────────────────────────────────────────────────────────────────
   El recorrido visual de la traza REAL del alumno.

   El 3D anterior elegía la escena por palabras clave del `id`: 56 ejercicios
   repartidos en 8 arquetipos, así que casi nadie veía su propio ejercicio. Aquí
   el dibujo sale de las variables que el trazador capturó ejecutando su código,
   y el reparto se fija una vez para toda la traza, de modo que lo que se mueve
   entre pasos es el estado, no la forma del dibujo.

   El mecanismo que hace que se entienda no es el dibujo: es que el diagrama, la
   línea de código y la fila de datos señalan lo mismo a la vez.
   ──────────────────────────────────────────────────────────────────────────── */

const Boton = ({ onClick, disabled, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={clsx(
      'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
      disabled
        ? 'cursor-not-allowed border-line bg-sunk text-ink-faint'
        : 'border-line bg-surface text-ink hover:border-accent-line hover:text-accent-ink'
    )}
  >
    {children}
  </button>
)

/**
 * El plan del ejercicio, al lado de lo que está pasando.
 *
 * Es el `desglose` que ya traían los 56 ejercicios, que hasta ahora se
 * enseñaba de golpe como una lista en una pestaña: un muro que se salta.
 * Puesto aquí, cada entrada se enciende cuando la traza llega a su línea, y
 * las que el emparejador no supo anclar siguen leyéndose pero no se encienden:
 * una explicación falsa con pinta de buena sería peor que ninguna.
 */
function PlanPanel({ desglose, notas, linea }) {
  const entradas = desglose?.lineas || []
  if (!entradas.length) return null

  const anclada = new Map()
  for (const [n, nota] of notas) anclada.set(nota.codigo, n)
  // `notaPara` y no una búsqueda exacta: el trazador para en líneas que el
  // desglose no comenta (un `{`, un `i++`), y apagar la explicación en esos
  // pasos la haría parpadear. Se mantiene la del bloque en el que seguimos.
  const activa = notaPara(notas, linea)?.codigo ?? null

  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">El plan</p>
      <ol className="space-y-1">
        {entradas.map((e, i) => {
          const on = activa !== null && e.codigo === activa
          return (
            <li
              key={i}
              className={clsx(
                'rounded-md px-2 py-1 transition-colors duration-200',
                on && 'bg-accent-soft'
              )}
            >
              <code
                className={clsx('block text-[11px]', on ? 'text-accent-ink' : 'text-ink-soft')}
                style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none' }}
              >
                {e.codigo}
              </code>
              <span className={clsx('text-[11px] leading-snug', on ? 'text-accent-ink' : 'text-ink-faint')}>
                {e.porque}
              </span>
              {anclada.has(e.codigo) && (
                <span className="ml-1 font-mono text-[10px] text-ink-faint">· línea {anclada.get(e.codigo)}</span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function TraceScene({ steps = [], source = '', stdout = '', args = [], desglose = null }) {
  const pasos = useMemo(() => (steps || []).filter((s) => Number.isInteger(s.line)), [steps])
  const player = useStepPlayer(pasos.length, { speed: 650 })
  const paso = pasos[player.index]

  const plan = useMemo(
    () => planScene(pasos, { bits: pareceDeBits(source), args }),
    [pasos, source, args]
  )
  const items = useMemo(() => (paso ? sceneAt(plan, paso) : []), [plan, paso])
  const notas = useMemo(() => anotarTraza(desglose, source), [desglose, source])

  const datos = useMemo(
    () =>
      (paso?.variables || []).map((v) => ({
        label: v.name,
        valor: v.value,
        activo: Boolean(v.changed),
      })),
    [paso]
  )

  if (!pasos.length) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-soft">
        La traza no registró ninguna línea con variables.
      </div>
    )
  }

  if (plan.vacio) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-soft">
        La traza no capturó variables que se puedan dibujar.
        <span className="mt-1 block text-ink-faint">
          Usa el depurador: ahí sí están los valores paso a paso.
        </span>
      </div>
    )
  }

  // La salida final no se enseña mientras se recorre: ver el resultado antes
  // de llegar a él confunde el "qué va a pasar" con el "qué pasó".
  const salida = paso?.output ?? (player.isLast ? stdout : null)

  return (
    <div className="space-y-3">
      {/* Mandos */}
      <div className="flex items-center gap-2">
        <Boton onClick={player.prev} disabled={player.isFirst} title="Anterior (←)">
          <ArrowLeft size={14} />
        </Boton>
        <Boton onClick={player.toggle} title={player.playing ? 'Pausa (espacio)' : 'Reproducir (espacio)'}>
          {player.playing ? <Pause size={14} /> : <Play size={14} />}
        </Boton>
        <Boton onClick={player.next} disabled={player.isLast} title="Siguiente (→)">
          <ArrowRight size={14} />
        </Boton>
        <Boton onClick={player.reset} disabled={player.isFirst} title="Volver al principio (Inicio)">
          <RotateCcw size={14} />
        </Boton>

        <input
          type="range"
          min={0}
          max={pasos.length - 1}
          value={player.index}
          onChange={(e) => player.setIndex(Number(e.target.value))}
          aria-label="Paso de la traza"
          className="mx-2 h-1 flex-1 cursor-pointer appearance-none rounded-full bg-line accent-accent"
        />

        <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-soft">
          {player.index + 1} / {pasos.length}
        </span>
        <span className="shrink-0 rounded-full bg-sunk px-2 py-0.5 font-mono text-[11px] text-ink-soft">
          {paso?.functionName}:{paso?.line}
        </span>
      </div>

      {/* `items-start` + `sticky`: el dibujo es la referencia de todo lo demás.
          Si se va de pantalla al bajar a leer el plan, el panel deja de ser el
          pie de foto de lo que estás viendo y vuelve a ser texto suelto. */}
      <div className="grid items-start gap-3 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-3 lg:sticky lg:top-0">
          <div className="overflow-hidden rounded-xl border border-line bg-paper">
            <IsometricStage items={items} />
          </div>
          {salida && (
            <div className="rounded-xl border border-line bg-code-bg px-3 py-2">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-code-faint">
                Salida {paso?.output ? 'hasta aquí' : 'final'}
              </p>
              <pre
                className="overflow-x-auto whitespace-pre-wrap text-[11px] leading-relaxed text-code-ink"
                style={{ fontVariantLigatures: 'none' }}
              >
                {salida}
              </pre>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <PlanPanel desglose={desglose} notas={notas} linea={paso?.line} />
          <DataPanel datos={datos} />
          <CodePanel code={source} activeLines={paso?.line ? [paso.line] : []} />
        </div>
      </div>
    </div>
  )
}
