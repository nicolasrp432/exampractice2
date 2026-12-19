import { useMemo, useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Code2,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles,
  Copy,
  Check,
  BookOpen,
  Cpu,
  HelpCircle,
} from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import StageTransportBar from '@/components/iso/StageTransportBar'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import useStepPlayer from '@/hooks/useStepPlayer'
import { MOTION_PROFILES, personaDe, getMnemonicImageSrc } from '@/data/exercisePersonas'
import { buildStepDeepDive } from '@/utils/stepDeepDive'
import { CodePanel, DataPanel } from './panels'

/* ─────────────────────────────────────────────────────────────────────────────
   Vista de lección visual con motor Launch-Motion y adaptación móvil real.

   · Container-aware (ResizeObserver): nunca aplasta el escenario dentro del
     panel lateral de PracticeMode ni en pantallas de móvil.
   · Controles fluidos: Play/Pausa, velocidad (0.5×–2×), bucle y pantalla
     completa con gestos táctiles.
   · Personalidad por ejercicio: avatar mnemotécnico Campayo (Nano Banana),
     regla visual de 3 segundos y perfil de física propio.
   ──────────────────────────────────────────────────────────────────────────── */

function StepRail({ steps, index, onPick, compact }) {
  if (compact) {
    return (
      <div className="flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
        {steps.map((s, i) => {
          const done = i < index
          const on = i === index
          return (
            <button
              key={i}
              type="button"
              onClick={() => onPick(i)}
              aria-current={on ? 'step' : undefined}
              className={clsx(
                'shrink-0 snap-start inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors',
                on
                  ? 'border-accent bg-accent text-white font-semibold shadow-xs'
                  : done
                  ? 'border-accent-line/60 bg-accent-soft/60 text-accent-ink'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong'
              )}
            >
              <span
                className={clsx(
                  'inline-flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] font-bold',
                  on ? 'bg-white/20 text-white' : done ? 'bg-accent/15 text-accent-ink' : 'bg-sunk text-ink-faint'
                )}
              >
                {i + 1}
              </span>
              <span>{s.tag || s.titulo}</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-3 shadow-soft">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
          En esta lección
        </span>
        <div className="flex items-center gap-2 text-[11px] text-ink-faint">
          <span className="hidden sm:inline-flex items-center gap-1">
            <kbd className="rounded border border-line bg-sunk px-1 py-0.2 font-mono text-[10px] text-ink-soft">←</kbd>
            <kbd className="rounded border border-line bg-sunk px-1 py-0.2 font-mono text-[10px] text-ink-soft">→</kbd>
            <span>para avanzar</span>
          </span>
          <span className="font-mono font-semibold tabular-nums text-ink-soft">
            Paso {index + 1} de {steps.length}
          </span>
        </div>
      </div>

      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(steps.length, 7)}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => {
          const done = i < index
          const on = i === index
          return (
            <li key={i} className="min-w-0">
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                title={`${i + 1}. ${s.titulo}`}
                className={clsx(
                  'group flex w-full flex-col items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-center transition-all',
                  on
                    ? 'bg-accent-soft/65 ring-1 ring-accent-line'
                    : 'hover:bg-sunk/75'
                )}
              >
                <span
                  className={clsx(
                    'flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-all',
                    on
                      ? 'bg-accent text-white shadow-xs scale-105'
                      : done
                      ? 'border border-accent-line bg-accent-soft text-accent-ink'
                      : 'border border-line-strong bg-paper text-ink-faint group-hover:border-ink-soft group-hover:text-ink-soft'
                  )}
                >
                  {i + 1}
                </span>
                <span
                  className={clsx(
                    'line-clamp-2 text-[10.5px] leading-tight transition-colors',
                    on ? 'font-semibold text-ink' : done ? 'text-ink-soft' : 'text-ink-faint group-hover:text-ink-soft'
                  )}
                >
                  {s.titulo}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function MnemonicPeekModal({ open, onClose, exercise }) {
  const [imgFailed, setImgFailed] = useState(false)
  const src = getMnemonicImageSrc(exercise?.id)

  useEffect(() => {
    setImgFailed(false)
  }, [exercise?.id])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open || !exercise) return null
  const palacio = exercise.palacio || {}

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" onClick={onClose}>
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70"
          >
            <X size={16} />
          </button>

          {src && !imgFailed ? (
            <div className="aspect-square w-full bg-sunk">
              <img
                src={src}
                alt={palacio.personaje || exercise.nombre}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[16/9] w-full items-center justify-center bg-accent-soft text-7xl">
              {palacio.emoji || '✨'}
            </div>
          )}

          <div className="space-y-2 p-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">{palacio.emoji}</span>
              <div>
                <h4 className="text-sm font-bold text-ink">{palacio.personaje || exercise.nombre}</h4>
                <p className="text-[11px] text-ink-faint">
                  Palacio · {palacio.habitacion}{palacio.mueble ? ` · ${palacio.mueble}` : ''}
                </p>
              </div>
            </div>
            {palacio.historia && (
              <p className="text-xs leading-relaxed text-ink-soft">{palacio.historia}</p>
            )}
            {palacio.anclas?.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {palacio.anclas.map((a, i) => (
                  <span key={i} className="rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-accent-ink">
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

function FullscreenStageModal({ open, onClose, lesson, exercise, persona, items, step, player, floorGrid = true }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-paper">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2.5 shrink-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <MnemonicAvatar
            exerciseId={exercise?.id || lesson?.titulo}
            emoji={exercise?.palacio?.emoji || '✨'}
            alt={exercise?.palacio?.personaje || lesson?.titulo}
            size="xs"
          />
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-bold text-ink">{lesson?.titulo}</p>
            {persona?.regla && (
              <p className="truncate font-mono text-[10.5px] text-accent-ink">{persona.regla}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1 rounded-lg border border-line bg-sunk px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-line"
        >
          <X size={14} /> Cerrar
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center overflow-auto p-3 sm:p-6">
        <div className="w-full max-w-4xl rounded-2xl border border-line bg-surface p-3 sm:p-5 shadow-sm">
          <IsometricStage
            items={items}
            focus={step.focus}
            caption={step.caption}
            gridCols={0}
            gridRows={0}
            floorGrid={floorGrid}
            height={460}
            motionProfile={persona.physics}
            title={`${lesson.titulo}: ${step.titulo}`}
            onSwipeNext={player.next}
            onSwipePrev={player.prev}
            onExpand={onClose}
            expanded
          />
        </div>

        <div className="mt-3 w-full max-w-4xl rounded-xl border border-line bg-surface px-4 py-3">
          <div className="flex items-center gap-2">
            {step.tag && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-ink">
                {step.tag}
              </span>
            )}
            <h3 className="text-sm sm:text-base font-bold text-ink">{step.titulo}</h3>
          </div>
          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-ink-soft">{step.cuerpo}</p>
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-surface px-4 py-3 pb-safe">
        <div className="mx-auto max-w-4xl">
          <StageTransportBar player={player} onExpand={onClose} expanded showScrubber />
        </div>
      </div>
    </div>
  )
}

export default function LessonView({
  lesson,
  exercise = null,
  onFinish = null,
  onStep = null,
  compact = false,
  finishLabel = 'Ir a escribir el código',
  secondaryFinishAction = null,
  headerExtra = null,
  floorGrid = true,
  hideHeader = false,
}) {
  const steps = lesson?.steps ?? []
  const player = useStepPlayer(steps.length, { baseDelayMs: 2400, onStep })
  const step = steps[player.index] ?? null
  const [expanded, setExpanded] = useState(false)
  const [showMnemonic, setShowMnemonic] = useState(false)
  const [showCodeMobile, setShowCodeMobile] = useState(false)
  const [showStepDetail, setShowStepDetail] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  // Detectar ancho real del contenedor (arregla tanto móvil como el sidebar de PracticeMode)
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

  const isCompact = compact || (containerWidth > 0 && containerWidth < 720)
  const exerciseId = exercise?.id || lesson?.titulo
  const persona = useMemo(() => {
    const base = personaDe(exerciseId)
    if (!exercise?.esLibft) return base
    return {
      ...base,
      regla: exercise.regla || base.regla,
      physics: MOTION_PROFILES[exercise.motion] || base.physics,
    }
  }, [exerciseId, exercise])
  const items = useMemo(() => (step?.scene ? step.scene() : []), [step])
  const stepDeepDive = useMemo(
    () =>
      buildStepDeepDive({
        step,
        stepIndex: player.index,
        totalSteps: steps.length,
        lesson,
        exercise,
      }),
    [step, player.index, steps.length, lesson, exercise]
  )

  if (!step) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-soft">
        Esta lección todavía no tiene pasos.
      </div>
    )
  }

  const siguiente = steps[player.index + 1]

  const copyCode = () => {
    if (!lesson?.code || !navigator?.clipboard) return
    navigator.clipboard.writeText(lesson.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 1600)
  }

  return (
    <div ref={rootRef} className="w-full min-w-0 max-w-full space-y-3">
      {/* ── Cabecera de personalidad + regla en 3 segundos ── */}
      {!hideHeader && (exercise?.palacio || persona.regla || headerExtra) && (
        <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 shadow-soft overflow-hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {exercise?.esLibft ? (
              <div
                className={clsx(
                  'flex shrink-0 items-center justify-center rounded-xl border border-line bg-sunk select-none',
                  isCompact ? 'h-8 w-8 text-lg' : 'h-10 w-10 text-2xl'
                )}
              >
                {exercise?.palacio?.emoji || '🧩'}
              </div>
            ) : (
              <MnemonicAvatar
                exerciseId={exerciseId}
                emoji={exercise?.palacio?.emoji || '✨'}
                alt={exercise?.palacio?.personaje || lesson.titulo}
                size={isCompact ? 'xs' : 'sm'}
                onClick={exercise ? () => setShowMnemonic(true) : null}
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                {exercise?.palacio?.personaje && (
                  <span className="text-xs font-bold text-ink truncate">
                    {exercise.palacio.personaje}
                  </span>
                )}
                {exercise && !exercise?.esLibft && (
                  <button
                    type="button"
                    onClick={() => setShowMnemonic(true)}
                    className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-ink hover:bg-accent/20 transition-colors"
                    title="Ver imagen mnemotécnica y truco del palacio"
                  >
                    <Sparkles size={10} />
                    <span>Imagen</span>
                  </button>
                )}
              </div>
              {persona.regla && (
                <p className="mt-0.5 truncate font-mono text-[11px] font-medium text-ink-soft" title={persona.regla}>
                  {persona.regla}
                </p>
              )}
            </div>
          </div>
          {headerExtra}
        </div>
      )}

      {/* ── Cuerpo principal: Escenario 2D/3D (izq) + Explicación y Estado (der) ── */}
      <div className={clsx('grid w-full min-w-0 items-start gap-3', !isCompact && 'grid-cols-[minmax(0,1.48fr)_minmax(310px,1fr)]')}>
        {/* Columna izquierda: Escenario + Transporte + Stepper numerado */}
        <div className="space-y-3 min-w-0 w-full">
          <div className="flex flex-col gap-2.5 w-full min-w-0 rounded-xl border border-line bg-surface p-2 sm:p-3 shadow-soft">
            <div className="w-full min-w-0 overflow-hidden rounded-lg border border-line/60 bg-paper">
              <IsometricStage
                items={items}
                focus={step.focus}
                caption={step.caption}
                gridCols={0}
                gridRows={0}
                floorGrid={floorGrid}
                height={isCompact ? 250 : 385}
                motionProfile={persona.physics}
                compact={isCompact}
                title={`${lesson.titulo}: ${step.titulo}`}
                onSwipeNext={player.next}
                onSwipePrev={player.prev}
                onExpand={() => setExpanded(true)}
                className="w-full"
              />
            </div>

            <StageTransportBar
              player={player}
              compact={isCompact}
              onExpand={() => setExpanded(true)}
            />
          </div>

          {/* Riel numerado "EN ESTA LECCIÓN" debajo del lienzo */}
          <StepRail steps={steps} index={player.index} onPick={player.setIndex} compact={isCompact} />
        </div>

        {/* Columna derecha: Explicación del paso + Código C sincronizado + Quién guarda qué */}
        <div className="flex flex-col gap-2.5 min-w-0">
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-4 shadow-soft">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={player.index}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                    Paso {player.index + 1} / {steps.length}
                  </span>
                  {step.tag && (
                    <span className="rounded-md border border-accent-line/70 bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-ink">
                      {step.tag}
                    </span>
                  )}
                </div>

                <h3 className={clsx('font-bold leading-snug text-ink', isCompact ? 'text-[1.02rem]' : 'text-[1.15rem]')}>
                  {step.titulo}
                </h3>
                <p className="mt-1.5 text-[12.5px] sm:text-[13px] leading-relaxed text-ink-soft">{step.cuerpo}</p>

                {step.aviso && (
                  <div className="mt-3 rounded-lg border border-accent-line/80 bg-accent-soft/75 px-3 py-2">
                    <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-ink">
                      <Lightbulb size={12} className="shrink-0 text-accent" />
                      <span>Léelo así</span>
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-accent-ink">{step.aviso}</p>
                  </div>
                )}

                {/* Desplegable opcional: profundizar en lo que ocurre en este paso concreto */}
                {stepDeepDive && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowStepDetail((v) => !v)}
                      aria-expanded={showStepDetail}
                      className={clsx(
                        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors',
                        showStepDetail
                          ? 'border-accent-line bg-accent-soft text-accent-ink'
                          : 'border-line bg-paper text-ink-soft hover:border-accent-line hover:bg-accent-soft/50 hover:text-accent-ink'
                      )}
                    >
                      <BookOpen size={12.5} className="shrink-0 text-accent" />
                      <span>{showStepDetail ? 'Ocultar explicación detallada' : '¿Qué pasa exactamente aquí?'}</span>
                      {showStepDetail ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>

                    <AnimatePresence initial={false}>
                      {showStepDetail && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2.5 space-y-2.5 rounded-xl border border-line bg-paper/90 p-3 text-[12px] leading-relaxed text-ink-soft">
                            {stepDeepDive.customDetail && (
                              <p className="text-ink">{stepDeepDive.customDetail}</p>
                            )}

                            {/* Líneas C activas en este punto */}
                            {stepDeepDive.activeLines.length > 0 && (
                              <div className="space-y-1">
                                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                                  <Code2 size={11} className="text-accent" />
                                  <span>En el código C ahora mismo</span>
                                </p>
                                <div className="space-y-1 rounded-lg border border-line bg-code-bg px-2.5 py-2 font-mono text-[11px] text-code-ink overflow-x-auto">
                                  {stepDeepDive.activeLines.map((l) => (
                                    <div key={l.num} className="flex items-baseline gap-2 whitespace-pre">
                                      <span className="select-none text-[10px] text-code-faint">L{l.num}</span>
                                      <span>{l.text}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Por qué funciona así (desglose pedagógico del paso) */}
                            {stepDeepDive.breakdown.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                                  Por qué se hace así
                                </p>
                                {stepDeepDive.breakdown.map((b, i) => (
                                  <div
                                    key={i}
                                    className="rounded-lg border border-line/80 bg-surface px-2.5 py-2 space-y-0.5"
                                  >
                                    {b.codigo && (
                                      <code className="block font-mono text-[11px] font-semibold text-accent-ink break-all">
                                        {b.codigo.trim()}
                                      </code>
                                    )}
                                    <p className="text-[11.5px] leading-relaxed text-ink-soft">{b.porque}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Estado vivo en memoria */}
                            {stepDeepDive.memory && (
                              <div className="rounded-lg border border-line/80 bg-surface px-2.5 py-2 space-y-0.5">
                                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                                  <Cpu size={11} className="text-accent" />
                                  <span>{stepDeepDive.memory.label}</span>
                                </p>
                                <p className="font-mono text-[11px] font-semibold text-ink break-words">
                                  {stepDeepDive.memory.detail}
                                </p>
                                {stepDeepDive.memory.extra && (
                                  <p className="text-[11px] text-ink-faint">{stepDeepDive.memory.extra}</p>
                                )}
                              </div>
                            )}

                            {/* Pregunta clave / decisión de diseño */}
                            {stepDeepDive.decision && (
                              <div className="rounded-lg border border-accent-line/60 bg-accent-soft/50 px-2.5 py-2 space-y-0.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-bold text-accent-ink">
                                  <HelpCircle size={12} className="shrink-0 text-accent" />
                                  <span>{stepDeepDive.decision.pregunta}</span>
                                </p>
                                <p className="text-[11.5px] leading-relaxed text-ink">
                                  {stepDeepDive.decision.respuesta}
                                </p>
                              </div>
                            )}

                            {/* Pista visual del escenario + idea global si no hubo decisión clave */}
                            {!stepDeepDive.decision && stepDeepDive.coreIdea && (
                              <p className="text-[11.5px] text-ink-soft border-t border-line/70 pt-2">
                                <strong className="font-semibold text-ink">Idea del algoritmo:</strong>{' '}
                                {stepDeepDive.coreIdea}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-3.5 flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={player.prev}
                disabled={player.isFirst}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-2 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-sunk disabled:opacity-40"
              >
                <ArrowLeft size={13} /> Atrás
              </motion.button>
              {player.isLast ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onFinish ?? undefined}
                    disabled={!onFinish}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                  >
                    {finishLabel} <ArrowRight size={13} />
                  </motion.button>
                  {secondaryFinishAction && (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={secondaryFinishAction.onClick}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] font-semibold text-ink transition-colors hover:bg-sunk"
                    >
                      {secondaryFinishAction.label} <ArrowRight size={13} />
                    </motion.button>
                  )}
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={player.next}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover shadow-xs"
                >
                  <span className="truncate">Siguiente: {siguiente.titulo}</span>
                  <ArrowRight size={13} className="shrink-0" />
                </motion.button>
              )}
            </div>
          </div>

          <DataPanel datos={step.datos} titulo="Quién guarda qué" />

          {/* Código C sincronizado en la columna derecha (en escritorio) o desplegable en móvil */}
          {isCompact ? (
            <div className="rounded-xl border border-line bg-surface overflow-hidden">
              <button
                type="button"
                onClick={() => setShowCodeMobile((v) => !v)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-ink-soft hover:bg-sunk transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Code2 size={14} className="text-accent" />
                  <span>Ver código C sincronizado</span>
                  {step.lines?.length > 0 && (
                    <span className="rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] text-accent-ink">
                      L{step.lines[0]}{step.lines.length > 1 ? `–${step.lines[step.lines.length - 1]}` : ''}
                    </span>
                  )}
                </span>
                {showCodeMobile ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showCodeMobile && (
                <div className="border-t border-line p-2">
                  <CodePanel code={lesson.code} activeLines={step.lines} maxHeight={220} />
                </div>
              )}
            </div>
          ) : (
            <CodePanel
              code={lesson.code}
              activeLines={step.lines}
              titulo="Código C"
              maxHeight={220}
              extra={
                <button
                  type="button"
                  onClick={copyCode}
                  title="Copiar código C"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-0.5 text-[10.5px] font-medium text-code-ink/85 hover:bg-white/10 transition-colors"
                >
                  {copiedCode ? <Check size={11} className="text-ok" /> : <Copy size={11} />}
                  <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
                </button>
              }
            />
          )}
        </div>
      </div>

      {/* ── Modales de pantalla completa y vista rápida mnemotécnica ── */}
      <FullscreenStageModal
        open={expanded}
        onClose={() => setExpanded(false)}
        lesson={lesson}
        exercise={exercise}
        persona={persona}
        items={items}
        step={step}
        player={player}
        floorGrid={floorGrid}
      />
      <MnemonicPeekModal
        open={showMnemonic}
        onClose={() => setShowMnemonic(false)}
        exercise={exercise}
      />
    </div>
  )
}
