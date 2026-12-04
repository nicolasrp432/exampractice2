import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, Lightbulb, Play, Pause, RotateCcw } from 'lucide-react'
import clsx from 'clsx'
import IsometricStage from '@/components/iso/IsometricStage'
import useStepPlayer from '@/hooks/useStepPlayer'

/* ─────────────────────────────────────────────────────────────────────────────
   Vista de lección.

   La idea de fondo, tomada de Algo Lab: UNA escena y N pasos. Cada paso no
   dibuja algo nuevo, sino que APAGA todo menos lo que explica — y lo hace a la
   vez en las tres representaciones: el diagrama, la línea de código y la fila
   de datos. Ver lo mismo señalado en tres sitios es lo que hace que se entienda
   sin leer un párrafo largo.

   De ahí la otra regla: el texto de un paso cabe en unas 40 palabras. Si hace
   falta más, es que el paso son dos pasos.
   ──────────────────────────────────────────────────────────────────────────── */

function CodePanel({ code, activeLines }) {
  const lines = useMemo(() => String(code || '').split('\n'), [code])
  const active = useMemo(() => new Set(activeLines || []), [activeLines])

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-code-bg">
      <div className="flex items-center justify-between border-b border-white/5 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-code-faint">
          Código
        </span>
        {active.size > 0 && (
          <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent">
            {active.size === 1 ? `línea ${[...active][0]}` : `líneas ${Math.min(...active)}–${Math.max(...active)}`}
          </span>
        )}
      </div>
      {/* Sin ligaduras: en C hay que reconocer >= y != tal cual se escriben.
          JetBrains Mono los dibuja como ≥ y ≠, que es justo lo que el alumno
          NO debe teclear en el examen. */}
      <pre
        className="max-h-[360px] overflow-auto py-1.5 text-[12px] leading-[1.55]"
        style={{ fontVariantLigatures: 'none' }}
      >
        {lines.map((line, i) => {
          const n = i + 1
          const on = active.has(n)
          return (
            <div
              key={n}
              className={clsx(
                'grid grid-cols-[2.4rem_1fr] gap-2 px-1 transition-colors duration-200',
                on && 'bg-accent/10'
              )}
              style={on ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}
            >
              <span className={clsx('select-none pr-1 text-right font-mono', on ? 'text-accent' : 'text-code-faint')}>
                {n}
              </span>
              <code
                className={clsx('whitespace-pre font-mono', on ? 'text-code-ink' : 'text-code-ink/75')}
              >
                {line || ' '}
              </code>
            </div>
          )
        })}
      </pre>
    </div>
  )
}

function DataPanel({ datos }) {
  if (!datos?.length) return null
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
        Estado
      </p>
      <dl className="space-y-0.5">
        {datos.map((d, i) => (
          <div
            key={i}
            className={clsx(
              'flex items-baseline justify-between gap-3 rounded-md px-2 py-1 transition-colors duration-200',
              d.activo && 'bg-accent-soft'
            )}
          >
            <dt className={clsx('font-mono text-[12px]', d.activo ? 'text-accent-ink' : 'text-ink-soft')}>
              {d.label}
            </dt>
            <dd className={clsx('font-mono text-[12px] font-semibold', d.activo ? 'text-accent-ink' : 'text-ink')}>
              {d.valor}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function StepRail({ steps, index, onPick, player }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          En esta lección
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={player.toggle}
            className="rounded-md border border-line px-1.5 py-1 text-ink-soft transition-colors hover:bg-sunk"
            title="Reproducir / pausa (espacio)"
            aria-label={player.playing ? 'Pausa' : 'Reproducir'}
          >
            {player.playing ? <Pause size={12} /> : <Play size={12} />}
          </button>
          <button
            onClick={player.reset}
            className="rounded-md border border-line px-1.5 py-1 text-ink-soft transition-colors hover:bg-sunk"
            title="Volver al inicio (Inicio)"
            aria-label="Volver al inicio"
          >
            <RotateCcw size={12} />
          </button>
          <span className="ml-1 text-[11px] tabular-nums text-ink-soft">
            {index + 1} / {steps.length}
          </span>
        </div>
      </div>

      <ol className="flex gap-1.5 overflow-x-auto pb-1">
        {steps.map((s, i) => {
          const done = i < index
          const on = i === index
          return (
            <li key={i} className="min-w-0 flex-1">
              <button
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                className="group flex w-full min-w-[84px] flex-col items-start gap-1.5 text-left"
              >
                <span
                  className={clsx(
                    'h-1 w-full rounded-full transition-colors duration-200',
                    on ? 'bg-accent' : done ? 'bg-accent/40' : 'bg-line'
                  )}
                />
                <span
                  className={clsx(
                    'line-clamp-2 text-[11px] leading-tight transition-colors',
                    on ? 'font-semibold text-ink' : 'text-ink-faint group-hover:text-ink-soft'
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

export default function LessonView({ lesson, onFinish = null }) {
  const steps = lesson?.steps ?? []
  const player = useStepPlayer(steps.length, { baseDelayMs: 2600 })
  const step = steps[player.index] ?? null

  const items = useMemo(() => (step?.scene ? step.scene() : []), [step])

  if (!step) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-soft">
        Esta lección todavía no tiene pasos.
      </div>
    )
  }

  const siguiente = steps[player.index + 1]

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
      {/* ── Escena + riel de pasos ── */}
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-surface p-3">
          <IsometricStage
            items={items}
            focus={step.focus}
            caption={step.caption}
            gridCols={0}
            gridRows={0}
            height={340}
            title={`${lesson.titulo}: ${step.titulo}`}
          />
        </div>
        <StepRail steps={steps} index={player.index} onPick={player.setIndex} player={player} />
      </div>

      {/* ── Texto del paso + código + datos ── */}
      <div className="flex flex-col gap-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Paso {player.index + 1} / {steps.length}
            </span>
            {step.tag && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-ink">
                {step.tag}
              </span>
            )}
          </div>

          <h3 className="text-[1.25rem] font-bold leading-tight text-ink">{step.titulo}</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{step.cuerpo}</p>

          {step.aviso && (
            <div className="mt-3 flex gap-2 rounded-lg border border-accent-line bg-accent-soft px-3 py-2.5">
              <Lightbulb size={14} className="mt-0.5 shrink-0 text-accent" />
              <p className="text-[12px] leading-relaxed text-accent-ink">{step.aviso}</p>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={player.prev}
              disabled={player.isFirst}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-sunk disabled:opacity-40"
            >
              <ArrowLeft size={13} /> Atrás
            </button>
            {player.isLast ? (
              <button
                onClick={onFinish ?? undefined}
                disabled={!onFinish}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                Ir a escribir el código <ArrowRight size={13} />
              </button>
            ) : (
              <button
                onClick={player.next}
                className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                {/* Decir a dónde lleva, no sólo "siguiente": el lector sabe
                    qué viene antes de pulsar. */}
                <span className="truncate">Siguiente: {siguiente.titulo}</span>
                <ArrowRight size={13} className="shrink-0" />
              </button>
            )}
          </div>
        </div>

        <CodePanel code={lesson.code} activeLines={step.lines} />
        <DataPanel datos={step.datos} />
      </div>
    </div>
  )
}
