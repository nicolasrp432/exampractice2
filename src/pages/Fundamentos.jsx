import { useState, useMemo, useEffect, lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Folder,
  FolderOpen,
  FileText,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Brain,
  Trophy,
  Sparkles,
  Lightbulb,
  Check,
  X,
  Compass,
  Code2,
  Menu,
  ExternalLink,
} from 'lucide-react'
import clsx from 'clsx'
import confetti from 'canvas-confetti'
import { useEjercicio } from '@/hooks/useEjercicio'
import { catalogo } from '@/data/catalogo'
import CuandoSeVe from '@/components/common/CuandoSeVe'
import VideoIntroPlayer from '@/components/common/VideoIntroPlayer'
import LessonView from '@/components/lesson/LessonView'
import RecorridoOficial from '@/components/trace/RecorridoOficial'
import AlgorithmThinkingGuide from '@/components/exercise/AlgorithmThinkingGuide'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import { personaDe } from '@/data/exercisePersonas'
import {
  FUNDAMENTOS_MODULOS,
  FUNDAMENTOS_LECCIONES,
  TODAS_LAS_LECCIONES_IDS,
  leccionFundamentoDe,
  moduloDeLeccion,
  vecinosFundamento,
  todasLasLeccionesFundamentos,
} from '@/data/fundamentos'
import { useFundamentosStore } from '@/store/fundamentosStore'

/* ─────────────────────────────────────────────────────────────────────────────
   Laboratorios interactivos diferidos (Three.js + exploradores ISO).
   Se conservan íntegros los 7 laboratorios existentes y se cargan solo al
   entrar en la lección que los usa.
   ──────────────────────────────────────────────────────────────────────────── */
const Memory3DVisualizer = lazy(() => import('@/components/three/Memory3DVisualizer'))
const BitSwitches3D = lazy(() => import('@/components/three/BitSwitches3D'))
const LinkedList3D = lazy(() => import('@/components/three/LinkedList3D'))
const StackFrames3DVisualizer = lazy(() => import('@/components/three/StackFrames3DVisualizer'))
const ArgvExplorer = lazy(() => import('@/components/iso/ArgvExplorer'))
const AsciiExplorer = lazy(() => import('@/components/iso/AsciiExplorer'))
const FlagExplorer = lazy(() => import('@/components/iso/FlagExplorer'))

function CargandoLab() {
  return (
    <div className="flex h-[320px] items-center justify-center rounded-xl border border-dashed border-line text-sm text-ink-faint bg-sunk">
      Preparando laboratorio interactivo…
    </div>
  )
}

function Visor({ children }) {
  return (
    <CuandoSeVe aviso={<CargandoLab />}>
      <Suspense fallback={<CargandoLab />}>{children}</Suspense>
    </CuandoSeVe>
  )
}

const LAB_TITLES = {
  'memory-pointers': 'Laboratorio 3D: Memoria RAM, direcciones (&x) y desreferenciación (*ptr)',
  'memory-string': 'Laboratorio 3D: Cadenas en memoria y el byte nulo \\0',
  stack: 'Laboratorio 3D: Stack Frames, variables locales y Heap',
  list: 'Laboratorio 3D: El tren de nodos t_list y punteros next',
  bits: 'Laboratorio 3D: Los 8 interruptores físicos de un byte',
  ascii: 'Explorador interactivo: Las letras con su número ASCII delante',
  flags: 'Explorador interactivo: La misma bandera en tres ejercicios del examen',
  argv: 'Explorador interactivo: De la línea de órdenes a argc y argv',
}

function LaboratorioInteractivo({ lab }) {
  if (!lab) return null
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent-ink border border-accent-line">
            <Sparkles size={15} />
          </span>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
              Laboratorio interactivo
            </p>
            <h3 className="text-sm font-bold text-ink">{LAB_TITLES[lab]}</h3>
          </div>
        </div>
        <span className="rounded-full border border-line bg-sunk px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
          Experimenta con tus propios valores
        </span>
      </div>

      {lab === 'memory-pointers' && (
        <Visor>
          <Memory3DVisualizer initialType="pointers" initialText="42 Madrid" />
        </Visor>
      )}
      {lab === 'memory-string' && (
        <Visor>
          <Memory3DVisualizer initialType="string" initialText="42 Madrid" />
        </Visor>
      )}
      {lab === 'bits' && (
        <Visor>
          <BitSwitches3D initialValue={42} />
        </Visor>
      )}
      {lab === 'stack' && (
        <Visor>
          <StackFrames3DVisualizer />
        </Visor>
      )}
      {lab === 'list' && (
        <Visor>
          <LinkedList3D initialValues={[42, 13, 7, 99]} />
        </Visor>
      )}
      {lab === 'ascii' && (
        <Visor>
          <AsciiExplorer />
        </Visor>
      )}
      {lab === 'flags' && (
        <Visor>
          <FlagExplorer />
        </Visor>
      )}
      {lab === 'argv' && (
        <Visor>
          <ArgvExplorer />
        </Visor>
      )}
    </section>
  )
}

function PilarConEjercicio({ id }) {
  const { ejercicio } = useEjercicio(id)
  if (!ejercicio) return null
  const persona = personaDe(id)
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <MnemonicAvatar exerciseId={id} emoji={ejercicio.emoji} alt={id} size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h3 className="text-sm font-bold text-ink">
                Míralo ejecutado en un ejercicio real de 42
              </h3>
              <Link
                to={`/ejercicio/${id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline"
              >
                {id}
                <ExternalLink size={11} />
              </Link>
            </div>
            {persona?.regla && (
              <p className="text-[11px] font-mono text-ink-faint truncate">{persona.regla}</p>
            )}
          </div>
        </div>
      </div>
      <RecorridoOficial exercise={ejercicio} />
    </section>
  )
}

/* ── Árbol lateral de capítulos y lecciones (estilo Curso interactivo) ──────── */
function CourseTree({
  activeId,
  completadas,
  quizzes,
  openFolders,
  onToggleFolder,
  onSelectLesson,
  totalDone,
  totalLessons,
}) {
  const pct = totalLessons ? Math.round((totalDone / totalLessons) * 100) : 0

  return (
    <nav aria-label="Temario del curso de fundamentos" className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-line">
        <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
          <FolderOpen size={14} className="text-accent" />
          <span>Curso</span>
        </div>
        <span className="text-[11px] font-mono text-ink-faint">{totalLessons} lecciones</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {FUNDAMENTOS_MODULOS.map((mod) => {
          const isOpen = Boolean(openFolders[mod.id])
          const modDone = mod.lecciones.filter(
            (lid) => completadas[lid] || quizzes[lid]?.correct
          ).length
          const hasActive = mod.lecciones.includes(activeId)

          return (
            <div key={mod.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => onToggleFolder(mod.id)}
                aria-expanded={isOpen}
                className={clsx(
                  'w-full flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs transition-colors',
                  hasActive
                    ? 'text-ink font-bold bg-sunk'
                    : 'text-ink-soft font-semibold hover:bg-sunk hover:text-ink'
                )}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {isOpen ? (
                    <ChevronDown size={13} className="shrink-0 text-ink-faint" />
                  ) : (
                    <ChevronRight size={13} className="shrink-0 text-ink-faint" />
                  )}
                  {isOpen ? (
                    <FolderOpen
                      size={14}
                      className={clsx('shrink-0', hasActive ? 'text-accent' : 'text-ink-faint')}
                    />
                  ) : (
                    <Folder size={14} className="shrink-0 text-ink-faint" />
                  )}
                  <span className="truncate">
                    {mod.numero}. {mod.titulo}
                  </span>
                </span>
                <span
                  className={clsx(
                    'shrink-0 font-mono text-[10.5px] tabular-nums',
                    modDone === mod.lecciones.length ? 'text-ok font-bold' : 'text-ink-faint'
                  )}
                >
                  {modDone}/{mod.lecciones.length}
                </span>
              </button>

              {isOpen && (
                <div className="ml-3.5 pl-2.5 border-l border-line space-y-0.5 py-0.5">
                  {mod.lecciones.map((lid) => {
                    const lec = FUNDAMENTOS_LECCIONES[lid]
                    if (!lec) return null
                    const isSelected = lid === activeId
                    const isDone = Boolean(completadas[lid] || quizzes[lid]?.correct)

                    return (
                      <button
                        key={lid}
                        type="button"
                        onClick={() => onSelectLesson(lid)}
                        aria-current={isSelected ? 'page' : undefined}
                        className={clsx(
                          'w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-all',
                          isSelected
                            ? 'bg-accent-soft text-accent-ink font-semibold border border-accent-line shadow-xs'
                            : 'text-ink-soft hover:bg-sunk hover:text-ink border border-transparent'
                        )}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {isDone ? (
                            <CheckCircle2 size={13} className="shrink-0 text-ok" />
                          ) : (
                            <FileText
                              size={13}
                              className={clsx(
                                'shrink-0',
                                isSelected ? 'text-accent-ink' : 'text-ink-faint'
                              )}
                            />
                          )}
                          <span className="truncate">{lec.titulo}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Barra inferior de progreso del curso */}
      <div className="border-t border-line px-3 py-3 bg-sunk rounded-b-2xl space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-ink-soft">Progreso</span>
          <span className="font-mono font-bold text-ink tabular-nums">
            {totalDone} / {totalLessons}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </nav>
  )
}

export default function Fundamentos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState('curso') // 'curso' | 'metodo' | 'quizzes'
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [selectedExerciseExample, setSelectedExerciseExample] = useState('first_word')

  const ultimaLeccion = useFundamentosStore((s) => s.ultimaLeccion)
  const completadas = useFundamentosStore((s) => s.completadas)
  const quizzes = useFundamentosStore((s) => s.quizzes)
  const setUltimaLeccion = useFundamentosStore((s) => s.setUltimaLeccion)
  const marcarCompletada = useFundamentosStore((s) => s.marcarCompletada)
  const toggleCompletada = useFundamentosStore((s) => s.toggleCompletada)
  const registrarQuiz = useFundamentosStore((s) => s.registrarQuiz)

  const temaParam = searchParams.get('tema')
  const activeLessonId = useMemo(() => {
    if (temaParam && FUNDAMENTOS_LECCIONES[temaParam]) return temaParam
    if (ultimaLeccion && FUNDAMENTOS_LECCIONES[ultimaLeccion]) return ultimaLeccion
    return TODAS_LAS_LECCIONES_IDS[0]
  }, [temaParam, ultimaLeccion])

  const activeLesson = useMemo(() => leccionFundamentoDe(activeLessonId), [activeLessonId])
  const infoModulo = useMemo(() => moduloDeLeccion(activeLessonId), [activeLessonId])
  const vecinos = useMemo(() => vecinosFundamento(activeLessonId), [activeLessonId])

  const [openFolders, setOpenFolders] = useState(() => {
    const init = {}
    FUNDAMENTOS_MODULOS.forEach((m, i) => {
      init[m.id] = i === 0 || m.lecciones.includes(activeLessonId)
    })
    return init
  })

  // Asegura que el capítulo de la lección activa esté abierto en el árbol
  useEffect(() => {
    if (infoModulo?.modulo?.id) {
      setOpenFolders((prev) =>
        prev[infoModulo.modulo.id] ? prev : { ...prev, [infoModulo.modulo.id]: true }
      )
    }
  }, [infoModulo])

  const { ejercicio: targetExercise } = useEjercicio(selectedExerciseExample)

  const totalDone = useMemo(
    () =>
      TODAS_LAS_LECCIONES_IDS.filter((id) => completadas[id] || quizzes[id]?.correct).length,
    [completadas, quizzes]
  )

  const handleSelectLesson = (id) => {
    setUltimaLeccion(id)
    setSearchParams({ tema: id }, { replace: true })
    setActiveTab('curso')
    setMobileDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleFolder = (modId) => {
    setOpenFolders((prev) => ({ ...prev, [modId]: !prev[modId] }))
  }

  const handleQuizAnswer = (lessonId, optionIndex, correctIndex) => {
    const isCorrect = optionIndex === correctIndex
    registrarQuiz(lessonId, optionIndex, isCorrect)
    if (isCorrect) {
      confetti({
        particleCount: 42,
        spread: 62,
        origin: { y: 0.78 },
      })
    }
  }

  const isCurrentDone = Boolean(completadas[activeLesson.id] || quizzes[activeLesson.id]?.correct)
  const prevLesson = vecinos.prev ? FUNDAMENTOS_LECCIONES[vecinos.prev] : null
  const nextLesson = vecinos.next ? FUNDAMENTOS_LECCIONES[vecinos.next] : null

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* ── Cabecera compacta + Selector de Modos (respeta paleta original) ─── */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-accent-soft border border-accent-line text-accent-ink flex items-center justify-center shadow-soft shrink-0">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
                Academia de Fundamentos
              </h1>
              <span className="rounded-full bg-accent-soft text-accent-ink border border-accent-line text-[11px] font-bold px-2.5 py-0.5">
                {totalDone}/{TODAS_LAS_LECCIONES_IDS.length} dominadas
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-ink-soft mt-0.5 max-w-2xl">
              Aprende a programar y dominar 42 visualizando cada concepto en 2D y 3D: pila de llamadas, memoria RAM, dos punteros, grafos, listas y bits.
            </p>
          </div>
        </div>

        {/* Selector de Modos */}
        <div
          role="tablist"
          aria-label="Modos de Fundamentos"
          className="flex items-center gap-1 rounded-xl border border-line bg-sunk p-1 text-xs font-medium self-stretch md:self-auto overflow-x-auto scrollbar-none"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'curso'}
            onClick={() => setActiveTab('curso')}
            className={clsx(
              'flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap',
              activeTab === 'curso'
                ? 'bg-surface text-ink shadow-xs font-semibold border border-line'
                : 'text-ink-soft hover:text-ink border border-transparent'
            )}
          >
            <BookOpen size={14} className={activeTab === 'curso' ? 'text-accent' : ''} />
            <span>Curso interactivo</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'metodo'}
            onClick={() => setActiveTab('metodo')}
            className={clsx(
              'flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap',
              activeTab === 'metodo'
                ? 'bg-surface text-ink shadow-xs font-semibold border border-line'
                : 'text-ink-soft hover:text-ink border border-transparent'
            )}
          >
            <Brain size={14} className={activeTab === 'metodo' ? 'text-accent' : ''} />
            <span>Arquetipos 42</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quizzes'}
            onClick={() => setActiveTab('quizzes')}
            className={clsx(
              'flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap',
              activeTab === 'quizzes'
                ? 'bg-surface text-ink shadow-xs font-semibold border border-line'
                : 'text-ink-soft hover:text-ink border border-transparent'
            )}
          >
            <Trophy size={14} className={activeTab === 'quizzes' ? 'text-accent' : ''} />
            <span>Desafíos ({TODAS_LAS_LECCIONES_IDS.length})</span>
          </button>
        </div>
      </header>

      {/* ─── TAB 1: CURSO INTERACTIVO (ESTUDIO DE 16 LECCIONES 2D/3D) ─────── */}
      {activeTab === 'curso' && (
        <div className="space-y-4">
          {/* Botón móvil para abrir el temario */}
          <div className="lg:hidden flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-soft">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex items-center gap-2 text-xs font-bold text-ink"
            >
              <Menu size={16} className="text-accent" />
              <span>
                {infoModulo.modulo.numero}. {infoModulo.modulo.titulo} · {activeLesson.titulo}
              </span>
            </button>
            <span className="text-[11px] font-mono text-ink-faint shrink-0">
              {totalDone}/{TODAS_LAS_LECCIONES_IDS.length}
            </span>
          </div>

          {/* Drawer móvil del árbol de capítulos */}
          <AnimatePresence>
            {mobileDrawerOpen && (
              <div
                className="fixed inset-0 z-50 lg:hidden flex bg-black/45 backdrop-blur-xs"
                onClick={() => setMobileDrawerOpen(false)}
              >
                <motion.div
                  initial={{ x: -280 }}
                  animate={{ x: 0 }}
                  exit={{ x: -280 }}
                  drag="x"
                  dragConstraints={{ left: -290, right: 0 }}
                  dragElastic={0.1}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -70 || info.velocity.x < -300) setMobileDrawerOpen(false)
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-[290px] max-w-[85vw] h-full bg-surface border-r border-line shadow-2xl flex flex-col touch-pan-y"
                >
                  <div className="flex items-center justify-between px-3.5 py-3 border-b border-line">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
                      Temario del curso
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="rounded-lg p-1 text-ink-soft hover:bg-sunk"
                      aria-label="Cerrar temario"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <CourseTree
                      activeId={activeLesson.id}
                      completadas={completadas}
                      quizzes={quizzes}
                      openFolders={openFolders}
                      onToggleFolder={handleToggleFolder}
                      onSelectLesson={handleSelectLesson}
                      totalDone={totalDone}
                      totalLessons={TODAS_LAS_LECCIONES_IDS.length}
                    />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Rejilla principal del estudio: Árbol lateral + Espacio de lección */}
          <div className="grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] gap-5 items-start">
            {/* Sidebar escritorio estilo curso */}
            <aside className="hidden lg:block sticky top-20 rounded-2xl border border-line bg-surface shadow-soft max-h-[calc(100vh-6rem)] overflow-hidden">
              <CourseTree
                activeId={activeLesson.id}
                completadas={completadas}
                quizzes={quizzes}
                openFolders={openFolders}
                onToggleFolder={handleToggleFolder}
                onSelectLesson={handleSelectLesson}
                totalDone={totalDone}
                totalLessons={TODAS_LAS_LECCIONES_IDS.length}
              />
            </aside>

            {/* Columna principal de la lección activa */}
            <main className="min-w-0 space-y-5">
              {/* Cabecera de lección (Capítulo · Lección X de Y) */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-ink text-paper px-2 py-0.5 font-mono text-[10.5px] font-bold">
                      {infoModulo.modulo.numero}
                    </span>
                    <span className="text-xs font-bold text-ink-soft">
                      {infoModulo.modulo.titulo}
                    </span>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">
                      · Lección {infoModulo.indiceEnModulo} de {infoModulo.totalEnModulo}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                    {activeLesson.titulo}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-soft mt-1">{activeLesson.subtitulo}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleCompletada(activeLesson.id)}
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                      isCurrentDone
                        ? 'border-ok bg-ok-soft text-ok'
                        : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                    )}
                  >
                    <CheckCircle2 size={14} />
                    <span>{isCurrentDone ? 'Completada' : 'Marcar vista'}</span>
                  </button>
                </div>
              </div>

              {/* Reproductor de video introductorio de esta lección */}
              <VideoIntroPlayer
                category="fundamentos"
                itemId={activeLesson.id}
                title={activeLesson.titulo}
                subtitle={activeLesson.subtitulo}
              />

              {/* Escenario interactivo 2D / 3D paso a paso con código sincronizado */}
              <LessonView
                key={activeLesson.id}
                lesson={activeLesson.leccion}
                floorGrid
                hideHeader
                finishLabel={
                  nextLesson ? `Siguiente: ${nextLesson.titulo}` : 'Marcar curso completado'
                }
                onFinish={() => {
                  marcarCompletada(activeLesson.id)
                  if (nextLesson) handleSelectLesson(nextLesson.id)
                }}
              />

              {/* Analogía + Patrones Clave en C + Conexión directa con 42 */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className="xl:col-span-7 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-4">
                  <div className="flex items-start gap-3 rounded-xl border border-accent-line bg-accent-soft p-3.5">
                    <Lightbulb size={18} className="shrink-0 text-accent-ink mt-0.5" />
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-accent-ink">
                        Analogía mental
                      </p>
                      <p className="text-xs sm:text-[13px] text-ink mt-1 leading-relaxed">
                        {activeLesson.analogia}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint flex items-center gap-1.5">
                      <Code2 size={13} />
                      <span>Sintaxis y patrones clave en C</span>
                    </p>
                    <div className="space-y-2">
                      {activeLesson.keys.map((k, i) => (
                        <div
                          key={i}
                          className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 rounded-xl border border-line bg-sunk px-3 py-2.5 text-xs overflow-x-auto"
                        >
                          <code className="font-mono font-bold text-accent-ink whitespace-nowrap">
                            {k.code}
                          </code>
                          <span className="hidden sm:inline text-ink-faint">→</span>
                          <span className="text-ink-soft text-xs leading-snug">{k.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-5 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                      Resumen del concepto
                    </p>
                    <p className="text-xs sm:text-[13px] text-ink-soft leading-relaxed">
                      {activeLesson.resumen}
                    </p>
                  </div>

                  {activeLesson.relacionados42?.length > 0 && (
                    <div className="space-y-2 pt-3 border-t border-line">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                        Practícalo en ejercicios reales de 42
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLesson.relacionados42.map((rel) => (
                          <Link
                            key={rel.to + rel.label}
                            to={rel.to}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-sunk px-2.5 py-1.5 font-mono text-[11.5px] font-semibold text-ink hover:border-accent-line hover:bg-accent-soft hover:text-accent-ink transition-colors"
                          >
                            <span>{rel.label}</span>
                            <ArrowRight size={11} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Laboratorio interactivo (conserva los 7 laboratorios 3D/ISO existentes) */}
              <LaboratorioInteractivo lab={activeLesson.lab} />

              {/* Recorrido oficial en ejercicio real de 42 (rot_13, str_capitalizer, do_op) */}
              {activeLesson.recorridoEjemplo && (
                <PilarConEjercicio id={activeLesson.recorridoEjemplo} />
              )}

              {/* Mini-Quiz de comprobación */}
              {activeLesson.quiz && (
                <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy size={16} className="text-accent" />
                      <h3 className="text-sm font-bold text-ink">Comprueba tu comprensión</h3>
                    </div>
                    {quizzes[activeLesson.id]?.correct && (
                      <span className="rounded-full bg-ok-soft text-ok border border-ok px-2.5 py-0.5 text-[11px] font-bold">
                        ¡Dominado!
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-ink">{activeLesson.quiz.question}</p>

                  <div className="space-y-2">
                    {activeLesson.quiz.options.map((opt, optIdx) => {
                      const ans = quizzes[activeLesson.id]
                      const isSelected = ans?.selected === optIdx
                      const isCorrect = activeLesson.quiz.correct === optIdx
                      const showResult = ans !== undefined

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            handleQuizAnswer(activeLesson.id, optIdx, activeLesson.quiz.correct)
                          }
                          className={clsx(
                            'w-full flex items-center justify-between p-3 rounded-xl border text-left text-xs sm:text-[13px] transition-all',
                            showResult && isCorrect
                              ? 'bg-ok-soft border-ok text-ink font-semibold'
                              : showResult && isSelected && !isCorrect
                              ? 'bg-err-soft border-err text-ink'
                              : isSelected
                              ? 'bg-accent-soft border-accent-line text-accent-ink font-semibold'
                              : 'bg-paper border-line text-ink-soft hover:border-line-strong hover:text-ink'
                          )}
                        >
                          <span>{opt}</span>
                          {showResult && isCorrect && (
                            <Check size={16} className="text-ok shrink-0 ml-2" />
                          )}
                          {showResult && isSelected && !isCorrect && (
                            <X size={16} className="text-err shrink-0 ml-2" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {quizzes[activeLesson.id] && (
                    <div
                      className={clsx(
                        'p-3 rounded-xl text-xs leading-relaxed border',
                        quizzes[activeLesson.id].correct
                          ? 'bg-ok-soft text-ink border-ok'
                          : 'bg-warn-soft text-ink border-warn'
                      )}
                    >
                      <strong>Explicación:</strong> {activeLesson.quiz.explanation}
                    </div>
                  )}
                </section>
              )}

              {/* Navegación Anterior / Siguiente lección */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-line">
                {prevLesson ? (
                  <button
                    type="button"
                    onClick={() => handleSelectLesson(prevLesson.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
                  >
                    <ArrowLeft size={14} />
                    <span className="truncate max-w-[180px] sm:max-w-xs">{prevLesson.titulo}</span>
                  </button>
                ) : (
                  <span />
                )}

                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => {
                      marcarCompletada(activeLesson.id)
                      handleSelectLesson(nextLesson.id)
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent text-white px-4 py-2.5 text-xs font-bold shadow-soft hover:opacity-95 transition-opacity"
                  >
                    <span className="truncate max-w-[180px] sm:max-w-xs">
                      Siguiente: {nextLesson.titulo}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </main>
          </div>
        </div>
      )}

      {/* ─── TAB 2: RAZONAMIENTO Y ARQUETIPOS 42 (CONSERVADO ÍNTEGRO) ─────── */}
      {activeTab === 'metodo' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-soft space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-ink flex items-center gap-2">
                  <Compass size={18} className="text-accent" />
                  Laboratorio de Arquetipos Algorítmicos (56 ejercicios)
                </h2>
                <p className="text-xs text-ink-soft mt-0.5">
                  Selecciona cualquier ejercicio canónico del examen Rank 02 para descomponer su lógica, invariantes y trampas habituales:
                </p>
              </div>

              <select
                value={selectedExerciseExample}
                onChange={(e) => setSelectedExerciseExample(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-sunk font-semibold text-xs text-ink outline-none focus:border-accent"
              >
                {catalogo.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    Nivel {ex.nivel} · {ex.nombre} ({ex.tipoEntrega})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {targetExercise && <AlgorithmThinkingGuide exercise={targetExercise} />}
        </div>
      )}

      {/* ─── TAB 3: DESAFÍOS Y QUIZZES (LAS 16 LECCIONES) ─────────────────── */}
      {activeTab === 'quizzes' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-ink">
                Desafíos rápidos de fundamentos ({TODAS_LAS_LECCIONES_IDS.length} preguntas)
              </h2>
              <p className="text-xs text-ink-soft mt-0.5">
                Comprueba tu intuición en memoria, recursión, dos punteros, estructuras, grafos y bits. Cada acierto marca la lección como dominada.
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-accent-line bg-accent-soft px-3.5 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-accent-ink">
                Acertados
              </p>
              <p className="font-mono text-lg font-extrabold text-accent-ink tabular-nums">
                {TODAS_LAS_LECCIONES_IDS.filter((id) => quizzes[id]?.correct).length} /{' '}
                {TODAS_LAS_LECCIONES_IDS.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todasLasLeccionesFundamentos.map((item) => {
              const modInfo = moduloDeLeccion(item.id)
              const ans = quizzes[item.id]
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(item.id)}
                      className="text-xs font-bold text-ink-soft hover:text-accent-ink transition-colors text-left"
                    >
                      {modInfo.modulo.numero}. {item.titulo} →
                    </button>
                    {ans?.correct && (
                      <span className="px-2 py-0.5 rounded-full bg-ok-soft text-ok border border-ok text-[10px] font-bold shrink-0">
                        ¡Acertado!
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-ink">{item.quiz.question}</p>
                  <div className="space-y-1.5">
                    {item.quiz.options.map((opt, i) => {
                      const isSelected = ans?.selected === i
                      const isCorrect = item.quiz.correct === i
                      const answered = ans !== undefined

                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleQuizAnswer(item.id, i, item.quiz.correct)}
                          className={clsx(
                            'w-full p-2.5 rounded-lg border text-left text-xs transition-all',
                            answered && isCorrect
                              ? 'bg-ok-soft border-ok text-ink font-semibold'
                              : answered && isSelected && !isCorrect
                              ? 'bg-err-soft border-err text-ink'
                              : 'bg-paper border-line text-ink-soft hover:bg-sunk hover:text-ink'
                          )}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {ans && (
                    <p className="text-[11.5px] text-ink-soft pt-1 leading-relaxed">
                      <strong>Nota:</strong> {item.quiz.explanation}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
