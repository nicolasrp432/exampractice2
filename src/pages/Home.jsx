import { memo, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Flame,
  Shuffle,
  BookOpen,
  Wrench,
  BarChart2,
  Clock,
  ChevronRight,
  Layers,
  GraduationCap,
  CheckCircle2,
  Zap,
  LayoutGrid,
  Play,
  ArrowRight,
  Timer,
  Heart,
  MessageSquarePlus,
  Compass,
  Code2,
} from 'lucide-react'
import clsx from 'clsx'
import { useProgressStore } from '@/store/progressStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'
import { useUiModalsStore } from '@/store/uiModalsStore'
import { catalogo, catalogoPorNivel } from '@/data/catalogo'
import { catalogoLibft } from '@/data/libft/catalogo'
import { TODAS_LAS_LECCIONES_IDS } from '@/data/fundamentos'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import { personaDe } from '@/data/exercisePersonas'
import RoomIcon, { PALACE_ROOMS } from '@/components/palace/RoomIcon'
import Palace3DDropdown from '@/components/palace/Palace3DDropdown'

// ─── Constantes ──────────────────────────────────────────────────────────────
const totalDe = (nivel) => (catalogoPorNivel[nivel] || []).length

const QUICK_ACTIONS = [
  {
    label: 'Simulador de examen',
    desc: 'Tiempo real · 4 niveles',
    icon: Timer,
    to: '/examen',
    primary: true,
  },
  {
    label: 'Flashcards Anki',
    desc: 'Repaso espaciado',
    icon: BookOpen,
    to: '/palacio?mode=flashcards',
    primary: false,
  },
  {
    label: 'Herramientas',
    desc: 'ASCII, bits y utilidades',
    icon: Wrench,
    to: '/herramientas',
    primary: false,
  },
  {
    label: 'Ver progreso',
    desc: 'Estadísticas y rachas',
    icon: BarChart2,
    to: '/progreso',
    primary: false,
  },
]

const STATUS_STYLE = {
  dominado:    { bg: 'bg-ok',          label: 'Dominado'    },
  practicando: { bg: 'bg-warn',        label: 'Practicando' },
  estudiando:  { bg: 'bg-accent',      label: 'Estudiando'  },
  no_iniciado: { bg: 'bg-line-strong', label: 'Sin iniciar' },
}

const GRID_FILTERS = [
  ['todos', 'Todos'],
  ['pendientes', 'Pendientes'],
  ['dominados', 'Dominados'],
]

// ─── Animación stagger ────────────────────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}
const itemVariants = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } },
}
const cellContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.015 } },
}
const cellVariants = {
  hidden:  { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.14, ease: 'easeOut' } },
}

// ─── Componentes internos ─────────────────────────────────────────────────────
const RoomCard = memo(function RoomCard({ room, dominados }) {
  const total = totalDe(room.nivel)
  const pct = total ? Math.round((dominados / total) * 100) : 0
  const completada = total > 0 && dominados >= total

  return (
    <motion.div variants={itemVariants} className="h-full">
      <Link
        to={room.to}
        className={clsx(
          'group relative flex h-full flex-col justify-between gap-3.5 overflow-hidden',
          'rounded-xl border border-line bg-surface p-4 shadow-card',
          'transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover'
        )}
      >
        {/* Indicador superior sutil */}
        <span
          className={clsx(
            'absolute inset-x-0 top-0 h-[2.5px] transition-colors duration-200',
            completada ? 'bg-ok' : 'bg-line group-hover:bg-accent'
          )}
        />

        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-sunk transition-colors group-hover:border-line-strong">
              <RoomIcon nivel={room.nivel} size={32} />
            </span>
            <span className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink-soft">
              Nivel {room.nivel}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold text-ink transition-colors group-hover:text-accent">
                {room.nombre}
              </p>
              {completada && <CheckCircle2 size={13} className="shrink-0 text-ok" />}
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink-soft">
              {room.tagline}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono font-semibold tabular-nums text-ink-soft">
              {dominados}/{total}
            </span>
            <span className="font-mono tabular-nums text-ink-faint">{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunk">
            <motion.div
              className={clsx('h-full rounded-full', completada ? 'bg-ok' : 'bg-accent')}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.55, ease: 'easeOut', delay: 0.2 }}
            />
          </div>
        </div>
      </Link>
    </motion.div>
  )
})

const ExerciseCell = memo(function ExerciseCell({ exercise, estado }) {
  const style = STATUS_STYLE[estado] ?? STATUS_STYLE.no_iniciado
  const persona = personaDe(exercise.id)

  return (
    <Link
      to={`/ejercicio/${exercise.id}`}
      title={`${exercise.nombre} — ${persona.regla || style.label}`}
      className={clsx(
        'group flex flex-col items-center justify-center gap-1.5 rounded-xl p-1.5 sm:p-2',
        'border border-transparent transition-all duration-150 active:scale-[0.96]',
        'hover:border-line-strong hover:bg-sunk'
      )}
    >
      <MnemonicAvatar
        exerciseId={exercise.id}
        emoji={exercise.emoji}
        alt={exercise.nombre}
        size="xs"
        className="transition-transform duration-150 group-hover:scale-105"
      />
      <span className="w-full truncate text-center text-[10px] font-medium leading-tight text-ink-soft transition-colors group-hover:text-ink">
        {exercise.nombre.replace('ft_', '').replaceAll('_', ' ')}
      </span>
      <span className={clsx('h-1.5 w-1.5 rounded-full', style.bg)} />
    </Link>
  )
})

function ReviewCard({ exercise, progreso }) {
  const diasDesde = progreso.ultimaVez
    ? Math.floor((Date.now() - new Date(progreso.ultimaVez)) / 86400000)
    : null
  const persona = personaDe(exercise.id)

  return (
    <Link
      to={`/practicar/${exercise.id}`}
      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-sunk/70 active:scale-[0.995]"
    >
      <MnemonicAvatar exerciseId={exercise.id} emoji={exercise.emoji} alt={exercise.nombre} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-sm font-semibold text-ink transition-colors group-hover:text-accent">
          {exercise.nombre}
        </p>
        <p className="truncate text-xs text-ink-faint">
          {persona.regla ? `${persona.regla} · ` : ''}
          {diasDesde !== null
            ? `Hace ${diasDesde} día${diasDesde !== 1 ? 's' : ''}`
            : 'Pendiente de repaso'}
        </p>
      </div>
      <span className="shrink-0 rounded-lg border border-warn/20 bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn">
        Repasar
      </span>
    </Link>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate()
  const ejercicios = useProgressStore((s) => s.ejercicios)
  const racha = useProgressStore((s) => s.racha)
  const libftProgreso = useLibftStore((s) => s.progreso)
  const fundamentosCompletadas = useFundamentosStore((s) => s.completadas)
  const openSupport = useUiModalsStore((s) => s.openSupport)
  const openSuggestions = useUiModalsStore((s) => s.openSuggestions)
  const openOnboarding = useUiModalsStore((s) => s.openOnboarding)

  const [estadoFiltro, setEstadoFiltro] = useState('todos') // 'todos' | 'pendientes' | 'dominados'

  const libftDominadas = useMemo(
    () => catalogoLibft.filter((fn) => libftProgreso[fn.id]?.estado === 'dominado').length,
    [libftProgreso]
  )

  const fundamentosHechas = useMemo(
    () => TODAS_LAS_LECCIONES_IDS.filter((id) => Boolean(fundamentosCompletadas[id])).length,
    [fundamentosCompletadas]
  )

  const dominadosTotal = useMemo(
    () => Object.values(ejercicios).filter((p) => p.estado === 'dominado').length,
    [ejercicios]
  )

  const pctGlobal = catalogo.length ? Math.round((dominadosTotal / catalogo.length) * 100) : 0
  const pctLibft = catalogoLibft.length ? Math.round((libftDominadas / catalogoLibft.length) * 100) : 0
  const pctFundamentos = TODAS_LAS_LECCIONES_IDS.length
    ? Math.round((fundamentosHechas / TODAS_LAS_LECCIONES_IDS.length) * 100)
    : 0

  const dominadosPorNivel = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 }
    catalogo.forEach((ex) => {
      const p = ejercicios[ex.id]
      if (p?.estado === 'dominado') counts[ex.nivel]++
    })
    return counts
  }, [ejercicios])

  const paraRepasar = useMemo(() => {
    const hoy = new Date()
    return catalogo
      .filter((ex) => {
        const p = ejercicios[ex.id]
        return p?.proximaRepasion && new Date(p.proximaRepasion) <= hoy
      })
      .slice(0, 5)
  }, [ejercicios])

  const roomsFiltradas = useMemo(() => {
    return PALACE_ROOMS.map((room) => {
      const lista = (catalogoPorNivel[room.nivel] ?? []).filter((ex) => {
        const done = ejercicios[ex.id]?.estado === 'dominado'
        if (estadoFiltro === 'dominados') return done
        if (estadoFiltro === 'pendientes') return !done
        return true
      })
      return { room, lista }
    }).filter(({ lista }) => lista.length > 0)
  }, [ejercicios, estadoFiltro])

  function examAleatorio() {
    const id = catalogo[Math.floor(Math.random() * catalogo.length)].id
    navigate(`/practicar/${id}`)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-3 py-5 sm:space-y-9 sm:px-6 sm:py-7">

      {/* ── Hero ── */}
      <motion.section
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent-line bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent-ink">
                Exam Rank 02 · 42
              </span>
              {racha > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/20 bg-warn-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-warn">
                  <Flame size={13} />
                  {racha} {racha === 1 ? 'día' : 'días'}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Hola, ¿listo para el examen?
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
                Repasa el Palacio de la Memoria, entrena en el simulador o avanza en tu Libft y Fundamentos de C.
              </p>
            </div>

            {/* Progreso global */}
            <div className="max-w-md space-y-1.5 pt-0.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-ink-soft">
                  <span className="font-mono font-bold tabular-nums text-ink">{dominadosTotal}</span>
                  <span className="font-mono tabular-nums text-ink-faint">/{catalogo.length}</span>{' '}
                  ejercicios dominados
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-accent-ink">
                  {pctGlobal}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sunk">
                <motion.div
                  className={clsx('h-full rounded-full', pctGlobal === 100 ? 'bg-ok' : 'bg-accent')}
                  initial={{ width: 0 }}
                  animate={{ width: `${pctGlobal}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>

          {/* Acciones principales */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
            <Link
              to="/examen"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white shadow-card transition-colors hover:bg-accent-hover sm:flex-initial sm:text-sm"
            >
              <Play size={14} />
              <span>Simulador de examen</span>
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={examAleatorio}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunk sm:flex-initial sm:text-sm"
            >
              <Shuffle size={14} className="text-ink-soft" />
              <span>Práctica aleatoria</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* ── Palacio de la Memoria ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold tracking-tight text-ink">Palacio de la Memoria</h2>
            <p className="text-xs text-ink-faint">4 habitaciones · 56 ejercicios mnemotécnicos</p>
          </div>
          <Link
            to="/palacio"
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
          >
            <span>Abrir Palacio completo</span>
            <ChevronRight size={13} />
          </Link>
        </div>

        <motion.div
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {PALACE_ROOMS.map((room) => (
            <RoomCard
              key={room.nivel}
              room={room}
              dominados={dominadosPorNivel[room.nivel]}
            />
          ))}
        </motion.div>

        <Palace3DDropdown
          initialRoom="all"
          defaultOpen={false}
          title="Escenario 3D del Palacio · 56 imágenes locas"
          subtitle="Despliega las 4 habitaciones en 3D real y abre el canvas de cualquier ejercicio al instante."
        />
      </section>

      {/* ── Rutas de estudio: 42 Libft & Fundamentos de C ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-ink">Rutas de estudio</h2>
          <span className="text-xs text-ink-faint">Laboratorios visuales interactivos</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {/* 42 Libft */}
          <Link
            to="/libft"
            className="group flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover sm:p-5"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-line bg-accent-soft text-accent">
                <Layers size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-ink transition-colors group-hover:text-accent sm:text-base">
                    42 Libft · Laboratorio Visual
                  </h3>
                  <span className="rounded-full border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent-ink">
                    Parte 1 · 2 · Bonus
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  Domina las {catalogoLibft.length} funciones de tu libft con diagramas isométricos paso a paso, análisis Big-O y tests reales.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunk">
                <div
                  className={clsx('h-full rounded-full transition-all duration-500', pctLibft === 100 ? 'bg-ok' : 'bg-accent')}
                  style={{ width: `${pctLibft}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-ink-soft">
                  {libftDominadas} / {catalogoLibft.length}{' '}
                  <span className="font-sans font-normal text-ink-faint">dominadas</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-accent-hover">
                  Explorar <ChevronRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          {/* Fundamentos de C */}
          <Link
            to="/fundamentos"
            className="group flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover sm:p-5"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-sunk text-ink transition-colors group-hover:border-accent-line group-hover:bg-accent-soft group-hover:text-accent">
                <GraduationCap size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-ink transition-colors group-hover:text-accent sm:text-base">
                    Fundamentos de C · Capítulo 00
                  </h3>
                  <span className="rounded-full border border-line bg-sunk px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-soft">
                    Desde cero · 3D
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  Comprende memoria RAM, punteros, stack, bits y argv con {TODAS_LAS_LECCIONES_IDS.length} lecciones guiadas y laboratorios 3D.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunk">
                <div
                  className={clsx('h-full rounded-full transition-all duration-500', pctFundamentos === 100 ? 'bg-ok' : 'bg-accent')}
                  style={{ width: `${pctFundamentos}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-ink-soft">
                  {fundamentosHechas} / {TODAS_LAS_LECCIONES_IDS.length}{' '}
                  <span className="font-sans font-normal text-ink-faint">completadas</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  Estudiar <ChevronRight size={14} />
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Próximamente: Ejercicios de Python 42 */}
        <div
          aria-label="Próximamente: Ejercicios de Python de 42"
          className="flex flex-col gap-3 rounded-2xl border border-dashed border-line-strong bg-surface/65 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-sunk text-ink-soft">
              <Code2 size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-ink">
                  Ejercicios de Python · 42
                </h3>
                <span className="rounded-full border border-warn/25 bg-warn-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-warn">
                  Próximamente
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                Siguiente fase en preparación: colección visual e interactiva de los módulos de Python de 42.
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 rounded-lg border border-line bg-paper px-2.5 py-1 font-mono text-[11px] font-medium text-ink-faint">
            En preparación
          </span>
        </div>
      </section>

      {/* ── Próximos a repasar ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent-line bg-accent-soft text-accent">
              <Clock size={15} />
            </span>
            <h2 className="text-base font-bold tracking-tight text-ink">Próximos a repasar</h2>
            {paraRepasar.length > 0 && (
              <span className="rounded-full border border-warn/20 bg-warn-soft px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-warn">
                {paraRepasar.length}
              </span>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft divide-y divide-line">
          {paraRepasar.length === 0 ? (
            <div className="px-6 py-7 text-center">
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-ok-soft text-ok">
                <CheckCircle2 size={20} />
              </div>
              <p className="text-sm font-semibold text-ink">¡Al día con todo!</p>
              <p className="mt-1 text-xs text-ink-faint">
                No tienes ejercicios pendientes de repaso por ahora.
              </p>
            </div>
          ) : (
            paraRepasar.map((ex) => (
              <ReviewCard key={ex.id} exercise={ex} progreso={ejercicios[ex.id]} />
            ))
          )}
        </div>
      </section>

      {/* ── Accesos rápidos ── */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-sunk text-ink-soft">
            <Zap size={15} />
          </span>
          <h2 className="text-base font-bold tracking-tight text-ink">Accesos rápidos</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUICK_ACTIONS.map(({ label, desc, icon: Icon, to, primary }) => (
            <Link
              key={to}
              to={to}
              className={clsx(
                'group flex flex-col justify-between gap-3 rounded-xl border p-4 shadow-card',
                'transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover',
                primary
                  ? 'border-accent bg-accent text-white hover:bg-accent-hover'
                  : 'border-line bg-surface text-ink hover:border-line-strong'
              )}
            >
              <span
                className={clsx(
                  'inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                  primary
                    ? 'border-white/20 bg-white/15 text-white'
                    : 'border-line bg-sunk text-ink-soft group-hover:border-accent-line group-hover:bg-accent-soft group-hover:text-accent'
                )}
              >
                <Icon size={18} />
              </span>
              <div>
                <p className={clsx('text-sm font-semibold leading-tight', primary ? 'text-white' : 'text-ink')}>
                  {label}
                </p>
                <p className={clsx('mt-0.5 text-[11px]', primary ? 'text-white/80' : 'text-ink-faint')}>
                  {desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Grid 56 ejercicios ── */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-sunk text-ink-soft">
              <LayoutGrid size={15} />
            </span>
            <h2 className="text-base font-bold tracking-tight text-ink">Todos los ejercicios</h2>
            <span className="rounded-full border border-line bg-sunk px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-ink-soft">
              {catalogo.length}
            </span>
          </div>

          {/* Filtro rápido */}
          <div className="inline-flex self-start rounded-lg border border-line bg-surface p-0.5 sm:self-auto">
            {GRID_FILTERS.map(([fid, flabel]) => (
              <button
                key={fid}
                type="button"
                onClick={() => setEstadoFiltro(fid)}
                className={clsx(
                  'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                  estadoFiltro === fid
                    ? 'bg-ink text-paper'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                {flabel}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft space-y-5 sm:p-5">
          {roomsFiltradas.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-ink">
                {estadoFiltro === 'dominados'
                  ? 'Todavía no tienes ejercicios dominados'
                  : '¡Has dominado todos los ejercicios!'}
              </p>
              <p className="mt-1 text-xs text-ink-faint">
                Cambia el filtro arriba para ver el catálogo completo.
              </p>
            </div>
          ) : (
            roomsFiltradas.map(({ room, lista }) => (
              <div key={room.nivel}>
                <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-line/70 pb-2">
                  <div className="flex items-center gap-2">
                    <RoomIcon nivel={room.nivel} size={18} />
                    <span className="text-xs font-bold uppercase tracking-wider text-ink">
                      {room.nombre}
                    </span>
                    <span className="text-[11px] text-ink-faint">· Nivel {room.nivel}</span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-soft">
                    {dominadosPorNivel[room.nivel]}/{totalDe(room.nivel)}
                  </span>
                </div>

                <motion.div
                  className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10"
                  variants={cellContainerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-40px' }}
                >
                  {lista.map((ex) => (
                    <motion.div key={ex.id} variants={cellVariants}>
                      <ExerciseCell
                        exercise={ex}
                        estado={ejercicios[ex.id]?.estado ?? 'no_iniciado'}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            ))
          )}
        </div>

        {/* Leyenda */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1">
          {Object.entries(STATUS_STYLE).map(([key, s]) => (
            <span key={key} className="flex items-center gap-1.5 text-xs text-ink-faint">
              <span className={clsx('h-2 w-2 rounded-full', s.bg)} />
              {s.label}
            </span>
          ))}
        </div>
      </section>

      {/* ── Pie discreto de comunidad, guía, sugerencias y apoyo voluntario ── */}
      <footer className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-soft leading-relaxed">
          <span className="font-semibold text-ink">42 Prep Studio</span> es 100 % gratuito para la comunidad 42.
          ¿Tienes una idea o quieres ayudar a mantenerlo vivo?
        </p>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
          >
            <Compass size={13} className="text-accent" />
            <span>Guía rápida</span>
          </button>
          <button
            type="button"
            onClick={openSuggestions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
          >
            <MessageSquarePlus size={13} className="text-ink-faint" />
            <span>Sugerencias</span>
          </button>
          <button
            type="button"
            onClick={openSupport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent-line bg-accent-soft px-2.5 py-1.5 text-xs font-semibold text-accent-ink hover:bg-accent hover:text-white transition-colors"
          >
            <Heart size={13} />
            <span>Apoyar</span>
          </button>
        </div>
      </footer>

    </div>
  )
}
