import { useEffect, useId, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  ClipboardList,
  AlertTriangle,
  Copy,
  Check,
  Eye,
  Clock,
  HardDrive,
  List,
  Search,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import clsx from 'clsx'
import confetti from 'canvas-confetti'
import TabStrip, { panelDePestana } from '@/components/common/TabStrip'
import VideoIntroPlayer from '@/components/common/VideoIntroPlayer'
import LessonView from '@/components/lesson/LessonView'
import { CodePanel } from '@/components/lesson/panels'
import EditorDeCodigo from '@/components/editor/EditorDeCodigo'
import {
  LIBFT_PARTES,
  catalogoLibft,
  fichaLibftDe,
  libftPorParte,
  vecinosLibftDe,
} from '@/data/libft/catalogo'
import { cargarLeccionLibft } from '@/data/libft/lecciones/index'
import { LIBFT_TESTS, buildLibftUnit, skeletonLibftDe } from '@/data/libft/harnesses'
import { useLibftStore } from '@/store/libftStore'
import { compileAndRun, subscribeWasmCompilerStatus, getWasmCompilerStatus, preloadWasmCompilerIfNeeded } from '@/utils/compiler'

const TABS = [
  { id: 'animacion', icono: Sparkles,      label: 'Animación'        },
  { id: 'practicar', icono: Play,          label: 'Practicar'        },
  { id: 'subject',   icono: ClipboardList, label: 'Subject y Código' },
]

const ESTADOS = [
  { id: 'no_iniciado', label: 'Sin iniciar' },
  { id: 'estudiando',  label: 'Estudiando'  },
  { id: 'practicando', label: 'Practicando' },
  { id: 'dominado',    label: 'Dominado'    },
]

const STATUS_DOT = {
  dominado:    'bg-ok',
  practicando: 'bg-warn',
  estudiando:  'bg-accent',
  no_iniciado: 'bg-line-strong',
}

function normalizarSalida(s) {
  return String(s ?? '').replace(/\r\n/g, '\n')
}

function LibftQuickDrawer({ open, onClose, activeId, progreso, onPick }) {
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!open) return
    setQ('')
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const term = q.trim().toLowerCase()
  const doneCount = useMemo(
    () => catalogoLibft.filter((f) => progreso[f.id]?.estado === 'dominado').length,
    [progreso]
  )

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs" onClick={onClose}>
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            drag="x"
            dragConstraints={{ left: 0, right: 360 }}
            dragElastic={0.1}
            onDragEnd={(_, info) => {
              if (info.offset.x > 70 || info.velocity.x > 300) onClose()
            }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col border-l border-line bg-surface shadow-2xl touch-pan-y"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div>
                <h2 className="text-sm font-bold text-ink">Índice 42 Libft</h2>
                <p className="text-[11px] text-ink-faint">{doneCount}/{catalogoLibft.length} funciones dominadas</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar índice"
                className="rounded-lg p-1.5 text-ink-soft hover:bg-sunk hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="border-b border-line px-3 py-2.5">
              <div className="relative">
                <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  type="search"
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Filtrar función (ej: memmove, lst)…"
                  className="w-full rounded-lg border border-line bg-paper py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {LIBFT_PARTES.map((parte) => {
                const lista = (libftPorParte[parte.id] || []).filter(
                  (fn) =>
                    !term ||
                    fn.nombre.toLowerCase().includes(term) ||
                    fn.resumen.toLowerCase().includes(term)
                )
                if (!lista.length) return null
                return (
                  <div key={parte.id}>
                    <p className="mb-1.5 px-2 text-[10.5px] font-bold uppercase tracking-wider text-ink-faint">
                      {parte.emoji} {parte.titulo} ({lista.length})
                    </p>
                    <ul className="space-y-0.5">
                      {lista.map((fn) => {
                        const isCur = fn.id === activeId
                        const est = progreso[fn.id]?.estado ?? 'no_iniciado'
                        return (
                          <li key={fn.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onPick(fn.id)
                                onClose()
                              }}
                              className={clsx(
                                'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                                isCur
                                  ? 'bg-accent-soft text-accent-ink font-semibold ring-1 ring-accent-line'
                                  : 'text-ink hover:bg-sunk/80'
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span className={clsx('h-2 w-2 shrink-0 rounded-full', STATUS_DOT[est])} />
                                <span className="truncate font-mono text-xs">{fn.nombre}</span>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] text-ink-faint">
                                {fn.complejidad.tiempo}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

export default function LibftDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const uidTabs = useId().replace(/:/g, '')

  const ficha = fichaLibftDe(id)
  const { prev, next } = useMemo(() => vecinosLibftDe(id), [id])
  const indiceActual = useMemo(() => catalogoLibft.findIndex((f) => f.id === id) + 1, [id])

  const [leccion, setLeccion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [tab, setTab] = useState('animacion')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showSpecInPractice, setShowSpecInPractice] = useState(false)

  const progresoTodo = useLibftStore((s) => s.progreso)
  const prog = progresoTodo[id]
  const setEstado = useLibftStore((s) => s.setEstado)
  const guardarPaso = useLibftStore((s) => s.guardarPaso)
  const guardarCodigo = useLibftStore((s) => s.guardarCodigo)
  const registrarTests = useLibftStore((s) => s.registrarTests)

  const [editorCode, setEditorCode] = useState('')
  const [running, setRunning] = useState(false)
  const [testResults, setTestResults] = useState(null)
  const [compileErr, setCompileErr] = useState(null)
  const [compilerMode, setCompilerMode] = useState(null)
  const [wasmStatus, setWasmStatus] = useState(() => getWasmCompilerStatus())
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedProto, setCopiedProto] = useState(false)

  useEffect(() => subscribeWasmCompilerStatus(setWasmStatus), [])
  useEffect(() => {
    const t = setTimeout(() => { preloadWasmCompilerIfNeeded() }, 600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    let vivo = true
    setCargando(true)
    setTestResults(null)
    setCompileErr(null)
    cargarLeccionLibft(id)
      .then((lec) => {
        if (!vivo) return
        setLeccion(lec)
        setCargando(false)
      })
      .catch(() => {
        if (vivo) {
          setLeccion(null)
          setCargando(false)
        }
      })
    return () => { vivo = false }
  }, [id])

  useEffect(() => {
    if (!ficha) return
    const saved = useLibftStore.getState().progreso[id]?.codigo
    setEditorCode(saved && saved.trim() ? saved : skeletonLibftDe(ficha))
  }, [id, ficha])

  const pseudoExercise = useMemo(() => {
    if (!ficha) return null
    return {
      id: ficha.id,
      nombre: ficha.nombre,
      esLibft: true,
      regla: ficha.regla,
      motion: ficha.motion,
      palacio: {
        emoji: ficha.emoji,
        personaje: ficha.nombre,
      },
    }
  }, [ficha])

  if (!ficha) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="mb-2 text-3xl">🤔</p>
        <h1 className="text-lg font-bold text-ink">Función Libft no encontrada</h1>
        <p className="mt-1 text-xs text-ink-soft">No existe una función con identificador "{id}".</p>
        <Link
          to="/libft"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft size={14} /> Volver a 42 Libft
        </Link>
      </div>
    )
  }

  const tests = LIBFT_TESTS[id] || []
  const estadoActual = prog?.estado ?? 'no_iniciado'
  const parteLabel =
    ficha.parte === 'parte1' ? 'Parte 1 · Libc' : ficha.parte === 'parte2' ? 'Parte 2 · Adicional' : 'Bonus · t_list'

  async function ejecutarTests() {
    if (running || !tests.length) return
    setRunning(true)
    setCompileErr(null)
    setTestResults([])

    const unit = buildLibftUnit(id, editorCode)
    const resultados = []
    let pasados = 0
    let modoDetectado = null

    for (const tc of tests) {
      const res = await compileAndRun(unit, [tc.arg], {
        strictMoulinette: true,
        timeoutMs: 3000,
      })
      modoDetectado = res.mode || modoDetectado

      if (res.compileError) {
        setCompileErr(res.compileError)
        setCompilerMode(modoDetectado)
        setRunning(false)
        return
      }

      const ok =
        res.exitCode === 0 &&
        !res.signal &&
        normalizarSalida(res.stdout) === normalizarSalida(tc.esperado)
      if (ok) pasados++
      resultados.push({
        ...tc,
        ok,
        obtenido: res.stdout,
        stderr: res.stderr,
        signal: res.signal,
        exitCode: res.exitCode,
      })
    }

    setCompilerMode(modoDetectado)
    setTestResults(resultados)
    registrarTests(id, pasados, tests.length)
    setRunning(false)

    if (pasados === tests.length) {
      try {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } })
      } catch { /* ignore */ }
    }
  }

  function handleCopyCode() {
    if (!leccion?.code || !navigator?.clipboard) return
    navigator.clipboard.writeText(leccion.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 1600)
  }

  function handleCopyProto() {
    if (!ficha?.prototipo || !navigator?.clipboard) return
    navigator.clipboard.writeText(ficha.prototipo)
    setCopiedProto(true)
    setTimeout(() => setCopiedProto(false), 1400)
  }

  return (
    <div className="mx-auto max-w-6xl w-full min-w-0 space-y-4 px-3 py-4 sm:px-6 sm:py-5 overflow-x-hidden">
      {/* Cabecera única, compacta y sin duplicaciones */}
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-3.5 sm:p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              to="/libft"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Libft</span>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent-line hover:text-accent-ink transition-colors"
              title="Saltar a cualquiera de las 43 funciones Libft"
            >
              <List size={13} />
              <span>Índice ({indiceActual}/{catalogoLibft.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={estadoActual}
              onChange={(e) => setEstado(id, e.target.value)}
              aria-label="Estado de estudio"
              className="rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
            >
              {ESTADOS.map((es) => (
                <option key={es.id} value={es.id}>{es.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => prev && navigate(`/libft/${prev.id}`)}
              disabled={!prev}
              title={prev ? `Anterior: ${prev.nombre}` : 'Primera función'}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk disabled:opacity-35"
            >
              <ChevronLeft size={14} />
              <span className="hidden md:inline font-mono">{prev ? prev.nombre : 'Inicio'}</span>
            </button>
            <button
              type="button"
              onClick={() => next && navigate(`/libft/${next.id}`)}
              disabled={!next}
              title={next ? `Siguiente: ${next.nombre}` : 'Última función'}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk disabled:opacity-35"
            >
              <span className="hidden md:inline font-mono">{next ? next.nombre : 'Final'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-sunk text-2xl select-none">
              {ficha.emoji}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="font-mono text-lg font-bold text-ink sm:text-xl">{ficha.nombre}</h1>
                <span className="rounded-md border border-line bg-sunk px-2 py-0.5 text-[10.5px] font-medium text-ink-soft">
                  {parteLabel}
                </span>
                <span
                  title={ficha.complejidad.nota}
                  className="inline-flex items-center gap-1 rounded-md border border-accent-line/60 bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-accent-ink"
                >
                  <Clock size={10} /> {ficha.complejidad.tiempo}
                  <span className="opacity-45">·</span>
                  <HardDrive size={10} /> {ficha.complejidad.espacio}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft sm:text-[13px]">{ficha.resumen}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 max-w-full min-w-0 overflow-x-auto scrollbar-none rounded-lg border border-line bg-code-bg px-3 py-1.5 lg:max-w-md shrink-0">
            <code className="whitespace-pre font-mono text-[11.5px] text-code-ink">
              {ficha.prototipo}
            </code>
            <button
              type="button"
              onClick={handleCopyProto}
              title="Copiar prototipo"
              aria-label="Copiar prototipo"
              className="ml-auto shrink-0 rounded p-1 text-code-faint hover:bg-white/10 hover:text-code-ink transition-colors"
            >
              {copiedProto ? <Check size={12} className="text-ok" /> : <Copy size={12} />}
            </button>
          </div>
        </div>
      </div>

      {/* Reproductor de video introductorio para esta función Libft */}
      <VideoIntroPlayer
        category="libft"
        itemId={ficha.id}
        title={ficha.nombre}
        subtitle={ficha.resumen}
      />

      {/* 3 pestañas claras sin duplicaciones */}
      <TabStrip uid={uidTabs} tabs={TABS} activa={tab} onChange={setTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${id}-${tab}`}
          {...panelDePestana(uidTabs, tab)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.14 }}
        >
          {tab === 'animacion' && (
            <div className="space-y-3">
              {cargando ? (
                <div className="flex h-72 items-center justify-center rounded-xl border border-line bg-surface">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
                </div>
              ) : leccion ? (
                <>
                  <LessonView
                    key={id}
                    lesson={leccion}
                    exercise={pseudoExercise}
                    floorGrid
                    hideHeader
                    onStep={(stepIdx) => guardarPaso(id, stepIdx)}
                    finishLabel="Practicar en el editor"
                    onFinish={() => setTab('practicar')}
                    secondaryFinishAction={
                      next
                        ? { label: `Siguiente: ${next.nombre}`, onClick: () => navigate(`/libft/${next.id}`) }
                        : null
                    }
                  />

                  <div className="flex flex-wrap items-start gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 shadow-soft">
                    <BookOpen size={15} className="mt-0.5 shrink-0 text-accent" />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-xs font-semibold text-ink">{leccion.idea}</p>
                      <p className="text-[11.5px] text-ink-soft">{ficha.complejidad.nota}</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-soft">
                  No se pudo cargar la animación de esta función.
                </div>
              )}
            </div>
          )}

          {tab === 'practicar' && (
            <div className="space-y-3.5">
              {/* Vista rápida plegable del Subject mientras escribes */}
              {leccion?.subject && (
                <div className="overflow-hidden rounded-xl border border-line bg-surface">
                  <button
                    type="button"
                    onClick={() => setShowSpecInPractice((v) => !v)}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-xs font-semibold text-ink-soft hover:bg-sunk transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <ClipboardList size={13} className="text-accent" />
                      <span>Consultar Subject y Trampas rápidas</span>
                    </span>
                    {showSpecInPractice ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {showSpecInPractice && (
                    <div className="space-y-2.5 border-t border-line p-3.5">
                      <div className="terminal-box text-xs">{leccion.subject}</div>
                      {leccion.trampas?.length > 0 && (
                        <ul className="space-y-1 text-xs text-ink-soft">
                          {leccion.trampas.map((t, idx) => (
                            <li key={idx} className="flex gap-1.5">
                              <AlertTriangle size={12} className="mt-0.5 shrink-0 text-warn" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink">{ficha.id}.c</span>
                    <span className="rounded bg-paper px-2 py-0.5 font-mono text-[10.5px] text-ink-faint border border-line/70">
                      -Wall -Wextra -Werror
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const skel = skeletonLibftDe(ficha)
                        setEditorCode(skel)
                        guardarCodigo(id, skel)
                        setTestResults(null)
                        setCompileErr(null)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk"
                    >
                      <RotateCcw size={12} /> Reiniciar
                    </button>
                    {leccion?.code && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditorCode(leccion.code)
                          guardarCodigo(id, leccion.code)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk"
                      >
                        <Eye size={12} /> Cargar solución
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={ejecutarTests}
                      disabled={running}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                    >
                      <Play size={12} />
                      {running && wasmStatus.state === 'downloading'
                        ? `Descargando Clang… ${wasmStatus.percent}%`
                        : running
                        ? 'Compilando y probando…'
                        : `Ejecutar ${tests.length} tests`}
                    </button>
                  </div>
                </div>

                <EditorDeCodigo
                  height="360px"
                  defaultLanguage="c"
                  value={editorCode}
                  onChange={(val) => {
                    const nextVal = val ?? ''
                    setEditorCode(nextVal)
                    guardarCodigo(id, nextVal)
                  }}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    scrollBeyondLastLine: false,
                    tabSize: 4,
                    insertSpaces: false,
                  }}
                  theme="vs-dark"
                />
              </div>

              {compileErr && (
                <div className="rounded-xl border border-err/40 bg-err-soft p-3.5">
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-err">
                    <XCircle size={14} /> Error de compilación ({compilerMode === 'wasm' ? 'Clang navegador' : compilerMode || 'gcc'})
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11.5px] text-ink">
                    {compileErr}
                  </pre>
                </div>
              )}

              {testResults && testResults.length > 0 && (
                <div className="space-y-2 rounded-xl border border-line bg-surface p-4 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                      Resultados ({testResults.filter((r) => r.ok).length}/{testResults.length} aprobados)
                    </h3>
                    {compilerMode && (
                      <span className="rounded bg-sunk px-2 py-0.5 font-mono text-[10px] text-ink-faint">
                        motor: {compilerMode === 'wasm' ? 'Clang navegador' : compilerMode}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {testResults.map((r, idx) => (
                      <div
                        key={idx}
                        className={clsx(
                          'rounded-lg border p-3 text-xs',
                          r.ok ? 'border-ok/30 bg-ok-soft/60' : 'border-err/30 bg-err-soft/60'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-semibold text-ink">
                            {r.ok ? (
                              <CheckCircle2 size={14} className="text-ok" />
                            ) : (
                              <XCircle size={14} className="text-err" />
                            )}
                            {r.nombre}
                          </span>
                          <span className={clsx('font-mono text-[10.5px] font-bold', r.ok ? 'text-ok' : 'text-err')}>
                            {r.ok ? 'OK' : r.signal ? `SIGNAL ${r.signal}` : `EXIT ${r.exitCode}`}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] text-ink-soft">{r.descripcion}</p>
                        {!r.ok && (
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div className="rounded bg-paper p-2 font-mono text-[11px]">
                              <span className="block text-[10px] text-ink-faint">Esperado:</span>
                              <span className="whitespace-pre-wrap text-ok">{JSON.stringify(r.esperado)}</span>
                            </div>
                            <div className="rounded bg-paper p-2 font-mono text-[11px]">
                              <span className="block text-[10px] text-ink-faint">Obtenido:</span>
                              <span className="whitespace-pre-wrap text-err">{JSON.stringify(r.obtenido)}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'subject' && (
            <div className="space-y-4">
              {leccion?.subject && (
                <div className="terminal-box">{leccion.subject}</div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-4 shadow-soft">
                  <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-faint">
                    <AlertTriangle size={14} className="text-warn" /> Trampas de Moulinette / Francinette
                  </h3>
                  <ul className="space-y-2">
                    {(leccion?.trampas || []).map((t, idx) => (
                      <li key={idx} className="flex gap-2 text-xs leading-relaxed text-ink-soft">
                        <span className="mt-0.5 font-mono font-bold text-accent">•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 rounded-xl border border-line bg-surface p-4 shadow-soft">
                  <div>
                    <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-ink-faint">
                      Funciones externas permitidas
                    </h3>
                    {ficha.funcionesPermitidas.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ficha.funcionesPermitidas.map((fn) => (
                          <span key={fn} className="rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-xs font-semibold text-accent-ink">
                            {fn}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-soft">Ninguna (solo C puro sin syscalls ni libc).</p>
                    )}
                  </div>

                  <div>
                    <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-ink-faint">
                      Funciones de tu Libft que suele reutilizar
                    </h3>
                    {ficha.dependencias.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ficha.dependencias.map((dep) => (
                          <Link
                            key={dep}
                            to={`/libft/${dep}`}
                            className="rounded-md border border-line bg-sunk px-2 py-0.5 font-mono text-xs font-semibold text-ink hover:border-accent hover:text-accent transition-colors"
                          >
                            {dep} →
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-soft">Autocontenida (no depende de otras funciones de Libft).</p>
                    )}
                  </div>
                </div>
              </div>

              {leccion?.code && (
                <CodePanel
                  code={leccion.code}
                  titulo={`Solución de referencia · ${ficha.id}.c (Norma 42)`}
                  maxHeight={460}
                  extra={
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] font-medium text-code-ink hover:bg-white/10"
                    >
                      {copiedCode ? <Check size={12} className="text-ok" /> : <Copy size={12} />}
                      <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  }
                />
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <LibftQuickDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeId={id}
        progreso={progresoTodo}
        onPick={(nextId) => navigate(`/libft/${nextId}`)}
      />
    </div>
  )
}
