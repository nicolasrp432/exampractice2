import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Flame,
  GraduationCap,
  Layers,
  PencilLine,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import clsx from 'clsx'
import { catalogo as allExercises, fichaDe } from '@/data/catalogo'
import { catalogoLibft } from '@/data/libft/catalogo'
import { TODAS_LAS_LECCIONES_IDS } from '@/data/fundamentos'
import { BUILTIN_FLASHCARDS } from '@/data/flashcardsData'
import { useProgressStore } from '@/store/progressStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'
import { useFlashcardStore } from '@/store/flashcardStore'
import { buildProgressModel } from '@/utils/progress'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import { personaDe } from '@/data/exercisePersonas'
import RoomIcon, { PALACE_ROOMS, PALACE_ROOM_BY_LEVEL } from '@/components/palace/RoomIcon'

const STATUS_ORDER = ['no_iniciado', 'estudiando', 'practicando', 'dominado']

const STATUS_META = {
  dominado: {
    label: 'Dominado',
    dot: 'bg-ok',
    badge: 'bg-ok-soft text-ok border-ok/25',
    pillActive: 'border-ok bg-ok text-white',
    bar: 'bg-ok',
  },
  practicando: {
    label: 'Practicando',
    dot: 'bg-warn',
    badge: 'bg-warn-soft text-warn border-warn/25',
    pillActive: 'border-warn bg-warn text-white',
    bar: 'bg-warn',
  },
  estudiando: {
    label: 'Estudiando',
    dot: 'bg-accent',
    badge: 'bg-accent-soft text-accent-ink border-accent-line',
    pillActive: 'border-accent bg-accent text-white',
    bar: 'bg-accent',
  },
  no_iniciado: {
    label: 'Sin iniciar',
    dot: 'bg-line-strong',
    badge: 'bg-sunk text-ink-faint border-line',
    pillActive: 'border-ink bg-ink text-paper',
    bar: 'bg-sunk',
  },
}

function nextStatus(current) {
  const idx = STATUS_ORDER.indexOf(current)
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length]
}

function getStatusMeta(estado) {
  return STATUS_META[estado] ?? STATUS_META.no_iniciado
}

function formatDuration(totalSeconds = 0) {
  const sec = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(sec / 3600)
  const minutes = Math.floor((sec % 3600) / 60)
  const seconds = sec % 60
  if (hours > 0) return `${hours}h ${minutes.toString().padStart(2, '0')}m`
  if (minutes === 0) return `${seconds}s`
  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
}

function formatDate(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function formatShortDate(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

function scoreTone(pct) {
  if (pct >= 80) return 'bg-ok-soft text-ok border-ok/25'
  if (pct >= 50) return 'bg-warn-soft text-warn border-warn/25'
  return 'bg-err-soft text-err border-err/25'
}

function CircularMastery({ value, total }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      <svg viewBox="0 0 128 128" className="h-32 w-32 -rotate-90 sm:h-36 sm:w-36" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          className="fill-none stroke-sunk"
          strokeWidth="10"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          className="fill-none stroke-accent"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold tabular-nums text-ink sm:text-3xl">{pct}%</div>
        <div className="text-[11px] font-medium tabular-nums text-ink-faint">
          {value}/{total}
        </div>
      </div>
    </div>
  )
}

function SectionHeading({ eyebrow, title, description, right }) {
  return (
    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-lg font-bold tracking-tight text-ink sm:text-xl">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-ink-soft sm:text-sm">{description}</p>
        ) : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, hint, tone = 'neutral' }) {
  const iconTone = {
    neutral: 'bg-sunk text-ink-soft',
    accent: 'bg-accent-soft text-accent',
    ok: 'bg-ok-soft text-ok',
    warn: 'bg-warn-soft text-warn',
  }[tone]

  return (
    <div className="rounded-xl border border-line bg-paper p-3.5 transition-colors hover:border-line-strong">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          {label}
        </span>
        <span className={clsx('inline-flex h-7 w-7 items-center justify-center rounded-lg', iconTone)}>
          <Icon size={14} />
        </span>
      </div>
      <div className="mt-2 text-xl font-bold tabular-nums text-ink sm:text-2xl">{value}</div>
      {hint ? <p className="mt-0.5 truncate text-[11.5px] text-ink-soft">{hint}</p> : null}
    </div>
  )
}

function MiniCalendar({ days, streak }) {
  const firstDate = days[0]?.fullDate
  const lastDate = days[days.length - 1]?.fullDate

  return (
    <div className="flex flex-col justify-between rounded-xl border border-line bg-paper p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Actividad · últimos 7 días
          </p>
          <p className="mt-0.5 text-xs font-medium text-ink-soft">
            {streak > 0
              ? `Racha activa de ${streak} ${streak === 1 ? 'día' : 'días'}`
              : 'Completa una práctica para iniciar tu racha'}
          </p>
        </div>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <CalendarDays size={15} />
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((day) => (
          <div
            key={day.date}
            title={`${day.fullDate}${day.active ? ' · Activo' : ''}`}
            className={clsx(
              'flex flex-col items-center justify-center rounded-xl border py-2 text-center transition-colors',
              day.active
                ? 'border-accent bg-accent text-white shadow-soft'
                : 'border-line bg-surface text-ink-faint',
              day.isToday && !day.active && 'border-accent-line text-accent-ink',
              day.isToday && day.active && 'ring-2 ring-accent/30'
            )}
          >
            <span className="text-[10px] font-semibold uppercase leading-none opacity-85">
              {day.label}
            </span>
            <span className="mt-1 font-mono text-xs font-bold tabular-nums leading-none">
              {day.dayNumber}
            </span>
          </div>
        ))}
      </div>

      {firstDate && lastDate ? (
        <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-ink-faint">
          <span>{firstDate}</span>
          <span>{lastDate}</span>
        </div>
      ) : null}
    </div>
  )
}

function PillarCard({ to, icon: Icon, title, subtitle, value, total, badge }) {
  const pct = total ? Math.round((value / total) * 100) : 0

  return (
    <Link
      to={to}
      className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover sm:p-4"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunk text-accent transition-colors group-hover:border-accent-line group-hover:bg-accent-soft">
            <Icon size={17} />
          </span>
          {badge ? (
            <span className="rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent-ink">
              {badge}
            </span>
          ) : (
            <span className="font-mono text-xs font-semibold tabular-nums text-ink-soft">
              {pct}%
            </span>
          )}
        </div>
        <p className="mt-3 text-sm font-bold text-ink transition-colors group-hover:text-accent">
          {title}
        </p>
        <p className="mt-0.5 text-[11.5px] text-ink-soft">{subtitle}</p>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-semibold tabular-nums text-ink">
            {value}/{total}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent opacity-80 transition-opacity group-hover:opacity-100">
            Abrir <ArrowRight size={12} />
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunk">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </Link>
  )
}

function RoomProgressCard({ room, stat, active, onSelect }) {
  const total = stat?.total || 1
  const domPct = (stat.mastered / total) * 100
  const pracPct = (stat.practicing / total) * 100
  const estPct = (stat.studying / total) * 100

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={active}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={clsx(
        'flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all',
        active
          ? 'border-accent bg-accent-soft/35 shadow-sm'
          : 'border-line bg-surface shadow-card hover:border-line-strong hover:shadow-card-hover'
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper">
              <RoomIcon nivel={room.nivel} size={32} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10.5px] font-semibold uppercase text-ink-faint">
                  Nivel {room.nivel}
                </span>
              </div>
              <p className="text-sm font-bold text-ink">{room.nombre}</p>
            </div>
          </div>

          <span className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-ink">
            {stat.pct}%
          </span>
        </div>

        <p className="mt-2 line-clamp-1 text-[11.5px] text-ink-soft">{room.desc}</p>
      </div>

      <div className="mt-3.5 space-y-2">
        <div
          className="flex h-2 w-full overflow-hidden rounded-full bg-sunk"
          title={`Dominados: ${stat.mastered}, Practicando: ${stat.practicing}, Estudiando: ${stat.studying}`}
        >
          {domPct > 0 && (
            <div className="h-full bg-ok transition-all duration-500" style={{ width: `${domPct}%` }} />
          )}
          {pracPct > 0 && (
            <div className="h-full bg-warn transition-all duration-500" style={{ width: `${pracPct}%` }} />
          )}
          {estPct > 0 && (
            <div className="h-full bg-accent transition-all duration-500" style={{ width: `${estPct}%` }} />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-ink-faint tabular-nums">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              {stat.mastered}/{stat.total}
            </span>
            {stat.practicing > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                {stat.practicing}
              </span>
            )}
            {stat.studying > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {stat.studying}
              </span>
            )}
          </div>

          <Link
            to={`/ejercicios/${room.nivel}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
          >
            Ver sala <ArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  )
}

function ExerciseTile({ exercise, progress, onCycleStatus, onSelectForNote }) {
  const estado = progress?.estado ?? 'no_iniciado'
  const meta = getStatusMeta(estado)
  const persona = personaDe(exercise.id)
  const room = PALACE_ROOM_BY_LEVEL[exercise.nivel]
  const hasNote = Boolean(progress?.notas?.trim())
  const intentos = progress?.intentos ?? 0
  const fallos = progress?.fallos ?? 0

  return (
    <div className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover">
      <div>
        <div className="flex items-start justify-between gap-2">
          <Link to={`/ejercicio/${exercise.id}`} className="flex min-w-0 items-center gap-2.5">
            <MnemonicAvatar
              exerciseId={exercise.id}
              emoji={exercise.emoji}
              alt={exercise.nombre}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-bold text-ink transition-colors group-hover:text-accent">
                {exercise.nombre}
              </p>
              <p className="text-[10.5px] text-ink-faint">
                N{exercise.nivel} · {room?.nombre ?? `Nivel ${exercise.nivel}`}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => onCycleStatus(exercise.id, nextStatus(estado))}
            title="Haz clic para cambiar el estado"
            className={clsx(
              'shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-85',
              meta.badge
            )}
          >
            {meta.label}
          </button>
        </div>

        <Link to={`/ejercicio/${exercise.id}`} className="mt-2.5 block">
          {persona.regla ? (
            <p
              className="truncate rounded-md border border-line/80 bg-sunk px-2 py-1 font-mono text-[10.5px] text-ink"
              title={persona.regla}
            >
              {persona.regla}
            </p>
          ) : (
            <p className="truncate text-xs text-ink-soft">{exercise.personaje}</p>
          )}
        </Link>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2.5">
        <div className="flex items-center gap-2 text-[11px] tabular-nums text-ink-faint">
          <span>
            {intentos} {intentos === 1 ? 'intento' : 'intentos'}
          </span>
          {fallos > 0 && (
            <span className="font-semibold text-err">
              · {fallos} {fallos === 1 ? 'fallo' : 'fallos'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectForNote(exercise.id)}
            title={hasNote ? 'Editar nota guardada' : 'Añadir nota personal'}
            className={clsx(
              'inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors',
              hasNote
                ? 'border-accent-line bg-accent-soft text-accent-ink'
                : 'border-line bg-paper text-ink-faint hover:border-line-strong hover:text-ink'
            )}
          >
            <PencilLine size={12} />
          </button>
          <Link
            to={`/practicar/${exercise.id}`}
            title={`Practicar ${exercise.nombre}`}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-line bg-paper px-2 text-[11px] font-semibold text-ink-soft transition-colors hover:border-accent hover:bg-accent hover:text-white"
          >
            <Play size={11} />
            <span className="hidden sm:inline">Practicar</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

function ExamHistorySection({ rows, stats }) {
  const [expandedTs, setExpandedTs] = useState(null)

  return (
    <section>
      <SectionHeading
        eyebrow="Historial de simulacros"
        title="Exámenes recientes"
        description="Haz clic en cualquier fila para inspeccionar ejercicios fallidos y desglose de tiempo."
        right={
          <Link
            to="/examen"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Play size={13} />
            Nuevo examen
          </Link>
        }
      />

      {/* Barra resumen */}
      <div className="mb-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">
            Media de score
          </p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
            {stats.avgScore}%
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">
            Mejor nota
          </p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ok">
            {stats.bestScore}%
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">
            Total exámenes
          </p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
            {stats.totalExams}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">
            Tests pasados
          </p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
            {stats.totalPassedTests}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center">
          <p className="text-sm font-semibold text-ink">Todavía no hay exámenes guardados</p>
          <p className="mt-1 text-xs text-ink-soft">
            Ejecuta un simulacro cronometrado para medir tu score real y detectar fallos.
          </p>
          <Link
            to="/examen"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-accent-line bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent hover:text-white"
          >
            Lanzar primer examen <ArrowRight size={13} />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
          <div className="divide-y divide-line">
            {rows.map((row) => {
              const isOpen = expandedTs === row.timestamp
              const failed = row.failedExercises ?? []
              const timeEntries = Object.entries(row.timeByExercise ?? {})

              return (
                <div key={row.timestamp}>
                  <button
                    type="button"
                    onClick={() => setExpandedTs((cur) => (cur === row.timestamp ? null : row.timestamp))}
                    aria-expanded={isOpen}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-paper"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-ink-faint">
                        {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-ink sm:text-sm">
                          {formatDate(row.timestamp)}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          {(row.levels ?? []).map((lv) => (
                            <span
                              key={lv}
                              className="rounded border border-line bg-sunk px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-soft"
                            >
                              N{lv}
                            </span>
                          ))}
                          {typeof row.testsPassed === 'number' && typeof row.testsTotal === 'number' && (
                            <span className="text-[11px] tabular-nums text-ink-faint">
                              · {row.testsPassed}/{row.testsTotal} tests
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-mono text-ink-soft tabular-nums">
                        <Clock3 size={12} className="text-ink-faint" />
                        {formatDuration(row.totalSeconds ?? 0)}
                      </span>
                      <span
                        className={clsx(
                          'rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
                          failed.length > 0
                            ? 'border-err/25 bg-err-soft text-err'
                            : 'border-ok/25 bg-ok-soft text-ok'
                        )}
                      >
                        {failed.length} {failed.length === 1 ? 'fallo' : 'fallos'}
                      </span>
                      <span
                        className={clsx(
                          'rounded-lg border px-2.5 py-1 font-mono text-xs font-bold tabular-nums',
                          scoreTone(row.scorePct ?? 0)
                        )}
                      >
                        {row.scorePct ?? 0}%
                      </span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden border-t border-line bg-paper"
                      >
                        <div className="grid gap-4 p-4 sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                              Ejercicios fallidos
                            </p>
                            {failed.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {failed.map((exId) => {
                                  const ficha = fichaDe(exId)
                                  return (
                                    <Link
                                      key={exId}
                                      to={`/practicar/${exId}`}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-err/25 bg-err-soft px-2.5 py-1 font-mono text-xs font-semibold text-err transition-colors hover:bg-err hover:text-white"
                                    >
                                      <span>{ficha?.nombre ?? exId}</span>
                                      <ArrowRight size={11} />
                                    </Link>
                                  )
                                })}
                              </div>
                            ) : (
                              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ok">
                                <CheckCircle2 size={14} /> Sin fallos en este simulacro.
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                              Desglose de tiempo
                            </p>
                            {timeEntries.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {timeEntries.map(([exId, secs]) => {
                                  const ficha = fichaDe(exId)
                                  return (
                                    <span
                                      key={exId}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs"
                                    >
                                      <span className="font-mono font-semibold text-ink">
                                        {ficha?.nombre ?? exId}
                                      </span>
                                      <span className="font-mono text-ink-faint tabular-nums">
                                        {formatDuration(secs)}
                                      </span>
                                    </span>
                                  )
                                })}
                              </div>
                            ) : (
                              <p className="mt-2 text-xs text-ink-soft">
                                Duración total: {formatDuration(row.totalSeconds ?? 0)}
                                {row.durationMinutes ? ` (límite ${row.durationMinutes}m)` : ''}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

export default function ProgressPage() {
  // Rank 02 store
  const ejercicios = useProgressStore((s) => s.ejercicios)
  const examenes = useProgressStore((s) => s.examenes)
  const racha = useProgressStore((s) => s.racha)
  const totalSesiones = useProgressStore((s) => s.totalSesiones)
  const ultimaSesion = useProgressStore((s) => s.ultimaSesion)
  const actualizarNotas = useProgressStore((s) => s.actualizarNotas)
  const marcarEstado = useProgressStore((s) => s.marcarEstado)

  // Other 3 pillars
  const libftProgreso = useLibftStore((s) => s.progreso)
  const fundamentosCompletadas = useFundamentosStore((s) => s.completadas)
  const flashcardProgressMap = useFlashcardStore((s) => s.progressMap)
  const flashcardCustomCards = useFlashcardStore((s) => s.customCards)

  // Interactive matrix filters
  const [levelFilter, setLevelFilter] = useState('todos') // 'todos' | 1 | 2 | 3 | 4
  const [statusFilter, setStatusFilter] = useState('todos') // 'todos' | 'dominado' | 'practicando' | 'estudiando' | 'no_iniciado'
  const [searchQuery, setSearchQuery] = useState('')

  // Notes studio state
  const [selectedExerciseId, setSelectedExerciseId] = useState(allExercises[0]?.id ?? '')
  const [notesMode, setNotesMode] = useState('todos') // 'todos' | 'con_notas'
  const [notesSearch, setNotesSearch] = useState('')
  const [justSavedAt, setJustSavedAt] = useState(null)
  const notesSectionRef = useRef(null)
  const matrixSectionRef = useRef(null)

  const model = useMemo(() => {
    return buildProgressModel({
      exercises: allExercises,
      progressById: ejercicios,
      exams: examenes,
      streak: racha,
      totalSessions: totalSesiones,
      lastSession: ultimaSesion,
    })
  }, [ejercicios, examenes, racha, totalSesiones, ultimaSesion])

  // Platform pillars live metrics
  const libftDone = useMemo(
    () => catalogoLibft.filter((fn) => libftProgreso[fn.id]?.estado === 'dominado').length,
    [libftProgreso]
  )

  const fundamentosDone = useMemo(
    () => TODAS_LAS_LECCIONES_IDS.filter((id) => Boolean(fundamentosCompletadas[id])).length,
    [fundamentosCompletadas]
  )

  const flashcardStats = useMemo(() => {
    const customIds = new Set((flashcardCustomCards || []).map((c) => c.id))
    const allCards = [
      ...BUILTIN_FLASHCARDS.filter((c) => !customIds.has(c.id)),
      ...(flashcardCustomCards || []),
    ]
    const nowMs = Date.now()
    let mastered = 0
    let reviewed = 0
    let due = 0

    for (const card of allCards) {
      const prog = flashcardProgressMap?.[card.id]
      if (!prog) {
        due += 1
        continue
      }
      if ((prog.repeticiones ?? 0) > 0 || prog.ultimoRepaso) reviewed += 1
      if (prog.state === 'dominada') mastered += 1
      const nextMs = prog.proximaFecha ? new Date(prog.proximaFecha).getTime() : 0
      if (!nextMs || nextMs <= nowMs) due += 1
    }

    return {
      total: allCards.length,
      mastered,
      reviewed,
      due,
    }
  }, [flashcardProgressMap, flashcardCustomCards])

  // Filtered 56-exercise matrix
  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allExercises.filter((ex) => {
      if (levelFilter !== 'todos' && ex.nivel !== levelFilter) return false
      const estado = ejercicios[ex.id]?.estado ?? 'no_iniciado'
      if (statusFilter !== 'todos' && estado !== statusFilter) return false
      if (!q) return true
      const persona = personaDe(ex.id)
      return (
        ex.nombre.toLowerCase().includes(q) ||
        ex.id.toLowerCase().includes(q) ||
        (ex.personaje || '').toLowerCase().includes(q) ||
        (persona.regla || '').toLowerCase().includes(q)
      )
    })
  }, [levelFilter, statusFilter, searchQuery, ejercicios])

  // Notes studio filtered list
  const notesExerciseList = useMemo(() => {
    const q = notesSearch.trim().toLowerCase()
    return allExercises.filter((ex) => {
      const hasNote = Boolean(ejercicios[ex.id]?.notas?.trim())
      if (notesMode === 'con_notas' && !hasNote) return false
      if (!q) return true
      return (
        ex.nombre.toLowerCase().includes(q) ||
        ex.id.toLowerCase().includes(q) ||
        (ejercicios[ex.id]?.notas || '').toLowerCase().includes(q)
      )
    })
  }, [notesMode, notesSearch, ejercicios])

  const selectedExercise =
    allExercises.find((ex) => ex.id === selectedExerciseId) ?? allExercises[0] ?? null
  const selectedProgress = selectedExercise ? ejercicios[selectedExercise.id] : null
  const selectedStatus = selectedProgress?.estado ?? 'no_iniciado'
  const selectedNote = selectedProgress?.notas ?? ''
  const selectedRoom = selectedExercise ? PALACE_ROOM_BY_LEVEL[selectedExercise.nivel] : null

  const handleSelectForNote = (id) => {
    setSelectedExerciseId(id)
    setJustSavedAt(null)
    setNotesMode('todos')
    notesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleRoomCardClick = (nivel) => {
    setLevelFilter((cur) => (cur === nivel ? 'todos' : nivel))
    matrixSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleNoteChange = (value) => {
    if (!selectedExercise) return
    actualizarNotas(selectedExercise.id, value)
    setJustSavedAt(Date.now())
  }

  const hasMatrixFilters =
    levelFilter !== 'todos' || statusFilter !== 'todos' || searchQuery.trim().length > 0

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-7">
      {/* ── 1. HERO & PLATFORM MASTERY DASHBOARD ───────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Trophy size={17} />
              </span>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Mapa de dominio
              </span>
              <span className="rounded-full border border-line bg-sunk px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-soft">
                {model.totalExercises} ejercicios Rank 02
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Tu progreso en 42
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-soft sm:text-sm">
              Controla cuánto dominas en los 4 pilares de la plataforma, detecta dónde fallas
              y organiza tus repasos y notas en un solo lugar.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                to="/examen"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <Play size={13} />
                Simular examen
              </Link>
              <Link
                to="/palacio"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk"
              >
                Explorar Palacio
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5 rounded-xl border border-line bg-paper px-5 py-3.5 lg:shrink-0">
            <CircularMastery value={model.masteredCount} total={model.totalExercises} />
            <div className="space-y-1.5 text-xs">
              {(['dominado', 'practicando', 'estudiando', 'no_iniciado']).map((key) => {
                const meta = STATUS_META[key]
                return (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-ink-soft">
                      <span className={clsx('h-2 w-2 rounded-full', meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-ink">
                      {model.statusCounts[key]}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* KPIs + Mini calendario cronológico */}
        <div className="mt-5 grid gap-3 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <KpiCard
              icon={Trophy}
              label="Dominados"
              value={`${model.masteredCount}/${model.totalExercises}`}
              hint={`${model.masteredPct}% consolidado`}
              tone="ok"
            />
            <KpiCard
              icon={Flame}
              label="Racha"
              value={`${model.streak}d`}
              hint={model.lastSession ? `Últ.: ${formatShortDate(model.lastSession)}` : 'Sin sesiones aún'}
              tone="accent"
            />
            <KpiCard
              icon={GraduationCap}
              label="Exámenes"
              value={model.examStats.totalExams}
              hint={
                model.examStats.totalExams > 0
                  ? `Media ${model.examStats.avgScore}% · Mejor ${model.examStats.bestScore}%`
                  : 'Sin simulacros aún'
              }
              tone="warn"
            />
            <KpiCard
              icon={Clock3}
              label="Tiempo"
              value={formatDuration(model.totalPracticeSeconds)}
              hint={`${model.totalSessions} sesiones`}
              tone="neutral"
            />
          </div>

          <MiniCalendar days={model.miniCalendar} streak={model.streak} />
        </div>
      </motion.header>

      {/* ── 2. LOS 4 PILARES DE LA PLATAFORMA ──────────────────────────────── */}
      <section>
        <SectionHeading
          eyebrow="Ecosistema 42"
          title="Los 4 pilares de la plataforma"
          description="Resumen en vivo de tu avance en cada área de estudio."
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <PillarCard
            to="/palacio"
            icon={Sparkles}
            title="Exam Rank 02"
            subtitle="Palacio de memoria · 4 niveles"
            value={model.masteredCount}
            total={model.totalExercises}
          />
          <PillarCard
            to="/libft"
            icon={Layers}
            title="42 Libft"
            subtitle="Parte 1, Parte 2 y Bonus t_list"
            value={libftDone}
            total={catalogoLibft.length}
          />
          <PillarCard
            to="/fundamentos"
            icon={BookOpen}
            title="Fundamentos C"
            subtitle="Punteros, memoria y algoritmos"
            value={fundamentosDone}
            total={TODAS_LAS_LECCIONES_IDS.length}
          />
          <PillarCard
            to="/flashcards"
            icon={Brain}
            title="Flashcards Anki"
            subtitle={`${flashcardStats.reviewed} repasadas · SM-2`}
            value={flashcardStats.mastered}
            total={flashcardStats.total}
            badge={`${flashcardStats.due} pendientes`}
          />
        </div>
      </section>

      {/* ── 3. LAS 4 HABITACIONES (NIVELES 1-4) ────────────────────────────── */}
      <section>
        <SectionHeading
          eyebrow="Progreso por sala"
          title="4 habitaciones del Palacio"
          description="Haz clic en una sala para filtrar la matriz de ejercicios inferior o entra directamente a su vista."
          right={
            <div className="flex items-center gap-3 text-[11px] text-ink-faint">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-ok" /> Dominado
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-warn" /> Practicando
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-accent" /> Estudiando
              </span>
            </div>
          }
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PALACE_ROOMS.map((room) => {
            const stat = model.levelStats.find((entry) => entry.level === room.nivel) ?? {
              level: room.nivel,
              total: 0,
              mastered: 0,
              practicing: 0,
              studying: 0,
              notStarted: 0,
              pct: 0,
            }
            return (
              <RoomProgressCard
                key={room.id}
                room={room}
                stat={stat}
                active={levelFilter === room.nivel}
                onSelect={() => handleRoomCardClick(room.nivel)}
              />
            )
          })}
        </div>
      </section>

      {/* ── 4. MATRIZ INTERACTIVA DE 56 EJERCICIOS ─────────────────────────── */}
      <section ref={matrixSectionRef} className="scroll-mt-6">
        <SectionHeading
          eyebrow="Catálogo completo"
          title={`Matriz de los ${allExercises.length} ejercicios`}
          description="Filtra por sala, estado o nombre. Pulsa el badge de estado para actualizar tu dominio al vuelo."
        />

        <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5 shadow-card">
          {/* Búsqueda + Tabs de habitación */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar ejercicio, regla o personaje (ej: ft_split, bits, flood_fill)…"
                className="w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLevelFilter('todos')}
                className={clsx(
                  'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                  levelFilter === 'todos'
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                )}
              >
                Todos
              </button>
              {PALACE_ROOMS.map((room) => {
                const active = levelFilter === room.nivel
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setLevelFilter((cur) => (cur === room.nivel ? 'todos' : room.nivel))}
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                    )}
                  >
                    <span>{room.nombre}</span>
                    <span className="font-mono text-[10px] opacity-80">N{room.nivel}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Pills de estado con conteos en vivo */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStatusFilter('todos')}
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                  statusFilter === 'todos'
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper text-ink-soft hover:border-line-strong'
                )}
              >
                <span>Todos</span>
                <span className="font-mono text-[10.5px] tabular-nums opacity-80">
                  {model.totalExercises}
                </span>
              </button>

              {(['dominado', 'practicando', 'estudiando', 'no_iniciado']).map((key) => {
                const meta = STATUS_META[key]
                const active = statusFilter === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter((cur) => (cur === key ? 'todos' : key))}
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                      active
                        ? meta.pillActive
                        : 'border-line bg-paper text-ink-soft hover:border-line-strong'
                    )}
                  >
                    {!active && <span className={clsx('h-1.5 w-1.5 rounded-full', meta.dot)} />}
                    <span>{meta.label}</span>
                    <span className="font-mono text-[10.5px] tabular-nums opacity-80">
                      {model.statusCounts[key]}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-faint">
              <span className="font-mono tabular-nums">
                {filteredExercises.length}/{allExercises.length}
              </span>
              {hasMatrixFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setLevelFilter('todos')
                    setStatusFilter('todos')
                    setSearchQuery('')
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-1 text-[11px] font-semibold text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                >
                  <X size={11} /> Limpiar
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredExercises.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              No hay ejercicios que coincidan con esos filtros
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Prueba otra búsqueda o restablece los filtros de sala y estado.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredExercises.map((exercise) => (
              <ExerciseTile
                key={exercise.id}
                exercise={exercise}
                progress={ejercicios[exercise.id]}
                onCycleStatus={marcarEstado}
                onSelectForNote={handleSelectForNote}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── 5. PUNTOS DÉBILES & REPASOS PENDIENTES ─────────────────────────── */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Puntos débiles */}
        <div>
          <SectionHeading
            eyebrow="Prioridad de ataque"
            title="Puntos débiles"
            description="Top 5 ejercicios con más fallos registrados en práctica y exámenes."
          />

          <div className="space-y-2.5">
            {model.weakSpots.length > 0 ? (
              model.weakSpots.map((exercise) => {
                const room = PALACE_ROOM_BY_LEVEL[exercise.nivel]
                return (
                  <div
                    key={exercise.id}
                    className="rounded-xl border border-err/25 bg-surface p-3.5 shadow-card"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <MnemonicAvatar
                          exerciseId={exercise.id}
                          emoji={exercise.emoji}
                          alt={exercise.nombre}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm font-bold text-ink">
                            {exercise.nombre}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="text-ink-faint">
                              N{exercise.nivel} · {room?.nombre}
                            </span>
                            <span className="rounded-md bg-err-soft px-1.5 py-0.5 font-mono font-semibold text-err tabular-nums">
                              {exercise.failedCount} {exercise.failedCount === 1 ? 'fallo' : 'fallos'}
                            </span>
                            <span className="rounded-md bg-sunk px-1.5 py-0.5 font-mono text-ink-soft tabular-nums">
                              {exercise.attempts} {exercise.attempts === 1 ? 'intento' : 'intentos'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Link
                          to={`/practicar/${exercise.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                        >
                          <Play size={11} /> Practicar
                        </Link>
                        <Link
                          to={`/ejercicio/${exercise.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
                        >
                          <BookOpen size={11} /> Repasar teoría
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center">
                <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ok-soft text-ok">
                  <CheckCircle2 size={20} />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-ink">Sin puntos débiles detectados</p>
                <p className="mt-1 text-xs text-ink-soft">
                  Cuando falles tests en práctica o simulacros aparecerán aquí para atacarlos primero.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Repasos pendientes (Repetición espaciada) */}
        <div>
          <SectionHeading
            eyebrow="Repetición espaciada"
            title={`Repasos pendientes (${model.dueReviews.length})`}
            description="Ejercicios cuya próxima fecha de repaso ya venció."
          />

          <div className="space-y-2.5">
            {model.dueReviews.length > 0 ? (
              model.dueReviews.slice(0, 6).map((item) => {
                const statusMeta = getStatusMeta(item.progress?.estado)
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-line bg-surface p-3.5 shadow-card"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <MnemonicAvatar
                          exerciseId={item.id}
                          emoji={item.emoji}
                          alt={item.nombre}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm font-bold text-ink">
                            {item.nombre}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded-md bg-warn-soft px-1.5 py-0.5 font-mono font-semibold text-warn">
                              {item.overdueDays === 0 ? 'Vence hoy' : `Hace ${item.overdueDays}d`}
                            </span>
                            <span
                              className={clsx(
                                'rounded-md border px-1.5 py-0.5 text-[10px] font-semibold',
                                statusMeta.badge
                              )}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Link
                          to={`/practicar/${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-paper transition-opacity hover:opacity-90"
                        >
                          <RotateCcw size={11} /> Repasar ahora
                        </Link>
                        <Link
                          to={`/ejercicio/${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
                        >
                          Teoría
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center">
                <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <CalendarDays size={20} />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-ink">Estás al día con tus repasos</p>
                <p className="mt-1 text-xs text-ink-soft">
                  Al practicar ejercicios se programan intervalos automáticos (1, 3, 7, 14 y 30 días).
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 6. HISTORIAL INTERACTIVO DE EXÁMENES ───────────────────────────── */}
      <ExamHistorySection rows={model.examHistory} stats={model.examStats} />

      {/* ── 7. NOTAS PERSONALES STUDIO ─────────────────────────────────────── */}
      <section ref={notesSectionRef} className="scroll-mt-6">
        <SectionHeading
          eyebrow="Cuaderno persistente"
          title="Estudio de notas personales"
          description="Guarda trampas de Moulinette, reglas rápidas y cambia el estado de cualquier ejercicio."
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[310px_1fr]">
          {/* Columna izquierda: selector buscable */}
          <div className="flex flex-col rounded-xl border border-line bg-surface p-3.5 shadow-card">
            <div className="flex items-center gap-1 rounded-lg border border-line bg-paper p-0.5">
              <button
                type="button"
                onClick={() => setNotesMode('todos')}
                className={clsx(
                  'flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  notesMode === 'todos'
                    ? 'bg-ink text-paper'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                Todos ({allExercises.length})
              </button>
              <button
                type="button"
                onClick={() => setNotesMode('con_notas')}
                className={clsx(
                  'flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  notesMode === 'con_notas'
                    ? 'bg-accent text-white'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                Con notas ({model.notesCount})
              </button>
            </div>

            <div className="relative mt-2.5">
              <Search
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="search"
                value={notesSearch}
                onChange={(e) => setNotesSearch(e.target.value)}
                placeholder="Filtrar ejercicios o texto…"
                className="w-full rounded-lg border border-line bg-paper py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              />
            </div>

            <div className="mt-2.5 max-h-80 space-y-1 overflow-y-auto pr-1">
              {notesExerciseList.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-faint">
                  {notesMode === 'con_notas'
                    ? 'Aún no has escrito notas en ningún ejercicio.'
                    : 'Sin resultados para ese filtro.'}
                </p>
              ) : (
                notesExerciseList.map((ex) => {
                  const prog = ejercicios[ex.id]
                  const statusMeta = getStatusMeta(prog?.estado)
                  const active = selectedExercise?.id === ex.id
                  const hasNote = Boolean(prog?.notas?.trim())

                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSelectedExerciseId(ex.id)
                        setJustSavedAt(null)
                      }}
                      className={clsx(
                        'flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                        active
                          ? 'border-accent bg-accent-soft/50 text-ink'
                          : 'border-transparent hover:border-line hover:bg-paper text-ink-soft'
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={clsx('h-2 w-2 shrink-0 rounded-full', statusMeta.dot)} />
                        <span className="truncate font-mono text-xs font-semibold text-ink">
                          {ex.nombre}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {hasNote && <PencilLine size={11} className="text-accent" />}
                        <span className="font-mono text-[10px] text-ink-faint">N{ex.nivel}</span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* Columna derecha: editor + estado rápido + enlaces */}
          <div className="flex flex-col justify-between rounded-xl border border-line bg-surface p-4 shadow-card sm:p-5">
            {selectedExercise ? (
              <>
                <div className="space-y-3.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <MnemonicAvatar
                        exerciseId={selectedExercise.id}
                        emoji={selectedExercise.emoji}
                        alt={selectedExercise.nombre}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-mono text-base font-bold text-ink">
                          {selectedExercise.nombre}
                        </p>
                        <p className="text-xs text-ink-faint">
                          Nivel {selectedExercise.nivel} · {selectedRoom?.nombre ?? ''}
                          {selectedProgress?.ultimaVez
                            ? ` · Últ. actividad: ${formatShortDate(selectedProgress.ultimaVez)}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <Link
                        to={`/ejercicio/${selectedExercise.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk"
                      >
                        <BookOpen size={12} /> Estudiar
                      </Link>
                      <Link
                        to={`/practicar/${selectedExercise.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                      >
                        <Play size={12} /> Practicar
                      </Link>
                    </div>
                  </div>

                  {/* Selector rápido de estado */}
                  <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-paper p-2">
                    <span className="px-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                      Estado:
                    </span>
                    {STATUS_ORDER.map((estadoKey) => {
                      const meta = STATUS_META[estadoKey]
                      const active = selectedStatus === estadoKey
                      return (
                        <button
                          key={estadoKey}
                          type="button"
                          onClick={() => marcarEstado(selectedExercise.id, estadoKey)}
                          className={clsx(
                            'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                            active
                              ? meta.pillActive
                              : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                          )}
                        >
                          {!active && <span className={clsx('h-1.5 w-1.5 rounded-full', meta.dot)} />}
                          {meta.label}
                        </button>
                      )
                    })}
                  </div>

                  {/* Textarea */}
                  <textarea
                    value={selectedNote}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    rows={8}
                    placeholder="Apunta aquí tus recordatorios, casos límite, trampas de Moulinette y reglas rápidas…"
                    className="w-full resize-y rounded-xl border border-line bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                  />
                </div>

                {/* Pie del editor */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs text-ink-faint">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-medium text-ok">
                      <Check size={13} />
                      {justSavedAt
                        ? 'Guardado automáticamente · cambios guardados'
                        : 'Guardado automáticamente'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {selectedNote.length} caracteres
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!selectedNote.length}
                    onClick={() => handleNoteChange('')}
                    className={clsx(
                      'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors',
                      selectedNote.length
                        ? 'border-line bg-paper text-err hover:border-err/30 hover:bg-err-soft'
                        : 'cursor-not-allowed border-line/60 bg-sunk text-ink-faint opacity-60'
                    )}
                  >
                    <Trash2 size={12} /> Limpiar nota
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-soft">Selecciona un ejercicio para editar sus notas.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
