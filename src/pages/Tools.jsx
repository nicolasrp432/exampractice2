import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wrench,
  Wand2,
  Flame,
  Dumbbell,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Code2,
  Terminal,
  Flag,
  Layers,
  Binary,
  Database,
  Type,
  Hash,
  Target,
  Lightbulb,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react'
import clsx from 'clsx'
import { getToolTrainingExercises, getUniversalTools } from '@/utils/tools'
import { HERRAMIENTAS_LECCIONES } from '@/data/herramientas/leccionesHerramientas'
import VideoIntroPlayer from '@/components/common/VideoIntroPlayer'
import LessonView from '@/components/lesson/LessonView'
import SubjectDecoderStudio from '@/components/tools/SubjectDecoderStudio'
import LightningInstinctQuiz from '@/components/tools/LightningInstinctQuiz'
import LogicGym from '@/components/tools/LogicGym'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'

const TABS = [
  { id: 'tools', label: 'Las 7 Herramientas', icon: Wrench },
  { id: 'decoder', label: 'Decodificador', icon: Wand2 },
  { id: 'quiz', label: 'Quiz Relámpago', icon: Flame },
  { id: 'gimnasio', label: 'Gimnasio Lógico', icon: Dumbbell },
]

const TOOL_META = {
  strings: { icon: Type, num: '01', fundamento: 'strings-null', fundamentoLabel: 'Strings y \\0' },
  ascii: { icon: Hash, num: '02', fundamento: 'ascii-numbers', fundamentoLabel: 'Código ASCII' },
  argc: { icon: Terminal, num: '03', fundamento: 'argc-argv', fundamentoLabel: 'argc y argv' },
  bandera: { icon: Flag, num: '04', fundamento: 'sliding-window-flags', fundamentoLabel: 'Banderas y estados' },
  recursion: { icon: Layers, num: '05', fundamento: 'recursion', fundamentoLabel: 'Recursión y pila' },
  bits: { icon: Binary, num: '06', fundamento: 'bits-masks', fundamentoLabel: 'Bits y máscaras' },
  malloc: { icon: Database, num: '07', fundamento: 'stack-heap', fundamentoLabel: 'Stack vs Heap' },
}

function ToolSidebarList({ tools, activeToolId, onSelect }) {
  return (
    <nav aria-label="Las 7 herramientas universales" className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-line">
        <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
          <Wrench size={14} className="text-accent" />
          <span>Cinturón 42</span>
        </div>
        <span className="text-[11px] font-mono text-ink-faint">{tools.length} herramientas</span>
      </div>

      <div className="p-2 space-y-1 flex-1 overflow-y-auto">
        {tools.map((tool) => {
          const meta = TOOL_META[tool.id] || { icon: Code2, num: '00' }
          const Icon = meta.icon
          const selected = tool.id === activeToolId
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelect(tool.id)}
              aria-current={selected ? 'page' : undefined}
              className={clsx(
                'w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-all border',
                selected
                  ? 'bg-accent-soft border-accent-line text-accent-ink shadow-xs'
                  : 'bg-transparent border-transparent text-ink-soft hover:bg-sunk hover:text-ink'
              )}
            >
              <span
                className={clsx(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                  selected
                    ? 'border-accent-line bg-surface text-accent-ink'
                    : 'border-line bg-paper text-ink-soft'
                )}
              >
                <Icon size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className={clsx('text-xs font-bold truncate', selected ? 'text-accent-ink' : 'text-ink')}>
                    {meta.num}. {tool.label}
                  </span>
                </div>
                <p className="text-[10.5px] font-mono text-ink-faint truncate mt-0.5">
                  {tool.frequency}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="border-t border-line bg-sunk px-3 py-3 rounded-b-2xl">
        <p className="text-[11px] text-ink-soft leading-relaxed">
          Cada herramienta anima su patrón en <strong className="text-ink">2D y 3D</strong> para reconocerla en 3 segundos al leer el subject.
        </p>
      </div>
    </nav>
  )
}

export default function Tools() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'tools')
  const [activeToolId, setActiveToolId] = useState(searchParams.get('tool') || 'strings')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const tools = useMemo(() => getUniversalTools(), [])

  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && TABS.some((t) => t.id === tab) && tab !== activeTab) setActiveTab(tab)
    const toolParam = searchParams.get('tool')
    if (toolParam && HERRAMIENTAS_LECCIONES[toolParam] && toolParam !== activeToolId) {
      setActiveToolId(toolParam)
    }
  }, [searchParams, activeTab, activeToolId])

  const selectTab = (tab) => {
    setActiveTab(tab)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', tab)
        return next
      },
      { replace: true }
    )
  }

  const selectTool = (toolId) => {
    setActiveToolId(toolId)
    setMobileMenuOpen(false)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', 'tools')
        next.set('tool', toolId)
        return next
      },
      { replace: true }
    )
  }

  const activeIndex = Math.max(0, tools.findIndex((t) => t.id === activeToolId))
  const activeTool = tools[activeIndex] || tools[0]
  const activeLesson = HERRAMIENTAS_LECCIONES[activeTool.id]
  const activeMeta = TOOL_META[activeTool.id] || { icon: Code2, num: '01' }
  const trainingExercises = useMemo(() => getToolTrainingExercises(activeTool.id), [activeTool.id])
  const prevTool = activeIndex > 0 ? tools[activeIndex - 1] : null
  const nextTool = activeIndex < tools.length - 1 ? tools[activeIndex + 1] : null

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* ── Cabecera unificada con tokens cálidos de la plataforma ──────────── */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-accent-soft border border-accent-line text-accent-ink flex items-center justify-center shadow-soft shrink-0">
            <Wrench size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
                Herramientas &amp; Instinto 42
              </h1>
              <span className="rounded-full bg-accent-soft text-accent-ink border border-accent-line text-[11px] font-bold px-2.5 py-0.5">
                Tablero 2D · 3D
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-ink-soft mt-0.5 max-w-2xl">
              Visualiza en el canvas las 7 herramientas universales que resuelven todo Rank 02, decodifica enunciados reales y entrena tu instinto.
            </p>
          </div>
        </div>

        {/* Selector de Modos */}
        <div
          role="tablist"
          aria-label="Modos de Herramientas"
          className="flex items-center gap-1 rounded-xl border border-line bg-sunk p-1 text-xs font-medium self-stretch md:self-auto overflow-x-auto scrollbar-none"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(tab.id)}
                className={clsx(
                  'flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap',
                  active
                    ? 'bg-surface text-ink shadow-xs font-semibold border border-line'
                    : 'text-ink-soft hover:text-ink border border-transparent'
                )}
              >
                <Icon size={14} className={active ? 'text-accent' : ''} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          {/* ─── TAB 1: ESTUDIO INTERACTIVO DE LAS 7 HERRAMIENTAS ─── */}
          {activeTab === 'tools' && (
            <div className="space-y-4">
              {/* Barra móvil para elegir herramienta */}
              <div className="lg:hidden flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-soft">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-ink"
                >
                  <Menu size={16} className="text-accent" />
                  <span>
                    {activeMeta.num}. {activeTool.label}
                  </span>
                </button>
                <span className="font-mono text-[11px] text-ink-faint">{activeTool.frequency}</span>
              </div>

              <AnimatePresence>
                {mobileMenuOpen && (
                  <div
                    className="fixed inset-0 z-50 lg:hidden flex bg-black/45 backdrop-blur-xs"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <motion.div
                      initial={{ x: -280 }}
                      animate={{ x: 0 }}
                      exit={{ x: -280 }}
                      drag="x"
                      dragConstraints={{ left: -280, right: 0 }}
                      dragElastic={0.1}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -70 || info.velocity.x < -300) setMobileMenuOpen(false)
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-[280px] max-w-[85vw] h-full bg-surface border-r border-line shadow-2xl flex flex-col touch-pan-y"
                    >
                      <div className="flex items-center justify-between px-3.5 py-3 border-b border-line">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
                          Las 7 Herramientas
                        </span>
                        <button
                          type="button"
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg p-1 text-ink-soft hover:bg-sunk"
                          aria-label="Cerrar herramientas"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <ToolSidebarList
                          tools={tools}
                          activeToolId={activeTool.id}
                          onSelect={selectTool}
                        />
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Estudio 2 columnas: Navegador lateral + Tablero Canvas 2D/3D */}
              <div className="grid grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)] gap-5 items-start">
                <aside className="hidden lg:block sticky top-20 rounded-2xl border border-line bg-surface shadow-soft overflow-hidden">
                  <ToolSidebarList
                    tools={tools}
                    activeToolId={activeTool.id}
                    onSelect={selectTool}
                  />
                </aside>

                <main className="min-w-0 space-y-5">
                  {/* Cabecera de herramienta activa */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="inline-flex items-center rounded-md bg-ink text-paper px-2 py-0.5 font-mono text-[10.5px] font-bold">
                          HERRAMIENTA {activeMeta.num}
                        </span>
                        <span className="rounded-full bg-ok-soft text-ok border border-ok px-2.5 py-0.5 text-[11px] font-bold">
                          {activeTool.frequency}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                        {activeTool.label}
                      </h2>
                      <p className="text-xs sm:text-sm text-ink-soft mt-1">
                        {activeTool.description}
                      </p>
                    </div>

                    {activeMeta.fundamento && (
                      <Link
                        to={`/fundamentos?tema=${activeMeta.fundamento}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-accent-line hover:bg-accent-soft hover:text-accent-ink transition-colors shrink-0"
                      >
                        <GraduationCap size={14} />
                        <span>Teoría: {activeMeta.fundamentoLabel}</span>
                      </Link>
                    )}
                  </div>

                  {/* Reproductor de video introductorio de esta herramienta */}
                  <VideoIntroPlayer
                    category="herramientas"
                    itemId={activeTool.id}
                    title={activeTool.label}
                    subtitle={activeTool.description}
                  />

                  {/* Tablero Canvas interactivo 2D / 3D sincronizado con código C */}
                  {activeLesson && (
                    <LessonView
                      key={activeTool.id}
                      lesson={activeLesson}
                      floorGrid
                      hideHeader
                      finishLabel={
                        nextTool ? `Siguiente: ${nextTool.label}` : 'Ir al Decodificador de Subjects'
                      }
                      onFinish={() => {
                        if (nextTool) selectTool(nextTool.id)
                        else selectTab('decoder')
                      }}
                    />
                  )}

                  {/* Fichas tácticas: Reconocimiento, Detectores, Patrones y Trampas */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    <div className="xl:col-span-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-4">
                      <div className="flex items-start gap-2.5 rounded-xl border border-accent-line bg-accent-soft p-3.5">
                        <Target size={17} className="shrink-0 text-accent-ink mt-0.5" />
                        <div>
                          <p className="text-[10.5px] font-bold uppercase tracking-wider text-accent-ink">
                            Cuándo entra en juego
                          </p>
                          <p className="text-xs sm:text-[13px] text-ink mt-1 leading-relaxed">
                            {activeTool.recognition}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint flex items-center gap-1.5">
                          <Code2 size={13} />
                          <span>Patrones idiomáticos en C</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeTool.patterns.map((pattern) => (
                            <code
                              key={pattern}
                              className="px-2.5 py-1.5 rounded-lg border border-line bg-sunk text-accent-ink font-mono text-xs font-semibold"
                            >
                              {pattern}
                            </code>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint flex items-center gap-1.5">
                          <Lightbulb size={13} />
                          <span>Detectores en el subject</span>
                        </p>
                        <div className="rounded-xl border border-line bg-paper px-3 py-2.5 font-mono text-xs text-ink-soft">
                          {activeTool.subjectHints.join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="xl:col-span-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft space-y-4">
                      <div className="space-y-2">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-err flex items-center gap-1.5">
                          <ShieldAlert size={13} />
                          <span>Trampas típicas de examen</span>
                        </p>
                        <ul className="space-y-2">
                          {activeTool.traps.map((trap) => (
                            <li
                              key={trap}
                              className="flex items-start gap-2 rounded-xl border border-line bg-sunk px-3 py-2 text-xs sm:text-[13px] text-ink"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-err mt-1.5 shrink-0" />
                              <span>{trap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-line">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                          Ejercicios de 42 donde se aplica ({trainingExercises.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                          {trainingExercises.map((ex) => (
                            <Link
                              key={ex.id}
                              to={`/ejercicio/${ex.id}`}
                              className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-lg bg-paper text-ink border border-line hover:border-accent-line hover:bg-accent-soft hover:text-accent-ink text-xs font-mono font-semibold transition-all"
                            >
                              <MnemonicAvatar
                                exerciseId={ex.id}
                                emoji={ex.emoji}
                                alt={ex.nombre}
                                size="xs"
                                className="h-5 w-5 rounded"
                              />
                              <span>{ex.nombre}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Navegación Anterior / Siguiente herramienta */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-line">
                    {prevTool ? (
                      <button
                        type="button"
                        onClick={() => selectTool(prevTool.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
                      >
                        <ArrowLeft size={14} />
                        <span>{prevTool.label}</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {nextTool && (
                      <button
                        type="button"
                        onClick={() => selectTool(nextTool.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-accent text-white px-4 py-2 text-xs font-bold shadow-soft hover:opacity-95 transition-opacity"
                      >
                        <span>Siguiente: {nextTool.label}</span>
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </main>
              </div>
            </div>
          )}

          {/* ─── TAB 2: DECODIFICADOR DE SUBJECTS ─── */}
          {activeTab === 'decoder' && <SubjectDecoderStudio />}

          {/* ─── TAB 3: QUIZ RELÁMPAGO DE INSTINTO ─── */}
          {activeTab === 'quiz' && <LightningInstinctQuiz />}

          {/* ─── TAB 4: GIMNASIO DE PUNTEROS Y LÓGICA ─── */}
          {activeTab === 'gimnasio' && <LogicGym />}
        </motion.section>
      </AnimatePresence>
    </div>
  )
}
