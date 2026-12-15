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
  Code2,
  ClipboardList,
  AlertTriangle,
  Copy,
  Check,
  Eye,
  Clock,
  HardDrive,
} from 'lucide-react'
import clsx from 'clsx'
import confetti from 'canvas-confetti'
import TabStrip, { panelDePestana } from '@/components/common/TabStrip'
import LessonView from '@/components/lesson/LessonView'
import { CodePanel } from '@/components/lesson/panels'
import EditorDeCodigo from '@/components/editor/EditorDeCodigo'
import { fichaLibftDe, vecinosLibftDe } from '@/data/libft/catalogo'
import { cargarLeccionLibft } from '@/data/libft/lecciones/index'
import { LIBFT_TESTS, buildLibftUnit, skeletonLibftDe } from '@/data/libft/harnesses'
import { useLibftStore } from '@/store/libftStore'
import { compileAndRun } from '@/utils/compiler'

const TABS = [
  { id: 'animacion', icono: Sparkles,      label: 'Animación paso a paso' },
  { id: 'subject',   icono: ClipboardList, label: 'Subject y Trampas'     },
  { id: 'practicar', icono: Play,          label: 'Practicar y Probar'    },
  { id: 'codigo',    icono: Code2,         label: 'Código de referencia'  },
]

const ESTADOS = [
  { id: 'no_iniciado', label: 'Sin iniciar' },
  { id: 'estudiando',  label: 'Estudiando'  },
  { id: 'practicando', label: 'Practicando' },
  { id: 'dominado',    label: 'Dominado'    },
]

function normalizarSalida(s) {
  return String(s ?? '').replace(/\r\n/g, '\n')
}

export default function LibftDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const uidTabs = useId().replace(/:/g, '')

  const ficha = fichaLibftDe(id)
  const { prev, next } = useMemo(() => vecinosLibftDe(id), [id])

  const [leccion, setLeccion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [tab, setTab] = useState('animacion')

  const prog = useLibftStore((s) => s.progreso[id])
  const setEstado = useLibftStore((s) => s.setEstado)
  const guardarPaso = useLibftStore((s) => s.guardarPaso)
  const guardarCodigo = useLibftStore((s) => s.guardarCodigo)
  const registrarTests = useLibftStore((s) => s.registrarTests)

  const [editorCode, setEditorCode] = useState('')
  const [running, setRunning] = useState(false)
  const [testResults, setTestResults] = useState(null)
  const [compileErr, setCompileErr] = useState(null)
  const [compilerMode, setCompilerMode] = useState(null)
  const [copied, setCopied] = useState(false)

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

  // Inicializar editor con código guardado o esqueleto al cambiar de función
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
        personaje: `${ficha.nombre} · ${ficha.parte === 'parte1' ? 'Parte 1 (Libc)' : ficha.parte === 'parte2' ? 'Parte 2' : 'Bonus (t_list)'}`,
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
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6">
      {/* Cabecera */}
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/libft"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Volver a 42 Libft
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => prev && navigate(`/libft/${prev.id}`)}
              disabled={!prev}
              title={prev ? `Anterior: ${prev.nombre}` : 'Primera función'}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk disabled:opacity-35"
            >
              <ChevronLeft size={14} />
              <span className="hidden sm:inline">{prev ? prev.nombre : 'Inicio'}</span>
            </button>
            <button
              type="button"
              onClick={() => next && navigate(`/libft/${next.id}`)}
              disabled={!next}
              title={next ? `Siguiente: ${next.nombre}` : 'Última función'}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-sunk disabled:opacity-35"
            >
              <span className="hidden sm:inline">{next ? next.nombre : 'Final'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-sunk text-2xl">
              {ficha.emoji}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-mono text-xl font-bold text-ink sm:text-2xl">{ficha.nombre}</h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-sunk px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink-soft">
                  <Clock size={10} /> {ficha.complejidad.tiempo}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-sunk px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink-soft">
                  <HardDrive size={10} /> {ficha.complejidad.espacio}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">{ficha.resumen}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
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
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-line bg-code-bg px-3 py-2">
          <code className="whitespace-pre font-mono text-xs text-code-ink">
            {ficha.prototipo}
          </code>
        </div>
      </div>

      {/* Pestañas */}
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
            <div className="space-y-4">
              {cargando ? (
                <div className="flex h-64 items-center justify-center rounded-xl border border-line bg-surface">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
                </div>
              ) : leccion ? (
                <>
                  <LessonView
                    key={id}
                    lesson={leccion}
                    exercise={pseudoExercise}
                    floorGrid
                    onStep={(stepIdx) => guardarPaso(id, stepIdx)}
                    finishLabel="Practicar en el editor"
                    onFinish={() => setTab('practicar')}
                    secondaryFinishAction={
                      next
                        ? { label: `Siguiente: ${next.nombre}`, onClick: () => navigate(`/libft/${next.id}`) }
                        : null
                    }
                    headerExtra={
                      <span className="rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-ink">
                        Tiempo {ficha.complejidad.tiempo} · Espacio {ficha.complejidad.espacio}
                      </span>
                    }
                  />

                  <div className="rounded-xl border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-faint">
                        <BookOpen size={13} className="text-accent" /> Idea clave & Complejidad Big-O
                      </h3>
                      <span className="font-mono text-xs font-semibold text-ink">
                        {ficha.complejidad.tiempo} / {ficha.complejidad.espacio}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink sm:text-sm">{leccion.idea}</p>
                    <p className="mt-1 text-xs text-ink-soft">{ficha.complejidad.nota}</p>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-soft">
                  No se pudo cargar la animación de esta función.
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
                <div className="rounded-xl border border-line bg-surface p-4">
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

                <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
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
            </div>
          )}

          {tab === 'practicar' && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunk/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink">{ficha.id}.c</span>
                    <span className="rounded bg-paper px-2 py-0.5 font-mono text-[10.5px] text-ink-faint">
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
                      {running ? 'Compilando y probando…' : `Ejecutar ${tests.length} tests`}
                    </button>
                  </div>
                </div>

                <EditorDeCodigo
                  height="340px"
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
                    <XCircle size={14} /> Error de compilación ({compilerMode || 'gcc'})
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11.5px] text-ink">
                    {compileErr}
                  </pre>
                </div>
              )}

              {testResults && testResults.length > 0 && (
                <div className="space-y-2 rounded-xl border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                      Resultados ({testResults.filter((r) => r.ok).length}/{testResults.length} aprobados)
                    </h3>
                    {compilerMode && (
                      <span className="rounded bg-sunk px-2 py-0.5 font-mono text-[10px] text-ink-faint">
                        motor: {compilerMode}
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

          {tab === 'codigo' && (
            <div className="space-y-3">
              {leccion?.code && (
                <CodePanel
                  code={leccion.code}
                  titulo={`${ficha.id}.c (waltergcc/42-libft)`}
                  maxHeight={520}
                  extra={
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] font-medium text-code-ink hover:bg-white/10"
                    >
                      {copied ? <Check size={12} className="text-ok" /> : <Copy size={12} />}
                      <span>{copied ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  }
                />
              )}
              <p className="text-[11px] text-ink-faint">
                Basado en el repositorio{' '}
                <a
                  href={`https://github.com/waltergcc/42-libft/blob/main/libft/${ficha.id}.c`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono underline hover:text-ink"
                >
                  waltergcc/42-libft/libft/{ficha.id}.c
                </a>{' '}
                siguiendo la Norma 42.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
