import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, Play, Pause, RotateCcw } from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import { CodePanel, DataPanel } from '@/components/lesson/panels'
import useStepPlayer from '@/hooks/useStepPlayer'
import { planScene, sceneAt, textoDeValor } from '@/utils/trace/sceneFromTrace'
import { anotarTraza, notaPara } from '@/utils/trace/anotarTraza'
import { narrarTraza } from '@/utils/trace/narrarPaso'
import Desglose from '@/components/common/Desglose'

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
function PlanPanel({ desglose, notas, linea, fn }) {
  const entradas = desglose?.lineas || []
  if (!entradas.length) return null

  const anclada = new Map()
  for (const [n, nota] of notas) anclada.set(nota.indice, n)
  // `notaPara` y no una búsqueda exacta: el trazador para en líneas que el
  // desglose no comenta (un `{`, un `i++`), y apagar la explicación en esos
  // pasos la haría parpadear. Se mantiene la del bloque en el que seguimos.
  const activa = notaPara(notas, linea, fn)?.indice ?? null

  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">El plan</p>
      {/* El mismo desglose que se lee en la pestaña Lógica antes de escribir
          código: aquí con la línea en curso resaltada y anclada a su número. */}
      <Desglose lineas={entradas} activa={activa} anclas={anclada} />
    </div>
  )
}

/**
 * El texto de una frase, con los trozos entre acentos graves en monoespaciada.
 *
 * La narración se escribe con `\`i\`: 3 → 4` porque los nombres de variable y
 * los valores tienen que distinguirse de la prosa: sin eso, «i pasa de 3 a 4»
 * se lee como una frase y no como un dato.
 */
function Frase({ texto }) {
  return String(texto || '')
    .split('`')
    .map((trozo, i) =>
      i % 2 === 1 ? (
        <code
          key={i}
          className="rounded bg-sunk px-1 py-0.5 font-mono text-[12px] text-ink"
          style={{ fontVariantLigatures: 'none' }}
        >
          {trozo}
        </code>
      ) : (
        <span key={i}>{trozo}</span>
      )
    )
}

// El color dice de qué clase es el paso sin gastar una palabra en decirlo.
const TONO = {
  marco: 'border-l-violet-400',
  cambio: 'border-l-accent',
  salida: 'border-l-emerald-400',
  control: 'border-l-line',
}

export default function TraceScene({ steps = [], source = '', stdout = '', args = [], desglose = null }) {
  const pasos = useMemo(() => (steps || []).filter((s) => Number.isInteger(s.line)), [steps])

  const plan = useMemo(
    () => planScene(pasos, { fuente: source, args }),
    [pasos, source, args]
  )

  // Una traza empieza en `main`, y en `main` suele no haber todavía nada que
  // dibujar: `tab` está vacío, `len` vale 0. Medido sobre los 56 recorridos,
  // 24 abrían el escenario EN BLANCO y había que avanzar tres o cuatro pasos
  // a mano para ver el primer dibujo. Se abre en el primer paso que dibuja;
  // la barra y el botón de atrás siguen llegando al paso 0.
  const inicio = useMemo(() => {
    const i = pasos.findIndex((p) => sceneAt(plan, p).some((it) => it.type !== 'callout'))
    return i < 0 ? 0 : i
  }, [plan, pasos])

  const player = useStepPlayer(pasos.length, { speed: 650, inicio })
  const paso = pasos[player.index]
  const items = useMemo(() => (paso ? sceneAt(plan, paso) : []), [plan, paso])
  const notas = useMemo(() => anotarTraza(desglose, source), [desglose, source])

  // El pie de foto de cada paso. El `desglose` escrito a mano da el POR QUÉ,
  // pero solo engancha en el 43 % de los pasos; esto da el QUÉ en el 90 %, y
  // sale de comparar el paso con el anterior, así que no puede mentir.
  const frases = useMemo(() => narrarTraza(pasos, { fuente: source }), [pasos, source])
  const frase = frases[player.index] || null

  const datos = useMemo(
    () =>
      (paso?.variables || []).map((v) => ({
        label: v.name,
        valor: textoDeValor(v),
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
      {/* `1fr` es `minmax(auto, 1fr)`, y ese `auto` es el min-content de la
          columna: un bloque de código con líneas largas y sin cortar empuja
          la columna derecha hasta su línea más larga y aplasta el dibujo. En
          `ft_list_remove_if` el escenario quedaba en 100x60 px, un sello de
          correos, mientras EL PLAN ocupaba el ancho entero. Con
          `minmax(0,1fr)` la derecha puede encoger y las fracciones vuelven a
          significar lo que dicen. */}
      <div className="grid items-start gap-3 lg:grid-cols-[1.25fr_minmax(0,1fr)]">
        <div className="space-y-3 lg:sticky lg:top-0">
          <div className="overflow-hidden rounded-xl border border-line bg-paper">
            <IsometricStage items={items} />
            {/* Pie de foto, pegado al dibujo y no en una columna aparte: lo que
                explica es justo lo que acaba de moverse ahí arriba. */}
            {frase && (
              <div
                className={clsx(
                  'flex items-baseline gap-2 border-t border-line bg-surface px-3 py-2',
                  'border-l-[3px]',
                  TONO[frase.tipo] || TONO.control
                )}
              >
                <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ink">
                  <Frase texto={frase.texto} />
                </p>
                {frase.vuelta > 1 && (
                  <span
                    className="shrink-0 rounded-full bg-sunk px-2 py-0.5 text-[10px] font-semibold tabular-nums text-ink-faint"
                    title="Veces que la ejecución ha pasado por esta línea en esta llamada"
                  >
                    {frase.vuelta}ª vez
                  </span>
                )}
              </div>
            )}
          </div>

          {/* El hueco se dice, no se disimula. El generador guarda 48 pasos
              de los que llegue a ejecutar: en `fizzbuzz` eso son 48 de 507.
              Cuando una misma línea se repite muchas veces seguidas —el bucle
              que pone 256 ceros de `inter`— se guardan las primeras vueltas y
              la última, y el resto se declara aquí. Antes se repartían los
              pasos a lo largo de la traza sin avisar, y el recorrido enseñaba
              un programa imposible. */}
          {paso?.salto > 0 && (
            <p className="rounded-xl border border-dashed border-line bg-sunk px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
              Entre el paso anterior y este se omiten{' '}
              <strong className="font-semibold text-ink">{paso.salto} pasos</strong>: vueltas de
              bucle que repiten la misma línea. Para verlas todas, usa el depurador con tu propio
              código.
            </p>
          )}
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
          <PlanPanel desglose={desglose} notas={notas} linea={paso?.line} fn={paso?.functionName} />
          <DataPanel datos={datos} />
          <CodePanel code={source} activeLines={paso?.line ? [paso.line] : []} />
        </div>
      </div>
    </div>
  )
}
