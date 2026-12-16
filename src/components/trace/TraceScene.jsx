import { useMemo, useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import StageTransportBar from '@/components/iso/StageTransportBar'
import { CodePanel, DataPanel } from '@/components/lesson/panels'
import useStepPlayer from '@/hooks/useStepPlayer'
import { planScene, sceneAt, textoDeValor } from '@/utils/trace/sceneFromTrace'
import { anotarTraza, notaPara } from '@/utils/trace/anotarTraza'
import { narrarTraza } from '@/utils/trace/narrarPaso'
import { personaDe } from '@/data/exercisePersonas'
import Desglose from '@/components/common/Desglose'

function PlanPanel({ desglose, notas, linea, fn }) {
  const entradas = desglose?.lineas || []
  if (!entradas.length) return null

  const anclada = new Map()
  for (const [n, nota] of notas) anclada.set(nota.indice, n)
  const activa = notaPara(notas, linea, fn)?.indice ?? null

  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">El plan</p>
      <Desglose lineas={entradas} activa={activa} anclas={anclada} />
    </div>
  )
}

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

const TONO = {
  marco: 'border-l-violet-400',
  cambio: 'border-l-accent',
  salida: 'border-l-emerald-400',
  control: 'border-l-line',
}

export default function TraceScene({
  steps = [],
  source = '',
  stdout = '',
  args = [],
  desglose = null,
  exerciseId = null,
  compact = false,
}) {
  const pasos = useMemo(() => (steps || []).filter((s) => Number.isInteger(s.line)), [steps])
  const [expanded, setExpanded] = useState(false)
  const rootRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width || 0
      if (w > 0) setContainerWidth(Math.round(w))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!expanded) return
    const onKey = (e) => { if (e.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [expanded])

  const isCompact = compact || (containerWidth > 0 && containerWidth < 740)
  const persona = useMemo(() => personaDe(exerciseId), [exerciseId])

  const plan = useMemo(
    () => planScene(pasos, { fuente: source, args }),
    [pasos, source, args]
  )

  const inicio = useMemo(() => {
    const i = pasos.findIndex((p) => sceneAt(plan, p).some((it) => it.type !== 'callout'))
    return i < 0 ? 0 : i
  }, [plan, pasos])

  // Corregido: antes pasaba `{ speed: 650 }`, opción inexistente en useStepPlayer.
  const player = useStepPlayer(pasos.length, { baseDelayMs: 900, inicio })
  const paso = pasos[player.index]
  const items = useMemo(() => (paso ? sceneAt(plan, paso) : []), [plan, paso])
  const notas = useMemo(() => anotarTraza(desglose, source), [desglose, source])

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

  const salida = paso?.output ?? (player.isLast ? stdout : null)

  return (
    <div ref={rootRef} className="w-full min-w-0 max-w-full space-y-3">
      {/* Mandos fluidos con velocidad, bucle, scrubber y pantalla completa */}
      <StageTransportBar
        player={player}
        compact={isCompact}
        showScrubber
        onExpand={() => setExpanded(true)}
        extraRight={
          <span className="shrink-0 rounded-full bg-sunk px-2 py-0.5 font-mono text-[10.5px] text-ink-soft">
            {paso?.functionName}:{paso?.line}
          </span>
        }
      />

      <div className={clsx('grid w-full min-w-0 items-start gap-3', !isCompact && 'grid-cols-[1.25fr_minmax(0,1fr)]')}>
        <div className={clsx('min-w-0 w-full space-y-3', !isCompact && 'sticky top-0')}>
          <div className="w-full min-w-0 overflow-hidden rounded-xl border border-line bg-paper">
            <IsometricStage
              items={items}
              height={isCompact ? 250 : 350}
              motionProfile={persona.physics}
              compact={isCompact}
              onSwipeNext={player.next}
              onSwipePrev={player.prev}
              onExpand={() => setExpanded(true)}
            />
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

          {paso?.salto > 0 && (
            <p className="rounded-xl border border-dashed border-line bg-sunk px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
              Entre el paso anterior y este se omiten{' '}
              <strong className="font-semibold text-ink">{paso.salto} pasos</strong>: vueltas de
              bucle que repiten la misma línea.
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

        <div className="min-w-0 w-full space-y-3">
          <DataPanel datos={datos} />
          <PlanPanel desglose={desglose} notas={notas} linea={paso?.line} fn={paso?.functionName} />
          <CodePanel code={source} activeLines={paso?.line ? [paso.line] : []} maxHeight={isCompact ? 220 : 340} />
        </div>
      </div>

      {/* Modal pantalla completa para móvil / concentración */}
      {expanded && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper">
          <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2.5 shrink-0">
            <span className="font-mono text-xs font-bold text-ink">
              {exerciseId || 'Traza'} · {paso?.functionName}:{paso?.line}
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex items-center gap-1 rounded-lg border border-line bg-sunk px-2.5 py-1.5 text-xs font-semibold text-ink"
            >
              <X size={14} /> Cerrar
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center overflow-auto p-3 sm:p-6">
            <div className="w-full max-w-4xl rounded-2xl border border-line bg-surface p-3 sm:p-5">
              <IsometricStage
                items={items}
                height={460}
                motionProfile={persona.physics}
                onSwipeNext={player.next}
                onSwipePrev={player.prev}
                onExpand={() => setExpanded(false)}
                expanded
              />
            </div>
            {frase && (
              <div className="mt-3 w-full max-w-4xl rounded-xl border border-line bg-surface px-4 py-3 text-xs sm:text-sm text-ink">
                <Frase texto={frase.texto} />
              </div>
            )}
          </div>
          <div className="shrink-0 border-t border-line bg-surface px-4 py-3 pb-safe">
            <div className="mx-auto max-w-4xl">
              <StageTransportBar player={player} onExpand={() => setExpanded(false)} expanded showScrubber />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
