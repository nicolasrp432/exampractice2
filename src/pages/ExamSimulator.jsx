import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Editor from '@/components/editor/EditorDeCodigo'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock3,
  Code2,
  Eye,
  FileText,
  Flag,
  FlaskConical,
  History,
  Lightbulb,
  Loader2,
  Lock,
  LogOut,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Sparkles,
  StickyNote,
  Terminal,
  Trophy,
  WrapText,
  X,
  XCircle,
} from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { cargarEjercicios } from '@/data/cargarEjercicio'
import { personaDe } from '@/data/exercisePersonas'
import SubjectViewer from '@/components/exercise/SubjectViewer'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import RoomIcon, { PALACE_ROOM_BY_LEVEL } from '@/components/palace/RoomIcon'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { compileAndRun, subscribeWasmCompilerStatus, getWasmCompilerStatus, preloadWasmCompilerIfNeeded } from '@/utils/compiler'
import { buildFullCode, testHarnesses } from '@/utils/testHarnesses'
import { getDiff } from '@/utils/simulators/index'
import {
  EXAM_DURATIONS,
  EXAM_PRESETS,
  buildExamPlan,
  buildRemainingResults,
  calculateExamGrade,
  formatExamTime,
  getExamNavigationItems,
  isCodeModifiedFromPlaceholder,
  summarizeExamResults,
} from '@/utils/exam'
import { useProgressStore } from '@/store/progressStore'
import { useSettingsStore } from '@/store/settingsStore'
import { getPlaceholder } from '@/utils/placeholder'

/* ─── Utilidades locales ───────────────────────────────────────────────────── */

function useDocumentTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof document === 'undefined') return 'light'
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    if (typeof document === 'undefined') return
    const sync = () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  return theme
}

function countLines(text) {
  if (!text) return 0
  return text.split('\n').length
}

function getDiagnosticScope(exercise, code, lineNumber) {
  if (!exercise || !Number.isInteger(lineNumber)) return 'código compilado'
  if (exercise.tipoEntrega !== 'funcion') return 'tu código'
  const harness = testHarnesses[exercise.id]
  if (!harness) return 'tu código'

  const headerLines = countLines(harness.header)
  const userLines = countLines(code)
  const userStart = headerLines + 1
  const userEnd = headerLines + userLines
  const mainStart = userEnd + 1

  if (lineNumber >= userStart && lineNumber <= userEnd) return 'tu código'
  if (lineNumber >= mainStart) return 'el harness de prueba'
  return 'la cabecera del harness'
}

function buildCodeExcerpt(source, lineNumber, radius = 2) {
  if (!source || !Number.isInteger(lineNumber) || lineNumber < 1) return []
  const lines = source.split('\n')
  const start = Math.max(1, lineNumber - radius)
  const end = Math.min(lines.length, lineNumber + radius)

  return Array.from({ length: end - start + 1 }, (_, index) => {
    const currentLine = start + index
    return {
      number: currentLine,
      text: lines[currentLine - 1] ?? '',
      active: currentLine === lineNumber,
    }
  })
}

function formatShortDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function fireSuccessConfetti() {
  if (typeof window === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  import('canvas-confetti')
    .then(({ default: confetti }) => {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#2f7d4f', '#2563eb', '#e8a027', '#5cb57d'],
      })
    })
    .catch(() => {})
}

function initTestsForExercise(exercise) {
  return (exercise?.tests || []).map((t) => ({
    ...t,
    status: 'pending',
    output: null,
    diff: null,
    stderr: '',
    exitCode: null,
    signal: null,
    isTimeout: false,
  }))
}

/* ─── Barra superior compartida (Config & Summary) ─────────────────────────── */

function ExamTopBar({ rightExtra = null }) {
  const navItems = getExamNavigationItems()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk sm:text-sm"
          >
            <ArrowLeft size={15} />
            <span>Volver al inicio</span>
          </Link>
        </div>

        <nav aria-label="Navegación rápida" className="hidden items-center gap-1.5 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-line hover:bg-sunk hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {rightExtra}
          <ThemeToggle />
        </div>
      </div>

      {/* Nav pills móviles */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-t border-line/70 px-4 py-2 scrollbar-none md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="shrink-0 rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-soft hover:bg-sunk hover:text-ink"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  )
}

/* ─── Pantalla 1: Configuración del examen ─────────────────────────────────── */

function ExamConfig({ config, onChange, onStart, arrancando = false }) {
  const examenes = useProgressStore((s) => s.examenes)

  const countsByLevel = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 }
    for (const ex of catalogo) {
      if (counts[ex.nivel] !== undefined) counts[ex.nivel] += 1
    }
    return counts
  }, [])

  const activePresetId = useMemo(() => {
    return (
      EXAM_PRESETS.find(
        (preset) =>
          preset.durationMinutes === config.durationMinutes &&
          preset.showHints === config.showHints &&
          preset.strictMoulinette === config.strictMoulinette &&
          preset.levels.length === config.levels.length &&
          preset.levels.every((lvl, i) => config.levels[i] === lvl)
      )?.id ?? null
    )
  }, [config])

  const applyPreset = (preset) => {
    onChange({
      ...config,
      levels: [...preset.levels],
      durationMinutes: preset.durationMinutes,
      showHints: preset.showHints,
      strictMoulinette: preset.strictMoulinette,
    })
  }

  const toggleLevel = (level) => {
    const exists = config.levels.includes(level)
    const nextLevels = exists
      ? config.levels.filter((n) => n !== level)
      : [...config.levels, level].sort((a, b) => a - b)
    onChange({ ...config, levels: nextLevels })
  }

  const pointsPerExercise = config.levels.length > 0 ? Math.round(100 / config.levels.length) : 0

  return (
    <div className="min-h-screen bg-paper text-ink">
      <ExamTopBar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Cabecera principal */}
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Terminal size={17} />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent-ink">
                  Simulador Exam Rank 02
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
                Examen de simulación 42
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
                Un ejercicio aleatorio por cada nivel elegido, compilación real en C con{' '}
                <code className="rounded bg-sunk px-1.5 py-0.5 font-mono text-xs text-ink">
                  gcc
                </code>
                , evaluación tipo <code className="rounded bg-sunk px-1.5 py-0.5 font-mono text-xs text-ink">grademe</code>{' '}
                y puntuación oficial de 0 a 100. Puedes pausar o salir cuando necesites.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-1 rounded-xl border border-line bg-sunk px-4 py-3 sm:items-end">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Configuración actual
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-ink">
                {config.levels.length} {config.levels.length === 1 ? 'ejercicio' : 'ejercicios'} ·{' '}
                {config.durationMinutes >= 60 ? `${config.durationMinutes / 60}h` : `${config.durationMinutes}m`}
              </span>
              <span className="text-xs text-ink-soft">
                {pointsPerExercise > 0 ? `${pointsPerExercise} pts / ejercicio` : 'Elige al menos 1 nivel'}
              </span>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Columna izquierda: Configuración */}
          <div className="space-y-5">
            {/* Presets rápidos */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-ink">Presets rápidos</h2>
                  <p className="text-xs text-ink-faint">Elige un formato listo para empezar en un clic.</p>
                </div>
                <Sparkles size={15} className="text-accent" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {EXAM_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      aria-pressed={active}
                      className={clsx(
                        'group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all',
                        active
                          ? 'border-accent bg-accent-soft/55 shadow-sm'
                          : 'border-line bg-paper hover:border-line-strong hover:bg-sunk/60'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-ink">{preset.label}</span>
                        <span
                          className={clsx(
                            'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                            active
                              ? 'border-accent-line bg-accent text-white'
                              : 'border-line bg-surface text-ink-faint'
                          )}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-ink-soft">{preset.subtitle}</p>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Niveles con RoomIcon */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-ink">Niveles incluidos</h2>
                  <p className="text-xs text-ink-faint">
                    Se sortea un ejercicio real por cada habitación seleccionada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      levels: config.levels.length === 4 ? [1, 2] : [1, 2, 3, 4],
                    })
                  }
                  className="text-xs font-semibold text-accent-ink hover:underline"
                >
                  {config.levels.length === 4 ? 'Solo básicos (1–2)' : 'Seleccionar todos'}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[1, 2, 3, 4].map((level) => {
                  const room = PALACE_ROOM_BY_LEVEL[level]
                  const selected = config.levels.includes(level)
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => toggleLevel(level)}
                      aria-pressed={selected}
                      className={clsx(
                        'flex items-center gap-3 rounded-xl border p-3 text-left transition-all',
                        selected
                          ? 'border-accent bg-accent-soft/40'
                          : 'border-line bg-paper opacity-75 hover:border-line-strong hover:opacity-100'
                      )}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface">
                        <RoomIcon nivel={level} size={30} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-ink">
                            Nivel {level} · {room?.nombre}
                          </span>
                          {selected ? (
                            <CheckCircle2 size={16} className="shrink-0 text-accent" />
                          ) : (
                            <Circle size={16} className="shrink-0 text-ink-faint" />
                          )}
                        </div>
                        <p className="truncate text-[11px] text-ink-soft">{room?.desc}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                          {countsByLevel[level]} ejercicios en el banco
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Duración y Opciones */}
            <section className="grid gap-4 rounded-2xl border border-line bg-surface p-5 shadow-soft sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-ink">Duración del temporizador</h2>
                <p className="mt-0.5 text-xs text-ink-faint">El examen oficial de 42 dura 3 horas.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EXAM_DURATIONS.map((duration) => {
                    const active = config.durationMinutes === duration.value
                    return (
                      <button
                        key={duration.value}
                        type="button"
                        onClick={() => onChange({ ...config, durationMinutes: duration.value })}
                        className={clsx(
                          'rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors',
                          active
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                        )}
                      >
                        {duration.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-bold text-ink">Reglas del simulacro</h2>

                {/* Toggle Pistas */}
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3.5 py-2.5 transition-colors hover:border-line-strong">
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Lightbulb size={14} className="text-warn" />
                      Activar pestaña de pistas
                    </span>
                    <span className="block text-[11px] text-ink-faint">
                      Regla rápida, trampas y método Campayo progresivos
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.showHints}
                    onChange={(e) => onChange({ ...config, showHints: e.target.checked })}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>

                {/* Toggle Strict Moulinette */}
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3.5 py-2.5 transition-colors hover:border-line-strong">
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <ShieldCheck size={14} className="text-ok" />
                      Modo estricto 42
                    </span>
                    <span className="block font-mono text-[10.5px] text-ink-faint">
                      -Wall -Wextra -Werror
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.strictMoulinette}
                    onChange={(e) => onChange({ ...config, strictMoulinette: e.target.checked })}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>
              </div>
            </section>

            {/* CTA Empezar */}
            <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-accent-line bg-accent-soft/45 p-4 sm:flex-row sm:items-center">
              <div className="text-xs text-ink-soft">
                <p className="font-semibold text-ink">
                  {config.levels.length === 0
                    ? 'Selecciona al menos un nivel para empezar.'
                    : `Listo para evaluar ${config.levels.length} ${config.levels.length === 1 ? 'ejercicio' : 'ejercicios'} en ${config.durationMinutes >= 60 ? `${config.durationMinutes / 60} h` : `${config.durationMinutes} min`}.`}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-faint">
                  Atajo en el editor: <kbd className="rounded border border-line bg-surface px-1 font-mono text-[10px]">⌘/Ctrl + Enter</kbd> para compilar y probar.
                </p>
              </div>

              <button
                type="button"
                onClick={onStart}
                disabled={config.levels.length === 0 || arrancando}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-accent-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {arrancando ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Preparando ejercicios…
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    Comenzar examen
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Columna derecha: Últimos exámenes + Guía */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-accent" />
                  <h2 className="text-sm font-bold text-ink">Últimos exámenes</h2>
                </div>
                <Link to="/progreso" className="text-[11px] font-semibold text-accent-ink hover:underline">
                  Ver todo →
                </Link>
              </div>

              {examenes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-paper p-4 text-center">
                  <p className="text-xs font-semibold text-ink-soft">Sin simulacros todavía</p>
                  <p className="mt-1 text-[11px] text-ink-faint">
                    Tus resultados y notas 42 aparecerán aquí al terminar un examen.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {examenes.slice(0, 5).map((ex, idx) => {
                    const grade = typeof ex.grade42 === 'number' ? ex.grade42 : ex.scorePct ?? 0
                    const passedAll = (ex.failedExercises?.length ?? 0) === 0 && (ex.totalExercises ?? 0) > 0
                    return (
                      <div
                        key={ex.timestamp || idx}
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {formatShortDate(ex.timestamp)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-faint">
                            Nv. {(ex.levels || []).join(', ') || '—'} · {formatExamTime(ex.totalSeconds ?? 0)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span
                            className={clsx(
                              'inline-block rounded-md px-2 py-0.5 font-mono text-xs font-bold',
                              passedAll || grade >= 75
                                ? 'bg-ok-soft text-ok'
                                : grade >= 50
                                ? 'bg-warn-soft text-warn'
                                : 'bg-err-soft text-err'
                            )}
                          >
                            {typeof ex.grade42 === 'number' ? `${ex.grade42}/100` : `${ex.scorePct ?? 0}%`}
                          </span>
                          <p className="mt-0.5 text-[10px] text-ink-faint">
                            {ex.failedExercises?.length
                              ? `${ex.failedExercises.length} fallido${ex.failedExercises.length > 1 ? 's' : ''}`
                              : 'Sin fallos'}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft space-y-3">
              <h2 className="text-sm font-bold text-ink">Flujo oficial Exam Rank 02</h2>
              <ul className="space-y-2.5 text-xs leading-relaxed text-ink-soft">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunk font-mono text-[10px] font-bold text-ink">
                    1
                  </span>
                  <span>
                    Lee el <strong className="text-ink">subject</strong> y escribe tu código C respetando las funciones permitidas.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunk font-mono text-[10px] font-bold text-ink">
                    2
                  </span>
                  <span>
                    Usa <strong className="text-ink">Probar (Moulinette)</strong> para compilar y ver diffs exactos byte a byte.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunk font-mono text-[10px] font-bold text-ink">
                    3
                  </span>
                  <span>
                    Pulsa <strong className="text-ink">Entregar (grademe)</strong> para evaluar el ejercicio, sumar nota 42 y avanzar.
                  </span>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

/* ─── Componentes del examen activo ────────────────────────────────────────── */

function ExamDiffView({ got, expected }) {
  if (got === undefined && expected === undefined) return null
  const renderStr = (s) => {
    if (s === undefined || s === null) {
      return <span className="italic text-ink-faint">EOF</span>
    }
    if (s.length === 0) {
      return <span className="italic text-ink-faint">(vacío)</span>
    }
    return s.split('').map((c, i) => {
      if (c === '\n') return <span key={i} className="text-accent">↵</span>
      if (c === '\t') return <span key={i} className="text-warn">⇥</span>
      if (c === ' ') return <span key={i} className="bg-err-soft text-err">·</span>
      return <span key={i}>{c}</span>
    })
  }

  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-line bg-paper font-mono text-[11px]">
      <div className="border-b border-line bg-ok-soft/50 px-2.5 py-1.5 text-ink">
        <span className="mr-1.5 font-semibold text-ok">Esperado:</span>
        <span className="break-all">{renderStr(expected)}</span>
      </div>
      <div className="bg-err-soft/50 px-2.5 py-1.5 text-ink">
        <span className="mr-1.5 font-semibold text-err">Obtenido:</span>
        <span className="break-all">{renderStr(got)}</span>
      </div>
    </div>
  )
}

function ExamTestRow({ test, index }) {
  const [open, setOpen] = useState(false)
  const isPending = test.status === 'pending'
  const isPassed = test.status === 'passed'
  const isFailed = test.status === 'failed'
  const isSimulated = test.status === 'simulated'

  return (
    <div
      className={clsx(
        'rounded-xl border transition-colors',
        isPassed
          ? 'border-ok/35 bg-ok-soft/60'
          : isFailed
          ? 'border-err/40 bg-err-soft/60'
          : isSimulated
          ? 'border-warn/40 bg-warn-soft/60'
          : 'border-line bg-paper'
      )}
    >
      <button
        type="button"
        onClick={() => !isPending && setOpen((o) => !o)}
        className={clsx(
          'flex w-full items-center gap-2.5 px-3 py-2.5 text-left',
          isPending ? 'cursor-default' : 'cursor-pointer'
        )}
      >
        <span className="shrink-0">
          {isPassed ? (
            <CheckCircle2 size={16} className="text-ok" />
          ) : isFailed ? (
            <XCircle size={16} className="text-err" />
          ) : isSimulated ? (
            <FlaskConical size={16} className="text-warn" />
          ) : (
            <Circle size={16} className="text-ink-faint" />
          )}
        </span>

        <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
          <span className="mr-1.5 font-mono text-[11px] text-ink-faint">#{index + 1}</span>
          {test.descripcion || test.id}
        </span>

        {isSimulated && (
          <span className="shrink-0 rounded-full border border-warn/30 bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warn">
            offline
          </span>
        )}

        {!isPending && (isFailed || isSimulated) && (
          <span className="shrink-0 text-ink-faint">
            {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && !isPending && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden px-3 pb-3"
          >
            <div className="text-[11px] text-ink-soft">
              Args:{' '}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10.5px] text-ink">
                {test.entrada?.length
                  ? test.entrada.map((a) => JSON.stringify(String(a))).join(' ')
                  : '(sin argumentos)'}
              </code>
            </div>

            {test.isTimeout && (
              <p className="mt-1.5 text-[11px] font-semibold text-err">
                Tiempo límite excedido (posible bucle infinito).
              </p>
            )}

            {test.signal && (
              <p className="mt-1.5 font-mono text-[11px] text-err">
                Señal de terminación: {test.signal} {test.signal === 11 ? '(SIGSEGV / Segfault)' : ''}
              </p>
            )}

            {test.diff && (
              <p className="mt-1.5 font-mono text-[11px] text-warn">
                Primer byte distinto en posición {test.diff.position}: esperado {test.diff.expected}, obtenido {test.diff.got}
              </p>
            )}

            {isFailed && <ExamDiffView got={test.output} expected={test.salida} />}

            {isSimulated && (
              <p className="mt-1.5 text-[11px] text-warn">
                Sin compilador activo: salida generada por el simulador de referencia (no evalúa tu código C).
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ExamCompileErrorBanner({ error, diagnostics = [], source = '', userCode = '', exercise, onDismiss }) {
  if (!error) return null
  const primary = diagnostics[0]
  const excerpt = buildCodeExcerpt(source, primary?.line)
  const scope = getDiagnosticScope(exercise, userCode, primary?.line)

  return (
    <div className="rounded-xl border border-err/40 bg-err-soft p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 font-bold text-err">
          <AlertTriangle size={14} className="shrink-0" />
          <span>Error de compilación / ejecución</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-0.5 text-err/70 hover:bg-surface/60 hover:text-err"
          aria-label="Cerrar error"
        >
          <X size={13} />
        </button>
      </div>

      {primary ? (
        <div className="mt-2 rounded-lg border border-err/25 bg-surface p-2.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <span className="font-bold text-err">
              Línea {primary.line}
              {primary.column ? `, col ${primary.column}` : ''}
            </span>
            <span className="text-ink-faint">·</span>
            <span className="text-ink-soft">{scope}</span>
          </div>
          {excerpt.length > 0 && (
            <div className="space-y-0.5 overflow-x-auto font-mono text-[11px] leading-5">
              {excerpt.map((line) => (
                <div
                  key={line.number}
                  className={clsx(
                    'grid grid-cols-[2.5rem_1fr] gap-2 rounded px-1.5',
                    line.active ? 'bg-err-soft font-semibold text-err' : 'text-ink-faint'
                  )}
                >
                  <span className="select-none text-right">{line.number}</span>
                  <span className="whitespace-pre">{line.text || ' '}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 font-mono text-[11px] text-err">{primary.message}</p>
        </div>
      ) : null}

      <details className="mt-2" open={!primary}>
        <summary className="cursor-pointer select-none text-[11px] font-semibold text-err/80">
          Salida completa del compilador
        </summary>
        <pre className="mt-1.5 max-h-36 overflow-auto whitespace-pre-wrap rounded-lg bg-code-bg p-2.5 font-mono text-[11px] leading-relaxed text-code-ink">
          {error}
        </pre>
      </details>
    </div>
  )
}

function ExamHintsPanel({ exercise }) {
  const [revealedStep, setRevealedStep] = useState(0)

  // Reset al cambiar de ejercicio
  useEffect(() => {
    setRevealedStep(0)
  }, [exercise?.id])

  if (!exercise) return null
  const persona = personaDe(exercise.id)
  const trampas = exercise.trampas || []
  const campayo = exercise.campayoMetodo
  const formula = exercise.formulaClave

  const steps = [
    {
      level: 1,
      title: 'Nivel 1 · Regla rápida y Palacio',
      subtitle: 'La idea clave en 3 segundos + personaje mnemotécnico',
      render: () => (
        <div className="space-y-3">
          {persona.regla && (
            <div className="rounded-lg border border-accent-line bg-accent-soft/50 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-accent-ink">Regla rápida</p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-ink">{persona.regla}</p>
            </div>
          )}

          {exercise.palacio && (
            <div className="flex items-start gap-3 rounded-lg border border-line bg-paper p-3">
              <MnemonicAvatar
                exerciseId={exercise.id}
                emoji={exercise.palacio.emoji || exercise.emoji}
                alt={exercise.palacio.personaje || exercise.nombre}
                size="md"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-bold text-ink">{exercise.palacio.personaje}</p>
                <p className="text-[11px] capitalize text-ink-faint">
                  {exercise.palacio.habitacion}
                  {exercise.palacio.mueble ? ` · ${exercise.palacio.mueble}` : ''}
                </p>
                <p className="whitespace-pre-line text-xs leading-relaxed text-ink-soft">
                  {exercise.palacio.historia}
                </p>
                {exercise.palacio.anclas?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {exercise.palacio.anclas.map((a, i) => (
                      <span
                        key={i}
                        className="rounded border border-line bg-sunk px-1.5 py-0.5 font-mono text-[10.5px] text-ink"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      level: 2,
      title: 'Nivel 2 · Trampas frecuentes',
      subtitle: `${trampas.length || 0} errores clásicos que tumban la Moulinette`,
      render: () =>
        trampas.length > 0 ? (
          <div className="space-y-2.5">
            {trampas.map((trampa, idx) => (
              <div key={idx} className="rounded-lg border border-line bg-paper p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-ink">{trampa.titulo}</p>
                  <span
                    className={clsx(
                      'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase',
                      trampa.severidad === 'mortal'
                        ? 'bg-err-soft text-err'
                        : 'bg-warn-soft text-warn'
                    )}
                  >
                    {trampa.severidad || 'aviso'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-soft">{trampa.descripcion}</p>
                {trampa.codigoBien && (
                  <pre className="overflow-x-auto rounded-lg bg-code-bg p-2 font-mono text-[11px] text-code-ink">
                    {trampa.codigoBien}
                  </pre>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-faint">No hay trampas registradas para este ejercicio.</p>
        ),
    },
    {
      level: 3,
      title: 'Nivel 3 · Método Campayo y pseudocódigo',
      subtitle: 'Lógica paso a paso y datos puros para desbloquearte',
      render: () => (
        <div className="space-y-3">
          {campayo?.feynman && (
            <div className="rounded-lg border border-line bg-paper p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-faint">
                La lógica en palabras simples
              </p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink">
                {campayo.feynman}
              </p>
            </div>
          )}

          {formula?.formula && (
            <div className="rounded-lg border border-line bg-code-bg p-3 font-mono text-[11px] text-code-ink">
              <p className="mb-1 text-[10px] uppercase tracking-wide text-code-faint">Fórmula clave</p>
              <p className="whitespace-pre-wrap">{formula.formula}</p>
            </div>
          )}

          {campayo?.datosPuros?.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-faint">
                Piezas clave del pseudocódigo
              </p>
              {campayo.datosPuros.map((dato, idx) => (
                <div key={idx} className="rounded-lg border border-line bg-paper px-2.5 py-2">
                  <code className="block break-words font-mono text-[11px] font-semibold text-accent-ink">
                    {dato.elemento}
                  </code>
                  {dato.nota && <p className="mt-0.5 text-[11px] text-ink-soft">{dato.nota}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-warn/30 bg-warn-soft/50 px-3 py-2 text-xs text-warn">
        Desbloquea las pistas progresivamente solo si te quedas atascado.
      </div>

      {steps.map((step) => {
        const unlocked = revealedStep >= step.level
        const canUnlock = revealedStep === step.level - 1
        return (
          <div key={step.level} className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink">{step.title}</p>
                <p className="text-[11px] text-ink-faint">{step.subtitle}</p>
              </div>
              {unlocked ? (
                <span className="shrink-0 rounded-full bg-ok-soft px-2 py-0.5 text-[10px] font-semibold text-ok">
                  Visible
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canUnlock}
                  onClick={() => setRevealedStep(step.level)}
                  className={clsx(
                    'inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                    canUnlock
                      ? 'bg-accent text-white hover:bg-accent-hover'
                      : 'cursor-not-allowed border border-line bg-sunk text-ink-faint'
                  )}
                >
                  {canUnlock ? <Eye size={12} /> : <Lock size={12} />}
                  <span>{canUnlock ? 'Revelar' : 'Bloqueada'}</span>
                </button>
              )}
            </div>
            {unlocked && <div className="border-t border-line bg-sunk/40 p-3">{step.render()}</div>}
          </div>
        )
      })}
    </div>
  )
}

function ExitConfirmModal({ open, pendingTarget, onContinue, onFinishAndSave, onExitWithoutSaving }) {
  const navItems = getExamNavigationItems()
  const targetLabel =
    pendingTarget && pendingTarget !== '/'
      ? navItems.find((i) => i.to === pendingTarget)?.label || pendingTarget
      : 'Inicio'

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exam-exit-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onContinue}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-pop"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warn-soft text-warn">
                  <LogOut size={18} />
                </span>
                <div>
                  <h2 id="exam-exit-modal-title" className="text-base font-bold text-ink">
                    Salir del examen
                  </h2>
                  <p className="text-xs text-ink-soft">
                    El cronómetro está pausado mientras decides.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onContinue}
                className="rounded-lg p-1 text-ink-faint hover:bg-sunk hover:text-ink"
                aria-label="Cerrar diálogo"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              {pendingTarget
                ? `Vas a salir hacia "${targetLabel}". ¿Cómo quieres cerrar esta sesión?`
                : '¿Quieres seguir con el examen, guardar tus resultados actuales o salir sin guardar?'}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
              >
                <Play size={15} />
                Seguir en el examen
              </button>

              <button
                type="button"
                onClick={onFinishAndSave}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk"
              >
                <Flag size={15} />
                Terminar y guardar resultado
              </button>

              <button
                type="button"
                onClick={onExitWithoutSaving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-err/35 bg-err-soft/70 px-4 py-2.5 text-sm font-semibold text-err transition-colors hover:bg-err-soft"
              >
                <LogOut size={15} />
                Salir sin guardar{pendingTarget ? ` (ir a ${targetLabel})` : ''}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ─── Pantalla 2: Examen Activo ────────────────────────────────────────────── */

function ExamActive({
  session,
  config,
  timeLeftSeconds,
  paused,
  onTogglePause,
  onRequestExit,
  onCodeChange,
  onResetCode,
  onRunTests,
  onSubmitGradeMe,
  onConfirmOfflineSubmit,
  onRetryAfterFailure,
  onAdvanceNext,
  onSkip,
  onDismissCompileError,
  exitModalOpen,
  pendingNavTarget,
  onContinueExam,
  onFinishAndSave,
  onExitWithoutSaving,
}) {
  const editorTheme = useDocumentTheme() === 'dark' ? 'vs-dark' : 'vs'
  const [leftTab, setLeftTab] = useState('enunciado') // 'enunciado' | 'pistas' | 'notas'
  const [fontSize, setFontSize] = useState(13)
  const [wordWrap, setWordWrap] = useState('off')
  const [wasmStatus, setWasmStatus] = useState(() => getWasmCompilerStatus())
  useEffect(() => subscribeWasmCompilerStatus(setWasmStatus), [])
  useEffect(() => {
    const t = setTimeout(() => { preloadWasmCompilerIfNeeded() }, 600)
    return () => clearTimeout(t)
  }, [])
  const runHandlerRef = useRef(onRunTests)
  runHandlerRef.current = onRunTests

  const current = session.currentExercise
  const noteValue = useProgressStore((s) => (current ? s.ejercicios[current.id]?.notas ?? '' : ''))
  const actualizarNotas = useProgressStore((s) => s.actualizarNotas)

  // Volver a pestaña Enunciado al cambiar de ejercicio
  useEffect(() => {
    setLeftTab('enunciado')
  }, [current?.id])

  // Si las pistas están desactivadas, asegurar que no quede en 'pistas'
  useEffect(() => {
    if (!config.showHints && leftTab === 'pistas') {
      setLeftTab('enunciado')
    }
  }, [config.showHints, leftTab])

  const totalExercises = session.plan.exercises.length
  const effectiveResultsForScore = useMemo(() => {
    if (session.verdict?.type === 'success' && current) {
      const alreadyRecorded = session.results.some((r) => r.id === current.id)
      if (!alreadyRecorded) {
        return [...session.results, { id: current.id, passed: true }]
      }
    }
    return session.results
  }, [session.results, session.verdict, current])

  const grade = calculateExamGrade(effectiveResultsForScore, totalExercises)
  const timeProgress = session.totalSeconds > 0 ? Math.max(0, timeLeftSeconds / session.totalSeconds) : 0
  const navItems = getExamNavigationItems()

  const passedTestsCount = session.tests.filter((t) => t.status === 'passed').length
  const totalTestsCount = session.tests.length
  const isLastExercise = session.index >= totalExercises - 1
  const expectedFileName = current?.archivosEsperados?.[0] || `${current?.id || 'solution'}.c`

  const handleEditorMount = useCallback((editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runHandlerRef.current?.()
    })
  }, [])

  const resultById = useMemo(() => {
    return Object.fromEntries(session.results.map((r) => [r.id, r]))
  }, [session.results])

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-paper text-ink">
      {/* Barra superior del examen */}
      <header className="shrink-0 border-b border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Izquierda: Salir + nav rápida */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestExit('/')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-err/40 hover:bg-err-soft hover:text-err"
            >
              <LogOut size={14} />
              <span>Salir</span>
            </button>

            <nav aria-label="Navegación durante el examen" className="hidden items-center gap-1 xl:flex">
              {navItems.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => onRequestExit(item.to)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Centro: Nota 42 + Temporizador + Pausar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Progreso de nota 42 */}
            <div className="hidden items-center gap-2 rounded-lg border border-line bg-sunk px-2.5 py-1 sm:flex">
              <span className="text-[10px] font-bold uppercase tracking-wide text-ink-faint">Nota 42</span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-paper">
                <motion.div
                  className="h-full rounded-full bg-ok"
                  animate={{ width: `${grade.score}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-ink">
                {grade.score}/100
              </span>
            </div>

            {/* Cronómetro */}
            <div
              className={clsx(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-sm font-bold tabular-nums transition-colors',
                paused || exitModalOpen
                  ? 'border-accent-line bg-accent-soft text-accent-ink'
                  : timeLeftSeconds < 300
                  ? 'animate-pulse border-err/50 bg-err-soft text-err'
                  : timeLeftSeconds < 600
                  ? 'border-warn/40 bg-warn-soft text-warn'
                  : 'border-line bg-sunk text-ink'
              )}
              title="Tiempo restante"
            >
              <Clock3 size={14} />
              <span>{formatExamTime(timeLeftSeconds)}</span>
            </div>

            {/* Botón Pausar / Reanudar */}
            <button
              type="button"
              onClick={onTogglePause}
              className={clsx(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                paused
                  ? 'border-accent bg-accent text-white hover:bg-accent-hover'
                  : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-sunk hover:text-ink'
              )}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              <span className="hidden sm:inline">{paused ? 'Reanudar' : 'Pausar'}</span>
            </button>
          </div>

          {/* Derecha: Tema + Terminar */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onRequestExit(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk"
            >
              <Flag size={13} />
              <span className="hidden sm:inline">Terminar</span>
            </button>
          </div>
        </div>

        {/* Barra fina de tiempo */}
        <div className="h-1 w-full bg-sunk">
          <motion.div
            className={clsx(
              'h-full transition-colors',
              timeLeftSeconds < 300 ? 'bg-err' : timeLeftSeconds < 600 ? 'bg-warn' : 'bg-accent'
            )}
            animate={{ width: `${timeProgress * 100}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>

        {/* Stepper horizontal de ejercicios */}
        <div className="flex items-center justify-between gap-3 border-t border-line/70 bg-surface/80 px-3 py-2 sm:px-5">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {session.plan.exercises.map((ex, idx) => {
              const rec = resultById[ex.id]
              const isCurrent = idx === session.index
              const isPassed = rec?.passed || (isCurrent && session.verdict?.type === 'success')
              const isSkipped = rec?.status === 'skipped'
              const isFailed = rec && !rec.passed && !isSkipped
              const isPending = !rec && !isCurrent

              return (
                <div
                  key={ex.id}
                  className={clsx(
                    'flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1 text-xs transition-all',
                    isPassed
                      ? 'border-ok/40 bg-ok-soft text-ok'
                      : isSkipped
                      ? 'border-warn/40 bg-warn-soft text-warn'
                      : isFailed
                      ? 'border-err/40 bg-err-soft text-err'
                      : isCurrent
                      ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                      : 'border-line bg-sunk/70 text-ink-faint'
                  )}
                >
                  <RoomIcon nivel={ex.nivel} size={18} />
                  <span className="font-mono text-[11px]">
                    {isPending ? `Nivel ${ex.nivel}` : ex.nombre}
                  </span>
                  {isPassed ? (
                    <CheckCircle2 size={13} className="shrink-0" />
                  ) : isSkipped ? (
                    <SkipForward size={13} className="shrink-0" />
                  ) : isFailed ? (
                    <XCircle size={13} className="shrink-0" />
                  ) : isCurrent ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  ) : (
                    <Lock size={11} className="shrink-0 opacity-60" />
                  )}
                </div>
              )
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2 text-[11px] text-ink-faint md:flex">
            <span className="font-mono tabular-nums">
              Ejercicio {Math.min(session.index + 1, totalExercises)}/{totalExercises}
            </span>
            {config.strictMoulinette && (
              <span className="rounded border border-line bg-sunk px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
                -Wall -Wextra -Werror
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Área principal de trabajo */}
      <main className="relative min-h-0 flex-1 overflow-y-auto p-3 sm:p-4 lg:overflow-hidden">
        <div className="grid gap-3.5 lg:h-full lg:grid-cols-[380px_1fr] xl:grid-cols-[390px_1fr]">
          {/* Panel izquierdo: Enunciado / Pistas / Notas */}
          <section className="flex min-h-[340px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:min-h-0">
            {/* Cabecera del ejercicio actual */}
            {current && (
              <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <MnemonicAvatar
                    exerciseId={current.id}
                    emoji={current.emoji || current.palacio?.emoji}
                    alt={current.nombre}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-bold text-ink">{current.nombre}</p>
                    <p className="flex items-center gap-1.5 text-[11px] text-ink-faint">
                      <span>Nivel {current.nivel}</span>
                      <span>·</span>
                      <span className="capitalize">{current.dificultad}</span>
                      {session.attempts > 0 && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-ink-soft">
                            {session.attempts} {session.attempts === 1 ? 'intento' : 'intentos'}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-line bg-sunk px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-soft">
                  +{grade.pointsPerExercise} pts
                </span>
              </div>
            )}

            {/* Selector de pestañas */}
            <div className="flex items-center gap-1 border-b border-line bg-sunk/50 px-3 py-1.5">
              <button
                type="button"
                onClick={() => setLeftTab('enunciado')}
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  leftTab === 'enunciado'
                    ? 'bg-surface text-ink shadow-xs ring-1 ring-line'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                <FileText size={13} />
                Enunciado
              </button>

              {config.showHints ? (
                <button
                  type="button"
                  onClick={() => setLeftTab('pistas')}
                  className={clsx(
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                    leftTab === 'pistas'
                      ? 'bg-surface text-ink shadow-xs ring-1 ring-line'
                      : 'text-ink-soft hover:text-ink'
                  )}
                >
                  <Lightbulb size={13} className="text-warn" />
                  Pistas
                </button>
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-ink-faint"
                  title="Sin pistas en este modo de examen"
                >
                  <Lock size={11} />
                  Sin pistas
                </span>
              )}

              <button
                type="button"
                onClick={() => setLeftTab('notas')}
                className={clsx(
                  'ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  leftTab === 'notas'
                    ? 'bg-surface text-ink shadow-xs ring-1 ring-line'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                <StickyNote size={13} />
                Notas
              </button>
            </div>

            {/* Contenido scrollable */}
            <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-4">
              {leftTab === 'enunciado' && current && (
                <SubjectViewer
                  exercise={current}
                  exerciseId={current.id}
                  subject={current.subject}
                  subjectEs={current.subjectEs}
                  funcionesPermitidas={current.funcionesPermitidas}
                  archivosEsperados={current.archivosEsperados}
                />
              )}

              {leftTab === 'pistas' && config.showHints && current && (
                <ExamHintsPanel exercise={current} />
              )}

              {leftTab === 'notas' && current && (
                <div className="flex h-full flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">Borrador personal · {current.nombre}</span>
                    <span className="text-[11px] text-ink-faint">Guardado automático</span>
                  </div>
                  <textarea
                    value={noteValue}
                    onChange={(e) => actualizarNotas(current.id, e.target.value)}
                    placeholder="Apunta aquí casos límite, prototipos, lógica o trampas que quieras recordar…"
                    rows={12}
                    className="min-h-[220px] flex-1 resize-none rounded-xl border border-line bg-paper p-3 text-xs leading-relaxed text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Zona derecha: Editor + Moulinette */}
          <div className="flex min-h-0 min-w-0 flex-col gap-3.5 xl:grid xl:grid-cols-[1fr_360px]">
            {/* Editor C + Barra de acciones */}
            <section className="flex min-h-[380px] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:min-h-0">
              {/* Toolbar del editor */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/60 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Code2 size={14} className="shrink-0 text-accent" />
                  <span className="truncate font-mono text-xs font-bold text-ink">
                    {expectedFileName}
                  </span>
                  <span className="hidden rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-faint sm:inline">
                    {current?.tipoEntrega === 'funcion' ? 'función' : 'programa'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex items-center rounded-lg border border-line bg-surface p-0.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.max(11, s - 1))}
                      className="rounded px-1.5 py-0.5 text-ink-soft hover:bg-sunk hover:text-ink"
                      title="Reducir fuente"
                    >
                      A-
                    </button>
                    <span className="px-1 text-[10px] text-ink-faint">{fontSize}</span>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                      className="rounded px-1.5 py-0.5 text-ink-soft hover:bg-sunk hover:text-ink"
                      title="Aumentar fuente"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWordWrap((w) => (w === 'on' ? 'off' : 'on'))}
                    className={clsx(
                      'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors',
                      wordWrap === 'on'
                        ? 'border-accent bg-accent-soft text-accent-ink'
                        : 'border-line bg-surface text-ink-soft hover:text-ink'
                    )}
                    title="Alternar ajuste de línea"
                  >
                    <WrapText size={12} />
                    <span className="hidden sm:inline">Wrap</span>
                  </button>

                  <button
                    type="button"
                    onClick={onResetCode}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
                    title="Restaurar plantilla inicial"
                  >
                    <RotateCcw size={12} />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>
              </div>

              {/* Monaco Editor */}
              <div className="relative min-h-[260px] flex-1">
                <Editor
                  height="100%"
                  language="c"
                  theme={editorTheme}
                  value={session.code}
                  onChange={(val) => onCodeChange(val ?? '')}
                  onMount={handleEditorMount}
                  options={{
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize,
                    wordWrap,
                    tabSize: 4,
                    insertSpaces: false,
                    automaticLayout: true,
                    fontLigatures: false,
                    padding: { top: 12, bottom: 12 },
                  }}
                />
              </div>

              {/* Barra inferior de acciones */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-sunk/60 px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onRunTests}
                    disabled={session.isRunning}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-bold text-ink transition-all hover:bg-sunk active:scale-[0.98] disabled:opacity-50"
                  >
                    {session.isRunning ? (
                      <Loader2 size={14} className="animate-spin text-accent" />
                    ) : (
                      <Play size={14} className="text-accent" />
                    )}
                    <span>Probar (Moulinette)</span>
                    <kbd className="hidden rounded border border-line bg-sunk px-1 font-mono text-[10px] font-normal text-ink-faint sm:inline">
                      ⌘↵
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={onSubmitGradeMe}
                    disabled={session.isRunning}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50"
                  >
                    {session.isRunning ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    <span>Entregar (grademe)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onSkip}
                  disabled={session.isRunning}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50"
                >
                  <SkipForward size={14} />
                  <span>Saltar</span>
                </button>
              </div>
            </section>

            {/* Panel derecho: Moulinette, Errores y Veredicto */}
            <aside className="flex min-h-[260px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:max-h-[42vh] xl:max-h-none xl:min-h-0">
              <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink">
                    <Trophy size={14} className="text-accent" />
                    Moulinette
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-faint">
                    {session.isRunning && wasmStatus.state === 'downloading'
                      ? `Descargando compilador Clang… ${wasmStatus.percent}% (solo la primera vez)`
                      : session.isRunning
                      ? 'Compilando y ejecutando tests…'
                      : session.compileMode === 'local'
                      ? 'Compilador local GCC'
                      : session.compileMode === 'wasm'
                      ? 'Compilador Clang en navegador (WASM)'
                      : session.compileMode === 'judge0'
                      ? 'Compilador remoto Judge0 (GCC)'
                      : session.compileMode === 'wandbox'
                      ? 'Compilador remoto Wandbox'
                      : session.compileMode === 'mock'
                      ? 'Modo offline (sin compilador)'
                      : 'Pulsa Probar o Entregar para compilar'}
                  </p>
                </div>

                <span
                  className={clsx(
                    'rounded-lg border px-2 py-0.5 font-mono text-xs font-bold tabular-nums',
                    totalTestsCount > 0 && passedTestsCount === totalTestsCount && !session.unverifiedRun
                      ? 'border-ok/40 bg-ok-soft text-ok'
                      : 'border-line bg-sunk text-ink-soft'
                  )}
                >
                  {passedTestsCount}/{totalTestsCount}
                </span>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
                {/* Banner de veredicto grademe */}
                <AnimatePresence mode="wait">
                  {session.verdict && (
                    <motion.div
                      key={`${session.verdict.type}-${session.attempts}`}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className={clsx(
                        'rounded-xl border p-3.5',
                        session.verdict.type === 'success'
                          ? 'border-ok/45 bg-ok-soft'
                          : session.verdict.type === 'offline_confirm'
                          ? 'border-warn/45 bg-warn-soft'
                          : 'border-err/45 bg-err-soft'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={clsx(
                            'font-mono text-xs font-black tracking-wider',
                            session.verdict.type === 'success'
                              ? 'text-ok'
                              : session.verdict.type === 'offline_confirm'
                              ? 'text-warn'
                              : 'text-err'
                          )}
                        >
                          {session.verdict.type === 'success'
                            ? '>> SUCCESS <<'
                            : session.verdict.type === 'offline_confirm'
                            ? '>> MODO OFFLINE <<'
                            : `>> FAILURE << · Intento #${session.attempts}`}
                        </span>
                        {session.verdict.type === 'success' && (
                          <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-bold text-ok">
                            +{grade.pointsPerExercise} pts
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-ink">
                        {session.verdict.message}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {session.verdict.type === 'success' && (
                          <button
                            type="button"
                            onClick={onAdvanceNext}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ok px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                          >
                            <span>{isLastExercise ? 'Ver resumen final' : 'Siguiente ejercicio'}</span>
                            <ArrowRight size={14} />
                          </button>
                        )}

                        {session.verdict.type === 'failure' && (
                          <>
                            <button
                              type="button"
                              onClick={onRetryAfterFailure}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface px-3 py-2 text-xs font-bold text-ink ring-1 ring-line hover:bg-sunk"
                            >
                              <RefreshCw size={13} />
                              Reintentar
                            </button>
                            <button
                              type="button"
                              onClick={onSkip}
                              className="inline-flex items-center justify-center gap-1 rounded-lg border border-err/30 bg-surface/70 px-3 py-2 text-xs font-semibold text-err hover:bg-surface"
                            >
                              <SkipForward size={13} />
                              Saltar
                            </button>
                          </>
                        )}

                        {session.verdict.type === 'offline_confirm' && (
                          <>
                            <button
                              type="button"
                              onClick={onConfirmOfflineSubmit}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-warn px-3 py-2 text-xs font-bold text-white hover:opacity-90"
                            >
                              <CheckCircle2 size={13} />
                              Confirmar auto-verificación
                            </button>
                            <button
                              type="button"
                              onClick={onRunTests}
                              className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-sunk"
                            >
                              Reintentar GCC
                            </button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Banner modo offline */}
                {session.unverifiedRun && !session.verdict && (
                  <div className="rounded-xl border border-warn/40 bg-warn-soft p-3 text-xs text-warn">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert size={14} />
                      <span>Modo offline (sin compilador)</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-ink-soft">
                      No se pudo conectar con GCC local ni remoto. Los tests muestran la salida de referencia sin ejecutar tu C.
                    </p>
                  </div>
                )}

                {/* Banner de error de compilación */}
                <ExamCompileErrorBanner
                  error={session.compileError}
                  diagnostics={session.compileDiagnostics}
                  source={session.compileSource}
                  userCode={session.compileUserCode}
                  exercise={current}
                  onDismiss={onDismissCompileError}
                />

                {/* Lista de tests */}
                <div className="space-y-2">
                  {session.tests.map((test, index) => (
                    <ExamTestRow key={test.id || index} test={test} index={index} />
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Overlay de Pausa */}
        <AnimatePresence>
          {paused && !exitModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-paper/92 p-4 backdrop-blur-md"
            >
              <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 text-center shadow-pop">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Pause size={22} />
                </div>
                <h2 className="mt-3 text-lg font-bold text-ink">Examen en pausa</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  El temporizador se ha detenido en{' '}
                  <span className="font-mono font-bold text-ink">{formatExamTime(timeLeftSeconds)}</span>.
                  Tu código y progreso están seguros.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={onTogglePause}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                  >
                    <Play size={15} />
                    Reanudar examen
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestExit('/')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft hover:bg-sunk hover:text-ink"
                  >
                    <LogOut size={14} />
                    Salir del examen
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal de confirmación de salida */}
      <ExitConfirmModal
        open={exitModalOpen}
        pendingTarget={pendingNavTarget}
        onContinue={onContinueExam}
        onFinishAndSave={onFinishAndSave}
        onExitWithoutSaving={onExitWithoutSaving}
      />
    </div>
  )
}

/* ─── Pantalla 3: Resumen del Examen ───────────────────────────────────────── */

function ScoreRing({ score }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference
  const toneClass =
    score >= 75 ? 'stroke-ok text-ok' : score >= 50 ? 'stroke-warn text-warn' : 'stroke-err text-err'

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 128 128" className="h-36 w-36 -rotate-90">
        <circle cx="64" cy="64" r={radius} className="fill-none stroke-sunk" strokeWidth="10" />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          className={clsx('fill-none', toneClass)}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-mono text-3xl font-black tabular-nums text-ink">{score}</div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">/ 100 pts</div>
      </div>
    </div>
  )
}

function SummaryExerciseRow({ item }) {
  const [showCode, setShowCode] = useState(false)
  const statusBadge = item.passed
    ? { label: item.selfVerified ? 'Aprobado (offline)' : 'Aprobado', cls: 'border-ok/40 bg-ok-soft text-ok' }
    : item.status === 'skipped'
    ? { label: 'Saltado', cls: 'border-warn/40 bg-warn-soft text-warn' }
    : { label: 'Fallido', cls: 'border-err/40 bg-err-soft text-err' }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <MnemonicAvatar exerciseId={item.id} emoji={item.emoji} alt={item.nombre} size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-ink">{item.nombre}</span>
              <span className={clsx('rounded-full border px-2 py-0.5 text-[10px] font-bold', statusBadge.cls)}>
                {statusBadge.label}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <RoomIcon nivel={item.nivel} size={16} />
                Nivel {item.nivel}
              </span>
              <span className="font-mono">
                Tests: {item.passedTests ?? 0}/{item.totalTests ?? 0}
              </span>
              <span>
                {item.attempts ?? 0} {(item.attempts ?? 0) === 1 ? 'intento' : 'intentos'}
              </span>
              <span className="font-mono">{formatExamTime(item.elapsedSeconds ?? 0)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {item.code && (
            <button
              type="button"
              onClick={() => setShowCode((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:border-line-strong hover:text-ink"
            >
              <Code2 size={13} />
              <span>{showCode ? 'Ocultar código' : 'Ver código'}</span>
            </button>
          )}
          <Link
            to={`/practicar/${item.id}`}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-accent-hover"
          >
            <Play size={12} />
            Practicar
          </Link>
          <Link
            to={`/ejercicio/${item.id}`}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-line-strong hover:bg-sunk"
          >
            <BookOpen size={12} />
            Estudiar
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {showCode && item.code && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line"
          >
            <pre className="max-h-72 overflow-auto bg-code-bg p-4 font-mono text-xs leading-relaxed text-code-ink">
              {item.code}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ExamSummary({ summary, onPracticeFirstFailed, onRepeat, onProgress, onHome }) {
  const grade = typeof summary.grade42 === 'number' ? summary.grade42 : summary.scorePct ?? 0
  const hasFailed = summary.failedExercises.length > 0
  const passedCount = summary.passedExercises ?? summary.totalExercises - summary.failedExercises.length

  const verdictLabel =
    grade === 100
      ? 'EXAM RANK 02 SUPERADO'
      : grade >= 75
      ? 'MUY CERCA DEL 100/100'
      : grade >= 50
      ? 'BUEN AVANCE · REFUERZA LOS FALLOS'
      : 'SESIÓN DE DIAGNÓSTICO COMPLETADA'

  return (
    <div className="min-h-screen bg-paper text-ink">
      <ExamTopBar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Tarjeta principal con anillo de puntuación */}
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-7">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <ScoreRing score={grade} />

            <div className="flex-1 text-center sm:text-left">
              <span
                className={clsx(
                  'inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em]',
                  grade === 100
                    ? 'border-ok/40 bg-ok-soft text-ok'
                    : grade >= 50
                    ? 'border-warn/40 bg-warn-soft text-warn'
                    : 'border-err/40 bg-err-soft text-err'
                )}
              >
                {verdictLabel}
              </span>
              <h1 className="mt-2 text-2xl font-black tracking-tight text-ink sm:text-3xl">
                Resumen del examen
              </h1>
              <p className="mt-1 text-sm text-ink-soft">
                Aprobaste <strong className="text-ink">{passedCount}</strong> de{' '}
                <strong className="text-ink">{summary.totalExercises}</strong> ejercicios en{' '}
                <strong className="font-mono text-ink">{formatExamTime(summary.totalSeconds)}</strong>.
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                <button
                  type="button"
                  onClick={onPracticeFirstFailed}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-accent-hover sm:text-sm"
                >
                  <Play size={14} />
                  {hasFailed
                    ? `Practicar primer fallido (${summary.failedExercises[0]})`
                    : 'Ver mi progreso'}
                </button>
                <button
                  type="button"
                  onClick={onRepeat}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk sm:text-sm"
                >
                  <RefreshCw size={14} />
                  Repetir examen
                </button>
                <button
                  type="button"
                  onClick={onProgress}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink sm:text-sm"
                >
                  Ver progreso
                </button>
                <button
                  type="button"
                  onClick={onHome}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink sm:text-sm"
                >
                  Volver al inicio
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryStat
              label="Nota 42"
              value={`${grade}/100`}
              hint={`${passedCount}/${summary.totalExercises} aprobados`}
            />
            <SummaryStat
              label="Tests pasados"
              value={`${summary.scorePct}%`}
              hint={`${summary.testsPassed}/${summary.testsTotal} casos`}
            />
            <SummaryStat
              label="Fallidos / Saltados"
              value={summary.failedExercises.length}
              hint={hasFailed ? 'Listos para repasar' : '¡Examen limpio!'}
            />
            <SummaryStat
              label="Tiempo empleado"
              value={formatExamTime(summary.totalSeconds)}
              hint={`Límite: ${summary.durationMinutes >= 60 ? `${summary.durationMinutes / 60}h` : `${summary.durationMinutes}m`}`}
            />
          </div>
        </section>

        {/* Desglose por ejercicio */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Desglose por ejercicio</h2>
            <span className="text-xs text-ink-faint">
              {summary.details?.length || 0} ejercicios evaluados
            </span>
          </div>

          <div className="space-y-3">
            {(summary.details || []).map((item) => (
              <SummaryExerciseRow key={item.id} item={item} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function SummaryStat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-line bg-paper p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-1.5 font-mono text-xl font-black tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-ink-soft">{hint}</p>}
    </div>
  )
}

/* ─── Componente raíz: ExamSimulator ───────────────────────────────────────── */

export default function ExamSimulator() {
  const navigate = useNavigate()
  const strictPreference = useSettingsStore((s) => s.strictMoulinette)
  const guardarExamen = useProgressStore((s) => s.guardarExamen)

  const [config, setConfig] = useState(() => ({
    levels: [1, 2, 3, 4],
    durationMinutes: 30,
    showHints: false,
    strictMoulinette: strictPreference ?? true,
  }))
  const [status, setStatus] = useState('config') // 'config' | 'active' | 'summary'
  const [session, setSession] = useState(null)
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exitModalOpen, setExitModalOpen] = useState(false)
  const [pendingNavTarget, setPendingNavTarget] = useState(null)
  const [summary, setSummary] = useState(null)
  const [arrancando, setArrancando] = useState(false)

  // Refs para evitar recrear intervalos y evitar cierres obsoletos en async/timer
  const sessionRef = useRef(null)
  const configRef = useRef(config)
  const timeLeftRef = useRef(timeLeftSeconds)
  const runIdRef = useRef(0)
  const finishedRef = useRef(false)

  sessionRef.current = session
  configRef.current = config
  timeLeftRef.current = timeLeftSeconds

  const finishExam = useCallback(
    (explicitResults = null) => {
      if (finishedRef.current) return
      const cur = sessionRef.current
      if (!cur) return
      finishedRef.current = true
      runIdRef.current += 1

      const cfg = configRef.current
      const elapsedExamSeconds = Math.max(0, cur.totalSeconds - timeLeftRef.current)

      let baseResults = explicitResults ? [...explicitResults] : [...cur.results]

      // Si el ejercicio actual ya se aprobó (esperando clic en Siguiente), conservarlo
      if (!explicitResults && cur.currentExercise && cur.verdict?.type === 'success') {
        const exists = baseResults.some((r) => r.id === cur.currentExercise.id)
        if (!exists) {
          const passedTests = cur.tests.filter((t) => t.status === 'passed').length
          baseResults.push({
            id: cur.currentExercise.id,
            nombre: cur.currentExercise.nombre,
            nivel: cur.currentExercise.nivel,
            emoji: cur.currentExercise.emoji || cur.currentExercise.palacio?.emoji || '✨',
            passedTests: cur.verdict.selfVerified ? cur.tests.length : passedTests,
            totalTests: cur.tests.length,
            elapsedSeconds: Math.max(1, elapsedExamSeconds - (cur.exerciseStartedAtElapsed ?? 0)),
            attempts: Math.max(1, cur.attempts),
            passed: true,
            selfVerified: Boolean(cur.verdict.selfVerified),
            status: 'completed',
            code: cur.code,
          })
        }
      } else if (!explicitResults && cur.currentExercise) {
        // Si estaba a medias en el ejercicio actual con intentos/código, preservar sus métricas parciales
        const exists = baseResults.some((r) => r.id === cur.currentExercise.id)
        if (!exists && (cur.attempts > 0 || cur.tests.some((t) => t.status !== 'pending'))) {
          const passedTests = cur.tests.filter((t) => t.status === 'passed').length
          baseResults.push({
            id: cur.currentExercise.id,
            nombre: cur.currentExercise.nombre,
            nivel: cur.currentExercise.nivel,
            emoji: cur.currentExercise.emoji || cur.currentExercise.palacio?.emoji || '✨',
            passedTests,
            totalTests: cur.tests.length,
            elapsedSeconds: Math.max(1, elapsedExamSeconds - (cur.exerciseStartedAtElapsed ?? 0)),
            attempts: cur.attempts,
            passed: false,
            status: 'skipped',
            code: cur.code,
          })
        }
      }

      const fullResults = buildRemainingResults(cur.plan.exercises, baseResults)
      const computed = summarizeExamResults(fullResults)

      const storedPayload = {
        timestamp: new Date().toISOString(),
        levels: cfg.levels,
        durationMinutes: cfg.durationMinutes,
        showHints: cfg.showHints,
        strictMoulinette: cfg.strictMoulinette,
        ...computed,
        totalSeconds: elapsedExamSeconds,
      }

      guardarExamen(storedPayload)
      setExitModalOpen(false)
      setPaused(false)
      setSummary({
        ...storedPayload,
        details: fullResults,
      })
      setStatus('summary')
    },
    [guardarExamen]
  )

  const finishExamRef = useRef(finishExam)
  finishExamRef.current = finishExam

  const startExam = async () => {
    if (arrancando || config.levels.length === 0) return
    setArrancando(true)
    try {
      const plan = buildExamPlan(catalogo, config.levels, Math.random, config.durationMinutes)
      const completos = (await cargarEjercicios(plan.exercises.map((e) => e.id))).filter(Boolean)
      if (completos.length === 0) {
        setArrancando(false)
        return
      }
      const planCompleto = { ...plan, exercises: completos, totalExercises: completos.length }
      const initialExercise = planCompleto.exercises[0]
      const totalSeconds = config.durationMinutes * 60

      finishedRef.current = false
      runIdRef.current += 1
      setSummary(null)
      setPaused(false)
      setExitModalOpen(false)
      setPendingNavTarget(null)
      setTimeLeftSeconds(totalSeconds)
      setSession({
        plan: planCompleto,
        index: 0,
        currentExercise: initialExercise,
        code: getPlaceholder(initialExercise),
        tests: initTestsForExercise(initialExercise),
        isRunning: false,
        compileError: null,
        compileDiagnostics: [],
        compileSource: '',
        compileUserCode: '',
        compileMode: null,
        unverifiedRun: false,
        lastTestedCode: null,
        attempts: 0,
        verdict: null,
        exerciseStartedAtElapsed: 0,
        results: [],
        totalSeconds,
      })
      setStatus('active')
    } finally {
      setArrancando(false)
    }
  }

  /* ─── Ejecución real de tests con GCC / Judge0 / Wandbox ──────────────── */
  const runMoulinetteTests = useCallback(async () => {
    const cur = sessionRef.current
    const exercise = cur?.currentExercise
    if (!cur || !exercise || cur.isRunning) return null

    const runId = ++runIdRef.current
    const codeSnapshot = cur.code
    const strict = configRef.current.strictMoulinette
    const fullCode = buildFullCode(exercise.id, exercise.tipoEntrega, codeSnapshot)

    setSession((prev) =>
      prev
        ? {
            ...prev,
            isRunning: true,
            compileError: null,
            compileDiagnostics: [],
            compileSource: fullCode,
            compileUserCode: codeSnapshot,
            unverifiedRun: false,
            verdict: null,
            tests: initTestsForExercise(exercise),
          }
        : prev
    )

    const updatedTests = initTestsForExercise(exercise)
    let compileError = null
    let compileDiagnostics = []
    let compileMode = null
    let anyUnverified = false
    let passedAll = updatedTests.length > 0

    for (let i = 0; i < exercise.tests.length; i += 1) {
      if (runIdRef.current !== runId) return null
      const test = exercise.tests[i]

      let result
      try {
        result = await compileAndRun(fullCode, test.entrada, exercise.id, {
          strictMoulinette: strict,
          compilerOptionRaw: strict ? '-Wall\n-Wextra\n-Werror' : '',
        })
      } catch (err) {
        if (runIdRef.current !== runId) return null
        compileError = `Error de red: ${err.message}`
        passedAll = false
        for (let j = i; j < updatedTests.length; j += 1) {
          updatedTests[j] = { ...updatedTests[j], status: 'failed', output: '', diff: null }
        }
        break
      }

      if (runIdRef.current !== runId) return null

      if (result?.mode) compileMode = result.mode

      if (result.compileError) {
        compileError = result.compileError
        compileDiagnostics = result.compileDiagnostics || []
        passedAll = false
        for (let j = i; j < updatedTests.length; j += 1) {
          updatedTests[j] = { ...updatedTests[j], status: 'failed', output: '', diff: null }
        }
        setSession((prev) =>
          prev
            ? {
                ...prev,
                compileError,
                compileDiagnostics,
                compileMode,
                tests: [...updatedTests],
              }
            : prev
        )
        break
      }

      const verified = result.verified !== false
      const matches = result.stdout === test.salida
      const passed = verified && matches
      if (!passed) passedAll = false
      if (!verified) anyUnverified = true

      updatedTests[i] = {
        ...updatedTests[i],
        status: !verified ? 'simulated' : passed ? 'passed' : 'failed',
        output: result.stdout,
        diff: matches ? null : getDiff(result.stdout, test.salida),
        stderr: result.stderr ?? '',
        exitCode: result.exitCode ?? null,
        signal: result.signal ?? null,
        isTimeout: Boolean(result.isTimeout),
      }

      setSession((prev) =>
        prev
          ? {
              ...prev,
              compileMode,
              unverifiedRun: anyUnverified,
              tests: [...updatedTests],
            }
          : prev
      )
    }

    if (runIdRef.current !== runId) return null

    const passedCount = updatedTests.filter((t) => t.status === 'passed').length

    setSession((prev) =>
      prev
        ? {
            ...prev,
            isRunning: false,
            compileError,
            compileDiagnostics,
            compileMode,
            unverifiedRun: anyUnverified,
            lastTestedCode: codeSnapshot,
            tests: [...updatedTests],
          }
        : prev
    )

    return {
      tests: updatedTests,
      passedCount,
      totalCount: updatedTests.length,
      passedAll: !compileError && !anyUnverified && passedAll,
      compileError,
      unverifiedRun: anyUnverified,
      codeSnapshot,
    }
  }, [])

  /* ─── Entregar ejercicio (grademe) ────────────────────────────────────── */
  const handleSubmitGradeMe = useCallback(async () => {
    const cur = sessionRef.current
    const exercise = cur?.currentExercise
    if (!cur || !exercise || cur.isRunning) return

    // Si ya tiene resultados frescos verificados para este mismo código, reutilizar; si no, compilar ahora
    const hasFreshVerifiedRun =
      cur.lastTestedCode === cur.code &&
      !cur.unverifiedRun &&
      cur.tests.some((t) => t.status !== 'pending')

    let runSummary
    if (hasFreshVerifiedRun) {
      const passedCount = cur.tests.filter((t) => t.status === 'passed').length
      runSummary = {
        tests: cur.tests,
        passedCount,
        totalCount: cur.tests.length,
        passedAll: !cur.compileError && cur.tests.length > 0 && passedCount === cur.tests.length,
        compileError: cur.compileError,
        unverifiedRun: cur.unverifiedRun,
        codeSnapshot: cur.code,
      }
    } else {
      runSummary = await runMoulinetteTests()
      if (!runSummary) return
    }

    // Guardia de modo offline (sin compilador real)
    if (runSummary.unverifiedRun) {
      const modified = isCodeModifiedFromPlaceholder(runSummary.codeSnapshot, getPlaceholder(exercise))
      if (!modified) {
        setSession((prev) =>
          prev
            ? {
                ...prev,
                attempts: prev.attempts + 1,
                verdict: {
                  type: 'failure',
                  message:
                    'Modo offline (sin compilador): aún no has modificado la plantilla inicial. Escribe tu implementación en C antes de entregar.',
                },
              }
            : prev
        )
        return
      }

      setSession((prev) =>
        prev
          ? {
              ...prev,
              verdict: {
                type: 'offline_confirm',
                message:
                  'Sin compilador disponible en este momento. Detectamos tu código C modificado: confirma si quieres registrarlo como auto-verificado o reintenta conectar con GCC.',
              },
            }
          : prev
      )
      return
    }

    const passed = runSummary.passedAll
    useProgressStore.getState().registrarIntento(exercise.id, passed)

    if (passed) {
      fireSuccessConfetti()
      setSession((prev) =>
        prev
          ? {
              ...prev,
              attempts: prev.attempts + 1,
              verdict: {
                type: 'success',
                selfVerified: false,
                message: `Todos los tests pasaron (${runSummary.passedCount}/${runSummary.totalCount}). ¡Bien hecho!`,
              },
            }
          : prev
      )
    } else {
      setSession((prev) =>
        prev
          ? {
              ...prev,
              attempts: prev.attempts + 1,
              verdict: {
                type: 'failure',
                message: runSummary.compileError
                  ? 'El código no compila con las normas activas. Revisa el error arriba y vuelve a intentarlo.'
                  : `Pasaron ${runSummary.passedCount} de ${runSummary.totalCount} tests. Revisa los diffs y reintenta.`,
              },
            }
          : prev
      )
    }
  }, [runMoulinetteTests])

  const handleConfirmOfflineSubmit = useCallback(() => {
    const cur = sessionRef.current
    const exercise = cur?.currentExercise
    if (!cur || !exercise) return

    useProgressStore.getState().registrarIntento(exercise.id, true)
    fireSuccessConfetti()
    setSession((prev) =>
      prev
        ? {
            ...prev,
            attempts: prev.attempts + 1,
            verdict: {
              type: 'success',
              selfVerified: true,
              message:
                'Entrega registrada en modo offline (auto-verificado). Cuando tengas conexión, repítelo con compilador real.',
            },
          }
        : prev
    )
  }, [])

  const advanceWithRecord = useCallback(
    (resultEntry) => {
      const cur = sessionRef.current
      if (!cur) return

      runIdRef.current += 1
      const nextResults = [...cur.results, resultEntry]
      const nextIndex = cur.index + 1

      if (nextIndex >= cur.plan.exercises.length) {
        finishExam(nextResults)
        return
      }

      const nextExercise = cur.plan.exercises[nextIndex]
      const elapsedNow = Math.max(0, cur.totalSeconds - timeLeftRef.current)

      setSession({
        ...cur,
        index: nextIndex,
        currentExercise: nextExercise,
        code: getPlaceholder(nextExercise),
        tests: initTestsForExercise(nextExercise),
        isRunning: false,
        compileError: null,
        compileDiagnostics: [],
        compileSource: '',
        compileUserCode: '',
        unverifiedRun: false,
        lastTestedCode: null,
        attempts: 0,
        verdict: null,
        exerciseStartedAtElapsed: elapsedNow,
        results: nextResults,
      })
    },
    [finishExam]
  )

  const handleAdvanceNext = useCallback(() => {
    const cur = sessionRef.current
    const ex = cur?.currentExercise
    if (!cur || !ex) return

    const elapsedExam = Math.max(0, cur.totalSeconds - timeLeftRef.current)
    const elapsedExercise = Math.max(1, elapsedExam - (cur.exerciseStartedAtElapsed ?? 0))
    const passedTests = cur.verdict?.selfVerified
      ? cur.tests.length
      : cur.tests.filter((t) => t.status === 'passed').length

    advanceWithRecord({
      id: ex.id,
      nombre: ex.nombre,
      nivel: ex.nivel,
      emoji: ex.emoji || ex.palacio?.emoji || '✨',
      passedTests,
      totalTests: cur.tests.length,
      elapsedSeconds: elapsedExercise,
      attempts: Math.max(1, cur.attempts),
      passed: cur.verdict?.type === 'success',
      selfVerified: Boolean(cur.verdict?.selfVerified),
      status: 'completed',
      code: cur.code,
    })
  }, [advanceWithRecord])

  const handleSkipCurrent = useCallback(() => {
    const cur = sessionRef.current
    const ex = cur?.currentExercise
    if (!cur || !ex) return

    const elapsedExam = Math.max(0, cur.totalSeconds - timeLeftRef.current)
    const elapsedExercise = Math.max(0, elapsedExam - (cur.exerciseStartedAtElapsed ?? 0))
    const passedTests = cur.tests.filter((t) => t.status === 'passed').length

    advanceWithRecord({
      id: ex.id,
      nombre: ex.nombre,
      nivel: ex.nivel,
      emoji: ex.emoji || ex.palacio?.emoji || '✨',
      passedTests,
      totalTests: cur.tests.length,
      elapsedSeconds: elapsedExercise,
      attempts: cur.attempts,
      passed: false,
      status: 'skipped',
      code: cur.code,
    })
  }, [advanceWithRecord])

  const handleCodeChange = useCallback((value) => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            code: value,
            // Si había un fallo o confirmación offline, limpiamos el veredicto al editar
            verdict: prev.verdict?.type === 'success' ? prev.verdict : null,
          }
        : prev
    )
  }, [])

  const handleResetCode = useCallback(() => {
    setSession((prev) => {
      if (!prev?.currentExercise) return prev
      return {
        ...prev,
        code: getPlaceholder(prev.currentExercise),
        compileError: null,
        compileDiagnostics: [],
        lastTestedCode: null,
        verdict: null,
        unverifiedRun: false,
        tests: initTestsForExercise(prev.currentExercise),
      }
    })
  }, [])

  /* ─── Temporizador estable: solo depende de [status, paused, exitModalOpen] ── */
  useEffect(() => {
    if (status !== 'active' || paused || exitModalOpen) return

    const intervalId = window.setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId)
          queueMicrotask(() => finishExamRef.current?.())
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [status, paused, exitModalOpen])

  /* ─── Atajos de teclado: Cmd/Ctrl+Enter y Escape ──────────────────────── */
  useEffect(() => {
    if (status !== 'active') return

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (!paused && !exitModalOpen) {
          e.preventDefault()
          runMoulinetteTests()
        }
        return
      }

      if (e.key === 'Escape') {
        // Respetar autocompletado abierto dentro de Monaco
        if (document.querySelector('.monaco-editor .suggest-widget.visible')) return
        e.preventDefault()
        if (exitModalOpen) {
          setExitModalOpen(false)
          setPendingNavTarget(null)
        } else if (paused) {
          setPaused(false)
        } else {
          setPendingNavTarget(null)
          setExitModalOpen(true)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [status, paused, exitModalOpen, runMoulinetteTests])

  /* ─── Handlers de salida / navegación ─────────────────────────────────── */
  const handleRequestExit = useCallback((targetRoute) => {
    setPendingNavTarget(targetRoute)
    setExitModalOpen(true)
  }, [])

  const handleContinueExam = useCallback(() => {
    setExitModalOpen(false)
    setPendingNavTarget(null)
  }, [])

  const handleExitWithoutSaving = useCallback(() => {
    runIdRef.current += 1
    const target = pendingNavTarget || '/'
    setExitModalOpen(false)
    setPendingNavTarget(null)
    setPaused(false)
    navigate(target)
  }, [navigate, pendingNavTarget])

  /* ─── Render según estado ─────────────────────────────────────────────── */
  if (status === 'summary' && summary) {
    return (
      <ExamSummary
        summary={summary}
        onPracticeFirstFailed={() => {
          const firstFailed = summary.failedExercises?.[0]
          navigate(firstFailed ? `/practicar/${firstFailed}` : '/progreso')
        }}
        onRepeat={() => {
          finishedRef.current = false
          setStatus('config')
          setSession(null)
          setSummary(null)
        }}
        onProgress={() => navigate('/progreso')}
        onHome={() => navigate('/')}
      />
    )
  }

  if (status === 'active' && session) {
    return (
      <ExamActive
        session={session}
        config={config}
        timeLeftSeconds={timeLeftSeconds}
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        onRequestExit={handleRequestExit}
        onCodeChange={handleCodeChange}
        onResetCode={handleResetCode}
        onRunTests={runMoulinetteTests}
        onSubmitGradeMe={handleSubmitGradeMe}
        onConfirmOfflineSubmit={handleConfirmOfflineSubmit}
        onRetryAfterFailure={() => setSession((prev) => (prev ? { ...prev, verdict: null } : prev))}
        onAdvanceNext={handleAdvanceNext}
        onSkip={handleSkipCurrent}
        onDismissCompileError={() =>
          setSession((prev) => (prev ? { ...prev, compileError: null, compileDiagnostics: [] } : prev))
        }
        exitModalOpen={exitModalOpen}
        pendingNavTarget={pendingNavTarget}
        onContinueExam={handleContinueExam}
        onFinishAndSave={() => finishExam()}
        onExitWithoutSaving={handleExitWithoutSaving}
      />
    )
  }

  return (
    <ExamConfig
      config={config}
      onChange={setConfig}
      onStart={startExam}
      arrancando={arrancando}
    />
  )
}
