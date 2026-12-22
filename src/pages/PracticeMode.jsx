import { useState, useEffect, useId, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Editor from '@/components/editor/EditorDeCodigo'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Play, Trash2, Sparkles, ChevronDown, ChevronUp, Eye, Timer,
  CheckCircle2, XCircle, Circle, Trophy, RotateCcw, Save, X, ClipboardList, BookOpen,
  Microscope, Terminal, Plus, AlertTriangle, Loader2, Box, Zap, Code2, Brain,
  FlaskConical, ShieldAlert, MoreHorizontal, Bug
} from 'lucide-react'
import clsx from 'clsx'
import { siguienteDe } from '@/data/vecinos'
import { useEjercicio } from '@/hooks/useEjercicio'
import { compileAndRun, subscribeWasmCompilerStatus, getWasmCompilerStatus, preloadWasmCompilerIfNeeded } from '@/utils/compiler'
import { classifyFailure } from '@/utils/diagnostics/heuristics'
import { buildFullCode, testHarnesses } from '@/utils/testHarnesses'
import { getDiff, simulators } from '@/utils/simulators/index'
import { useProgressStore } from '@/store/progressStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useUserVariants } from '@/hooks/useUserVariants'
import { useLiveTrace } from '@/hooks/useLiveTrace'
import LevelBadge from '@/components/layout/LevelBadge'
import SubjectViewer from '@/components/exercise/SubjectViewer'
import ImageGenerator from '@/components/exercise/ImageGenerator'
import TraceScene from '@/components/trace/TraceScene'
import DebugLab from '@/components/gdb/DebugLab'
import RunPanel from '@/components/practice/RunPanel'
import PracticeDiagnostics from '@/components/practice/PracticeDiagnostics'
import CampayoMethodCard from '@/components/exercise/CampayoMethodCard'
import AiTutorPanel from '@/components/practice/AiTutorPanel'
import DojoLadder from '@/components/dojo/DojoLadder'
import AlgorithmThinkingGuide from '@/components/exercise/AlgorithmThinkingGuide'
import TranslationUnit from '@/components/practice/TranslationUnit'
import { PanelTabs, PanelTabsMovil } from '@/components/practice/panelTabs'
import { panelDePestana } from '@/components/common/TabStrip'
import EditorToolbar from '@/components/editor/EditorToolbar'
import InteractiveTerminal from '@/components/terminal/InteractiveTerminal'
import { registerCustomMonacoThemes } from '@/components/editor/editorThemes'
import { getPlaceholder } from '@/utils/placeholder'

function safeStorageGet(key, fallback = null) {
  try {
    const val = localStorage.getItem(key)
    return val === null ? fallback : val
  } catch {
    return fallback
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    /* ignore storage quota or private mode restrictions */
  }
}

function countLines(text) {
  if (!text) return 0
  return text.split('\n').length
}

function getDiagnosticScope(exercise, code, lineNumber) {
  if (!exercise || !Number.isInteger(lineNumber)) return 'código generado'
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
  return 'el prefijo del harness'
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

// ─── Diff renderer ────────────────────────────────────────────────────────────
function DiffView({ got, expected }) {
  if (!got && !expected) return null
  const renderStr = (s) => {
    if (s === undefined || s === null) return <span className="text-zinc-400 italic">EOF</span>
    return s.split('').map((c, i) => {
      if (c === '\n') return <span key={i} className="text-blue-400">↵</span>
      if (c === ' ')  return <span key={i} className="bg-red-100 text-red-400">·</span>
      return <span key={i}>{c}</span>
    })
  }
  return (
    <div className="mt-2 rounded-lg overflow-hidden border border-red-200 text-xs font-mono">
      <div className="bg-red-50 px-3 py-1.5 flex gap-6">
        <div><span className="text-red-500 font-semibold">Esperado: </span>{renderStr(expected)}</div>
      </div>
      <div className="bg-orange-50 px-3 py-1.5 flex gap-6">
        <div><span className="text-orange-500 font-semibold">Obtenido: </span>{renderStr(got)}</div>
      </div>
    </div>
  )
}

// ─── Single test row ──────────────────────────────────────────────────────────
const SIGNAL_LABELS = {
  11: 'SIGSEGV (Segmentation fault)',
  8: 'SIGFPE (División por cero)',
  6: 'SIGABRT (Abortado)',
  7: 'SIGBUS (Bus error)',
  9: 'SIGKILL (Tiempo/memoria excedida)',
}

function TestRow({ test, index, exercise, onDebug, autoOpen = false }) {
  const [open, setOpen] = useState(autoOpen)
  const isPending = test.status === 'pending'
  const isPassed  = test.status === 'passed'
  const isFailed  = test.status === 'failed'
  // "simulated": la salida viene del simulador JS, que no ejecuta el código del
  // usuario. Coincide con lo esperado por construcción, así que NO es un aprobado.
  const isSimulated = test.status === 'simulated'

  useEffect(() => {
    if (autoOpen && isFailed) setOpen(true)
  }, [autoOpen, isFailed])

  const diagnostico = isFailed
    ? classifyFailure({
        test,
        result: {
          stdout: test.output ?? '',
          stderr: test.stderr ?? '',
          exitCode: test.exitCode ?? null,
          signal: test.signal ?? null,
          compileError: test.compileError ?? null,
        },
        exercise,
      })
    : null

  const errorTag = isFailed
    ? test.compileError
      ? 'NO COMPILA'
      : test.signal
      ? `SIGNAL ${test.signal}`
      : test.exitCode !== undefined && test.exitCode !== null && test.exitCode !== 0
      ? `EXIT ${test.exitCode}`
      : 'KO'
    : null

  return (
    <motion.div
      layout
      className={clsx(
        'rounded-xl border transition-colors duration-300',
        isPassed    ? 'border-green-200 bg-green-50/70' :
        isFailed    ? 'border-red-200  bg-red-50/80'    :
        isSimulated ? 'border-amber-200 bg-amber-50' :
                      'border-zinc-200 bg-zinc-50'
      )}
    >
      <button
        type="button"
        onClick={() => !isPending && setOpen(o => !o)}
        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left"
      >
        <motion.span
          key={test.status}
          initial={{ scale: 0.5, opacity: 0, x: 0 }}
          animate={
            isFailed ? { scale: 1, opacity: 1, x: [0, -5, 5, -5, 5, 0] }
            : isPassed ? { scale: [0.5, 1.25, 1], opacity: 1, x: 0 }
            : { scale: 1, opacity: 1, x: 0 }
          }
          transition={
            isFailed  ? { opacity: { duration: 0.1 }, scale: { duration: 0.1 }, x: { duration: 0.4, ease: 'easeInOut' } }
            : isPassed ? { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }
            : { type: 'spring', stiffness: 400, damping: 20 }
          }
          className="shrink-0"
        >
          {isPassed    ? <CheckCircle2 size={17} className="text-green-600" /> :
           isFailed    ? <XCircle      size={17} className="text-red-500"   /> :
           isSimulated ? <FlaskConical size={17} className="text-amber-500" /> :
                         <Circle       size={17} className="text-zinc-400"  />}
        </motion.span>
        <span className="flex-1 min-w-0 text-xs sm:text-sm font-medium text-zinc-800 truncate">
          <span className="text-zinc-400 font-mono mr-1.5">#{index + 1}</span>
          {test.descripcion}
        </span>
        {errorTag && (
          <span className="shrink-0 rounded-md bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-700">
            {errorTag}
          </span>
        )}
        {isPassed && (
          <span className="shrink-0 rounded-md bg-green-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-green-700">
            OK
          </span>
        )}
        {isSimulated && (
          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            sin verificar
          </span>
        )}
        {!isPending && isFailed && (
          open ? <ChevronUp size={14} className="text-zinc-400 shrink-0" /> : <ChevronDown size={14} className="text-zinc-400 shrink-0" />
        )}
      </button>

      <AnimatePresence>
        {open && isFailed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden px-3.5 pb-3 space-y-2"
          >
            {/* Error probable / motivo claro estilo Moulinette */}
            {test.signal ? (
              <div className="rounded-lg border border-red-200 bg-white px-2.5 py-2 text-xs text-red-800">
                <p className="font-semibold">
                  💥 Error en ejecución: {SIGNAL_LABELS[test.signal] || `Signal ${test.signal}`}
                </p>
                {test.stderr && (
                  <pre className="mt-1 font-mono text-[11px] text-red-700 whitespace-pre-wrap">{test.stderr}</pre>
                )}
              </div>
            ) : diagnostico ? (
              <div className="rounded-lg border border-red-200/80 bg-white px-2.5 py-2 text-xs space-y-1">
                <p className="font-semibold text-red-700">{diagnostico.titulo}</p>
                {diagnostico.explicacion && (
                  <p className="text-zinc-700 leading-relaxed">{diagnostico.explicacion}</p>
                )}
                {diagnostico.accion && (
                  <p className="text-zinc-800 bg-zinc-50 rounded px-2 py-1 border border-zinc-100">
                    <span className="font-semibold">Pista: </span>
                    {diagnostico.accion}
                  </p>
                )}
              </div>
            ) : null}

            <div className="text-[11px] text-zinc-500">
              Entrada:{' '}
              <code className="font-mono bg-white border border-zinc-200 px-1.5 py-0.5 rounded text-zinc-700">
                {test.entrada?.length ? test.entrada.map((a) => JSON.stringify(String(a))).join(' ') : '(sin args)'}
              </code>
            </div>

            {test.diff && (
              <div className="text-[11px] font-mono text-orange-700">
                Primer carácter distinto en posición {test.diff.position}: esperado {test.diff.expected} vs obtenido {test.diff.got}
              </div>
            )}

            {!test.compileError && (
              <DiffView got={test.output} expected={test.salida} />
            )}

            {test.stderr && !test.signal && (
              <div className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-mono text-red-700 whitespace-pre-wrap">
                stderr: {test.stderr}
              </div>
            )}

            {onDebug && !test.compileError && (
              <div className="pt-0.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => onDebug(test)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100 transition-colors"
                >
                  <Bug size={13} />
                  Depurar este caso paso a paso
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Compile Error Banner ─────────────────────────────────────────────────────
function CompileErrorBanner({
  error,
  diagnostics = [],
  source = '',
  userCode = '',
  exercise,
  onDismiss,
  preferredCompileMode,
  onToggleMock,
}) {
  if (!error) return null
  const primary = diagnostics[0]
  const excerpt = buildCodeExcerpt(source, primary?.line)
  const scope = getDiagnosticScope(exercise, userCode, primary?.line)

  const isServerBusy =
    error.includes('ocupado') ||
    error.includes('OCI runtime') ||
    error.includes('Resource temporarily unavailable') ||
    error.includes('Error de red')

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="shrink-0 bg-red-50 border-t border-red-200 overflow-hidden"
    >
      <div className="px-4 py-2 max-h-48 overflow-auto">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-bold text-red-600">❌ Error de compilación / ejecución</p>
          <button onClick={onDismiss} className="text-red-400 hover:text-red-600 p-0.5">
            <X size={12} />
          </button>
        </div>
        <pre className="text-xs font-mono text-red-700 whitespace-pre-wrap leading-relaxed">{error}</pre>
        
        {isServerBusy && (
          <button
            onClick={() => {
              onToggleMock()
              onDismiss()
            }}
            className="mt-2 flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 transition-all shadow hover:scale-102"
          >
            <Sparkles size={13} className="text-yellow-400 animate-pulse" />
            Activar simulación offline instantánea (Bypassear servidor)
          </button>
        )}

        {primary && (
          <div className="mt-2 rounded-lg border border-red-200 bg-white p-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-zinc-600 mb-2">
              <span className="font-semibold text-red-600">
                Línea {primary.line}{primary.column ? `, columna ${primary.column}` : ''}
              </span>
              <span>·</span>
              <span>{scope}</span>
            </div>
            <div className="space-y-0.5 font-mono text-[11px] leading-5">
              {excerpt.map((line) => (
                <div
                  key={line.number}
                  className={clsx(
                    'grid grid-cols-[3.5rem_1fr] gap-2 rounded px-2',
                    line.active ? 'bg-red-50 text-red-900' : 'text-zinc-500'
                  )}
                >
                  <span className="text-right select-none">{line.number}</span>
                  <span className="whitespace-pre-wrap break-words">{line.text || ' '}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-red-700 font-mono">
              {primary.message}
            </p>
          </div>
        )}
        {diagnostics.length > 1 && (
          <details className="mt-2 text-[11px] text-zinc-500">
            <summary className="cursor-pointer select-none">Ver más detalles</summary>
            <ul className="mt-2 space-y-1 font-mono">
              {diagnostics.slice(1).map((diag, index) => (
                <li key={`${diag.raw}-${index}`}>{diag.raw}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </motion.div>
  )
}

// ─── Save Variant Modal ───────────────────────────────────────────────────────
function SaveVariantModal({ code, onSave, onClose }) {
  const [nombre, setNombre] = useState('')
  const [desc, setDesc]     = useState('')
  const nameRef = useRef(null)

  useEffect(() => { nameRef.current?.focus() }, [])

  const handleSave = () => {
    if (!nombre.trim()) return
    onSave(nombre.trim(), desc.trim(), code)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-md mx-4 p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-zinc-800">💾 Guardar como variante</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1.5">
              Nombre <span className="text-red-400">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              placeholder="Ej: Mi versión con punteros"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1.5">
              Descripción <span className="text-zinc-400">(opcional)</span>
            </label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Notas sobre esta variante..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!nombre.trim()}
            className={clsx(
              'flex-1 py-2 rounded-lg text-sm font-semibold transition-colors',
              nombre.trim()
                ? 'bg-zinc-900 text-white hover:bg-zinc-700'
                : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
            )}
          >
            Guardar variante
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Hint System ─────────────────────────────────────────────────────────────
function HintSystem({ exercise, intentos }) {
  const [openLevel, setOpenLevel] = useState(null)
  const toggle = (n) => setOpenLevel(o => o === n ? null : n)

  const hints = [
    {
      level: 1,
      label: '💡 Pista 1 — La historia del personaje',
      content: exercise?.palacio?.historia || 'No hay historia disponible aún.',
      color: 'purple',
    },
    {
      level: 2,
      label: '🔑 Pista 2 — Las anclas clave',
      content: exercise?.palacio?.anclas || [],
      color: 'blue',
      isAnchors: true,
    },
    {
      level: 3,
      label: '🧩 Pista 3 — Código parcial',
      content: exercise?.versiones?.[0]?.codigo
        ? exercise.versiones[0].codigo.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (m) => {
            return Math.random() > 0.5 ? m : '___'
          })
        : '// Código parcial no disponible aún',
      color: 'orange',
      isCode: true,
    },
  ]

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Pistas</h3>
      {hints.map(hint => (
        <div key={hint.level} className={clsx(
          'rounded-xl border overflow-hidden',
          hint.color === 'purple' ? 'border-purple-200' :
          hint.color === 'blue'   ? 'border-blue-200' :
                                    'border-orange-200'
        )}>
          <button
            onClick={() => toggle(hint.level)}
            className={clsx(
              'w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium',
              hint.color === 'purple' ? 'bg-purple-50 text-purple-700 hover:bg-purple-100' :
              hint.color === 'blue'   ? 'bg-blue-50   text-blue-700   hover:bg-blue-100'   :
                                        'bg-orange-50  text-orange-700  hover:bg-orange-100'
            )}
          >
            {hint.label}
            {openLevel === hint.level ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <AnimatePresence>
            {openLevel === hint.level && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 py-3 bg-white text-sm text-zinc-700 leading-relaxed">
                  {hint.isAnchors && Array.isArray(hint.content) ? (
                    <div className="flex flex-wrap gap-2">
                      {hint.content.map((a, i) => (
                        <span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded-lg font-mono text-xs">{a}</span>
                      ))}
                    </div>
                  ) : hint.isCode ? (
                    <pre className="font-mono text-xs overflow-x-auto bg-zinc-50 rounded-lg p-3 border border-zinc-200">{hint.content}</pre>
                  ) : (
                    <p>{hint.content}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

// ─── Solution Reveal ──────────────────────────────────────────────────────────
function SolutionReveal({ exercise, onUse }) {
  const [revealed, setRevealed] = useState(false)
  const version = exercise?.versiones?.[0]

  return (
    <div className="rounded-xl border border-zinc-200 overflow-hidden">
      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 text-sm font-medium transition-colors"
        >
          <Eye size={16} />
          Ver solución completa
        </button>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between px-4 py-2 bg-amber-50 border-b border-amber-200">
            <span className="text-xs font-semibold text-amber-700">💡 Solución — {version?.nombre || 'Versión clásica'}</span>
            <button
              onClick={() => { onUse(version?.codigo || ''); setRevealed(false) }}
              className="text-xs text-amber-600 hover:text-amber-800 font-medium"
            >
              Copiar al editor →
            </button>
          </div>
          <pre className="text-xs font-mono p-4 bg-white overflow-x-auto text-zinc-700 max-h-64 overflow-y-auto">
            {version?.codigo || '// Solución no disponible aún'}
          </pre>
        </motion.div>
      )}
    </div>
  )
}

// ─── Celebration overlay ──────────────────────────────────────────────────────
function CelebrationOverlay({ show, onClose, nextExercise, onNextExercise }) {
  useEffect(() => {
    if (!show) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [show, onClose])

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop que cierra al hacer clic */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-pointer"
          />

          {/* Modal flotante */}
          <motion.div
            initial={{ scale: 0.8, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-green-200 p-6 sm:p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón de cierre X en la esquina superior derecha */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              title="Cerrar ventana (Esc)"
              aria-label="Cerrar modal"
            >
              <X size={20} />
            </button>

            {/* Icono animado */}
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-6xl mb-3 select-none"
            >
              🏆
            </motion.div>

            <h2 className="text-2xl font-black text-green-700 mb-2">¡Ejercicio dominado!</h2>
            <p className="text-zinc-600 text-sm leading-relaxed mb-4">
              Todos los tests pasaron con éxito. Tu solución cumple con los requisitos y la norma 42.
            </p>

            {/* Emojis festivos */}
            <div className="flex justify-center gap-2 text-2xl mb-6 select-none">
              {['🎉','✨','🎊','⭐','🌟'].map((e, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.08 * i + 0.2 }}
                >{e}</motion.span>
              ))}
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row gap-3">
              {nextExercise && onNextExercise ? (
                <button
                  onClick={() => {
                    onClose()
                    onNextExercise()
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm shadow-md shadow-green-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Siguiente ejercicio</span>
                  <span className="text-xs opacity-90 font-mono">({nextExercise.nombre})</span>
                  <span>→</span>
                </button>
              ) : null}

              <button
                onClick={onClose}
                className={clsx(
                  "py-3 px-5 rounded-xl font-semibold text-sm transition-all border",
                  nextExercise
                    ? "border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700"
                    : "w-full bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-200"
                )}
              >
                Seguir practicando
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function GdbTraceModal({
  open,
  onClose,
  exercise,
  traceState,
  args,
  onRerun,
  source = '',
  tests = [],
  debugContext = null,
  onSelectTest = null,
}) {
  const [vista, setVista] = useState('depurar') // 'depurar' | 'recorrido'
  const { status, error, result } = traceState
  const steps = result?.steps ?? []
  const truncated = steps.some((s) => s.title?.startsWith('⚠'))

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onMouseDown={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="flex h-[96dvh] sm:h-auto sm:max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-2xl sm:rounded-3xl border border-zinc-200 bg-white shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-3.5 sm:px-5 py-3 sm:py-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Depurador real · paso a paso de tu código</p>
                <h2 className="text-base font-semibold text-zinc-800 truncate">
                  {exercise?.nombre || 'Traza de ejecución'}
                  <span className="ml-2 text-xs font-mono font-normal text-zinc-500">
                    argv: [{args.map((a) => JSON.stringify(a)).join(', ')}]
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-white p-0.5">
                  {[['depurar', 'Depurar'], ['recorrido', 'Ver']].map(([v, etiqueta]) => (
                    <button
                      key={v}
                      onClick={() => setVista(v)}
                      className={clsx(
                        'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                        vista === v ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-800'
                      )}
                    >
                      {etiqueta}
                    </button>
                  ))}
                </div>
                <button
                  onClick={onRerun}
                  disabled={status === 'running'}
                  className={clsx(
                    'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                    status === 'running'
                      ? 'border-zinc-200 bg-zinc-50 text-zinc-400 cursor-not-allowed'
                      : 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100'
                  )}
                  title="Volver a ejecutar con los args actuales"
                >
                  {status === 'running' ? 'Trazando…' : 'Re-ejecutar'}
                </button>
                <button
                  onClick={onClose}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-50"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* Selector rápido de casos de prueba para depurar cualquier caso con 1 clic */}
            {tests.length > 0 && onSelectTest && (
              <div className="flex items-center gap-1.5 overflow-x-auto border-b border-zinc-200 bg-white px-4 py-2 text-xs shrink-0">
                <span className="text-[11px] font-semibold text-zinc-500 shrink-0 mr-1">
                  Probar caso:
                </span>
                {tests.map((t, idx) => {
                  const isActive = debugContext?.test?.id === t.id
                  const isFail = t.status === 'failed'
                  const isPass = t.status === 'passed'
                  return (
                    <button
                      key={t.id ?? idx}
                      type="button"
                      disabled={status === 'running'}
                      onClick={() => onSelectTest(t)}
                      className={clsx(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors shrink-0 disabled:opacity-50',
                        isActive
                          ? 'border-zinc-900 bg-zinc-900 text-white font-semibold'
                          : isFail
                          ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : isPass
                          ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                      )}
                      title={t.descripcion}
                    >
                      <span>#{idx + 1}</span>
                      {isFail && <span>✗</span>}
                      {isPass && <span>✓</span>}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="max-h-[82vh] overflow-y-auto bg-zinc-50 p-4 space-y-3">
              {/* Resumen de por qué falló el caso seleccionado */}
              {debugContext?.test && (
                <div className={clsx(
                  'rounded-xl border p-3.5 text-xs space-y-2',
                  debugContext.test.status === 'failed'
                    ? 'border-red-200 bg-red-50/70'
                    : debugContext.test.status === 'passed'
                    ? 'border-green-200 bg-green-50/70'
                    : 'border-zinc-200 bg-white'
                )}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-zinc-800">
                      {debugContext.test.status === 'failed'
                        ? `Por qué falla: ${debugContext.diagnostico?.titulo || debugContext.test.descripcion}`
                        : debugContext.test.descripcion}
                    </div>
                    <code className="text-[11px] font-mono text-zinc-500">
                      entrada: {debugContext.test.entrada?.length ? debugContext.test.entrada.map((a) => JSON.stringify(String(a))).join(' ') : '(sin args)'}
                    </code>
                  </div>

                  {debugContext.test.status === 'failed' && debugContext.diagnostico?.explicacion && (
                    <p className="text-zinc-700 leading-relaxed">
                      {debugContext.diagnostico.explicacion}
                    </p>
                  )}
                  {debugContext.test.status === 'failed' && debugContext.diagnostico?.accion && (
                    <p className="rounded-lg border border-red-200/70 bg-white/80 px-2.5 py-1.5 text-zinc-800">
                      <span className="font-semibold">Qué revisar paso a paso: </span>
                      {debugContext.diagnostico.accion}
                    </p>
                  )}

                  {debugContext.test.status === 'failed' && (
                    <DiffView got={debugContext.test.output ?? result?.stdout ?? ''} expected={debugContext.test.salida} />
                  )}
                </div>
              )}

              {status === 'running' && (
                <div className="rounded-xl border border-dashed border-purple-200 bg-white p-8 text-center text-purple-600">
                  <Loader2 size={20} className="mx-auto mb-2 animate-spin" />
                  Instrumentando y ejecutando tu código en Clang WebAssembly…
                </div>
              )}
              {status === 'error' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  <div className="flex items-center gap-2 font-semibold mb-1">
                    <AlertTriangle size={14} />
                    No se pudo generar la traza
                  </div>
                  <p>{error}</p>
                  {result?.compileError && (
                    <pre className="mt-3 max-h-40 overflow-auto rounded bg-white p-2 text-[11px] font-mono leading-snug text-zinc-700">
                      {result.compileError}
                    </pre>
                  )}
                </div>
              )}
              {(status === 'done' || status === 'cached') && steps.length > 0 && (
                <>
                  {truncated && (
                    <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      ⚠ La traza fue truncada a 8000 pasos. El programa siguió ejecutándose pero ya no estamos registrando.
                    </div>
                  )}
                  {vista === 'depurar' ? (
                    <DebugLab
                      code={source}
                      steps={steps}
                      file={exercise?.archivosEsperados?.[0] || `${exercise?.id || 'programa'}.c`}
                      autoStart
                    />
                  ) : (
                    <TraceScene
                      steps={steps}
                      source={source}
                      stdout={result?.stdout || ''}
                      args={args}
                      desglose={exercise?.desglose}
                      exerciseId={exercise?.id}
                    />
                  )}
                </>
              )}
              {status === 'idle' && (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-400">
                  Pulsa "Re-ejecutar" para generar la traza.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── useTimer ─────────────────────────────────────────────────────────────────
function useTimer() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const ref = useRef(null)
  const start = useCallback(() => { setRunning(true) }, [])
  useEffect(() => {
    if (running) ref.current = setInterval(() => setSeconds(s => s + 1), 1000)
    else clearInterval(ref.current)
    return () => clearInterval(ref.current)
  }, [running])
  const fmt = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  return { seconds, fmt, start, running }
}

const C_QUICK_KEYS = [
  { label: '{ }', code: '{\n\t\n}' },
  { label: ';', code: ';' },
  { label: '*', code: '*' },
  { label: '&', code: '&' },
  { label: '->', code: '->' },
  { label: '( )', code: '()' },
  { label: '[ ]', code: '[]' },
  { label: '" "', code: '""' },
  { label: "' '", code: "''" },
  { label: '=', code: ' = ' },
  { label: '==', code: ' == ' },
  { label: '!=', code: ' != ' },
  { label: '<', code: ' < ' },
  { label: '>', code: ' > ' },
  { label: '\\0', code: "'\\0'" },
  { label: '\\n', code: "'\\n'" },
  { label: 'Tab', code: '\t' },
  { label: '++', code: '++' },
  { label: '//', code: '// ' },
]

/* ─── PracticeMode ─────────────────────────────────────────────────────────────

   Dos piezas, y la frontera importa.

   El CUERPO (`CuerpoPractica`) recibe el ejercicio ya cargado y nunca lo ve
   nulo. Arranca tres estados con `useState(() => ...)` leyendo `exercise`:
   el código del editor, los tests y los argumentos. Un inicializador perezoso
   corre UNA vez, al montar, así que si el ejercicio llegara después se
   quedarían vacíos para siempre.

   El ENVOLTORIO baja el ejercicio —antes esta página importaba el barril de
   los 56— y no monta el cuerpo hasta tenerlo. Y lo monta con `key={id}`: al
   pasar de un ejercicio al siguiente React desmonta y vuelve a montar, así
   que esos inicializadores corren de nuevo con el ejercicio nuevo. Sin la
   `key` el cuerpo sobrevivía al cambio de ruta con el código, los tests y
   los argumentos del ejercicio ANTERIOR, y el autoguardado escribía ese
   código encima del borrador del nuevo.
   ──────────────────────────────────────────────────────────────────────────── */
export default function PracticeMode() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { ejercicio, cargando } = useEjercicio(id)

  if (cargando) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-50">
        <p className="text-zinc-400 text-sm animate-pulse">Cargando el ejercicio…</p>
      </div>
    )
  }

  if (!ejercicio) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-50">
        <div className="text-center">
          <p className="text-zinc-400 text-lg">Ejercicio no encontrado</p>
          <button onClick={() => navigate('/')} className="mt-4 text-sm text-blue-600 hover:underline">
            ← Volver al inicio
          </button>
        </div>
      </div>
    )
  }

  return <CuerpoPractica key={id} exercise={ejercicio} nextExercise={siguienteDe(id)} />
}

function CuerpoPractica({ exercise, nextExercise }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { marcarEstado, registrarIntento, ejercicios } = useProgressStore()
  const progreso = ejercicios[id]
  const strictMoulinette = useSettingsStore(s => s.strictMoulinette)
  const toggleStrictMoulinette = useSettingsStore(s => s.toggleStrictMoulinette)
  const timer = useTimer()
  const { saveVariant } = useUserVariants(id)

  const handleInsertSymbol = useCallback((textToInsert) => {
    if (editorRef.current) {
      const editor = editorRef.current
      const selection = editor.getSelection()
      const op = {
        range: selection,
        text: textToInsert,
        forceMoveMarkers: true,
      }
      editor.executeEdits('quick-symbols', [op])
      editor.focus()
    } else {
      setCode(prev => prev + textToInsert)
    }
  }, [])

  const STORAGE_KEY = `42prep-code-${id}`
  const ARGS_KEY = `42prep-args-${id}`

  // Compile preference: auto (compiler endpoints) or mock (local offline JS simulator)
  const [preferredCompileMode, setPreferredCompileMode] = useState(() => {
    return safeStorageGet(`42prep-preferred-compile-mode-${id}`, 'auto')
  })

  useEffect(() => {
    safeStorageSet(`42prep-preferred-compile-mode-${id}`, preferredCompileMode)
  }, [preferredCompileMode, id])

  // Sidebar resizing and collapse states
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const val = safeStorageGet(`42prep-sidebar-width-${id}`)
    const num = val ? Number(val) : 384
    return Number.isFinite(num) && num >= 260 && num <= 760 ? num : 384
  })
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return safeStorageGet(`42prep-sidebar-collapsed-${id}`) === 'true'
  })

  useEffect(() => {
    safeStorageSet(`42prep-sidebar-width-${id}`, sidebarWidth)
  }, [sidebarWidth, id])

  useEffect(() => {
    safeStorageSet(`42prep-sidebar-collapsed-${id}`, isSidebarCollapsed)
  }, [isSidebarCollapsed, id])

  // Mobile layout state
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const [activeMobileTab, setActiveMobileTab] = useState(null) // null | 'enunciado' | 'moulinette' | 'run' | 'mnemotecnia' | 'tutor'

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Resize drag event handlers for desktop
  const isResizingRef = useRef(false)

  const handleMouseMove = useCallback((e) => {
    if (!isResizingRef.current) return
    const newWidth = window.innerWidth - e.clientX
    if (newWidth >= 280 && newWidth <= 700) {
      setSidebarWidth(newWidth)
      setIsSidebarCollapsed(false)
    } else if (newWidth < 140) {
      setIsSidebarCollapsed(true)
    }
  }, [])

  const handleMouseUp = useCallback(() => {
    isResizingRef.current = false
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }, [handleMouseMove])

  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    isResizingRef.current = true
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [handleMouseMove, handleMouseUp])

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  // Editor state
  const [code, setCode] = useState(() => safeStorageGet(STORAGE_KEY) || getPlaceholder(exercise))
  const editorRef = useRef(null)

  // ─── Personalización del Editor & Terminal 42 ────────────────────────────
  const [editorTheme, setEditorTheme] = useState(() => {
    return safeStorageGet('42prep-editor-theme', 'vs-dark')
  })
  const [editorLanguage, setEditorLanguage] = useState('c')
  const [editorFontSize, setEditorFontSize] = useState(() => {
    const val = safeStorageGet('42prep-editor-fontsize')
    const num = val ? Number(val) : 13
    return Number.isFinite(num) && num >= 10 && num <= 24 ? num : 13
  })
  const [editorTabSize, setEditorTabSize] = useState(4)
  const [editorInsertSpaces, setEditorInsertSpaces] = useState(false)
  const [editorMinimap, setEditorMinimap] = useState(false)
  const [editorWordWrap, setEditorWordWrap] = useState('off')
  const [editorLineNumbers, setEditorLineNumbers] = useState('on')
  const [isTerminalOpen, setIsTerminalOpen] = useState(() => {
    const saved = safeStorageGet('42prep-terminal-open')
    if (saved === 'true') return true
    if (saved === 'false') return false
    return typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  })
  const [isFullscreenEditor, setIsFullscreenEditor] = useState(false)
  const [showTranslationUnit, setShowTranslationUnit] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [debugContext, setDebugContext] = useState(null)
  const moreMenuRef = useRef(null)

  useEffect(() => {
    safeStorageSet('42prep-terminal-open', String(isTerminalOpen))
  }, [isTerminalOpen])

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  // Registrar temas custom de Monaco
  const handleEditorWillMount = useCallback((monaco) => {
    registerCustomMonacoThemes(monaco)
  }, [])

  // Atajo de teclado global Ctrl+` o Cmd+` para alternar la terminal
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '`' || e.key === 'ñ')) {
        e.preventDefault()
        setIsTerminalOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  const handleFormatCode = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.getAction('editor.action.formatDocument')?.run()
    }
  }, [])

  const handleResetCode = useCallback(() => {
    if (window.confirm('¿Restaurar la plantilla inicial del ejercicio? Se perderán los cambios actuales no guardados.')) {
      const placeholder = getPlaceholder(exercise)
      setCode(placeholder)
      if (editorRef.current) {
        editorRef.current.setValue(placeholder)
      }
    }
  }, [exercise])

  const handleCopyCode = useCallback(() => {
    const current = editorRef.current?.getValue() || code
    navigator.clipboard.writeText(current)
  }, [code])

  // Tests state
  const [tests, setTests] = useState(() =>
    (exercise?.tests || []).map(t => ({ ...t, status: 'pending', output: null, diff: null }))
  )
  const [isRunning, setIsRunning]     = useState(false)
  const [intentos, setIntentos]       = useState(0)
  const [celebrate, setCelebrate]     = useState(false)
  const [unverifiedRun, setUnverifiedRun] = useState(false)
  const [traceSource, setTraceSource] = useState('')
  const [compileError, setCompileError] = useState(null)
  const [compileDiagnostics, setCompileDiagnostics] = useState([])
  const [compileSource, setCompileSource] = useState('')
  const [compileUserCode, setCompileUserCode] = useState('')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showGdbTrace, setShowGdbTrace] = useState(false)

  // Run-with-params state
  const [args, setArgs] = useState(() => {
    try {
      const stored = JSON.parse(safeStorageGet(ARGS_KEY, 'null') || 'null')
      if (Array.isArray(stored)) return stored
    } catch {}
    return exercise?.tests?.[0]?.entrada?.map(String) ?? []
  })
  const [stdin, setStdin] = useState('')
  const [runResult, setRunResult] = useState(null)
  const [runStatus, setRunStatus] = useState('idle') // idle | running | done

  useEffect(() => {
    safeStorageSet(ARGS_KEY, JSON.stringify(args))
  }, [args, ARGS_KEY])

  // Live trace hook (Python-Tutor-style stepper)
  const liveTrace = useLiveTrace()

  const uidPanel = useId().replace(/:/g, '')
  const [activeTab, setActiveTab] = useState('enunciado') // 'enunciado' | 'moulinette' | 'mnemotecnia' | 'run' | 'tutor'
  const [compileMode, setCompileMode] = useState(null)
  const [wasmStatus, setWasmStatus] = useState(() => getWasmCompilerStatus())

  useEffect(() => subscribeWasmCompilerStatus(setWasmStatus), [])

  // Precargar Clang WebAssembly en segundo plano en producción (sin GCC local)
  useEffect(() => {
    const t = setTimeout(() => { preloadWasmCompilerIfNeeded() }, 600)
    return () => clearTimeout(t)
  }, [])

  // Track whether all passed using a ref to avoid stale closure in async handleCompile
  const allPassedRef = useRef(false)

  const passedCount = tests.filter(t => t.status === 'passed').length
  const allPassed   = tests.length > 0 && passedCount === tests.length

  // Auto-save code to localStorage
  useEffect(() => {
    safeStorageSet(STORAGE_KEY, code)
  }, [code, STORAGE_KEY])

  // Ctrl+Enter to compile
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        handleCompile()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  const handleCompile = async (forceMockMode = null) => {
    if (isRunning || !exercise) return
    if (!timer.running) timer.start()
    setIsRunning(true)
    setCompileError(null)
    setCompileDiagnostics([])
    setCompileSource('')
    setCompileUserCode('')
    setIntentos(i => i + 1)
    
    if (isMobile) {
      setActiveMobileTab('moulinette')
    } else {
      setActiveTab('moulinette') // Switch to Moulinette tab to see run details
    }

    // Reset all tests to pending
    setUnverifiedRun(false)
    setTests(exercise.tests.map(t => ({ ...t, status: 'pending', output: null, diff: null })))
    allPassedRef.current = false

    // Build code to send (append test harness for funcion-type)
    const fullCode = buildFullCode(exercise.id, exercise.tipoEntrega, code)
    setCompileSource(fullCode)
    setCompileUserCode(code)

    let hadError = false
    let passedAll = true
    let anyUnverified = false

    const forceMock = forceMockMode === 'mock' || preferredCompileMode === 'mock'

    // Run tests sequentially — Wandbox can't handle many parallel container launches
    for (let i = 0; i < exercise.tests.length; i++) {
      const test = exercise.tests[i]

      let result
      try {
        if (forceMock) {
          // Simulate using native JS simulation
          const simulateFn = simulators[exercise.id]
          const stdout = simulateFn ? simulateFn(test.entrada) : ''
          result = {
            compileError: null,
            compileDiagnostics: [],
            stdout,
            stderr: '',
            exitCode: 0,
            signal: null,
            mode: 'mock',
          }
        } else {
          result = await compileAndRun(fullCode, test.entrada, exercise.id, {
            compilerOptionRaw: strictMoulinette ? '-Wall\n-Wextra\n-Werror' : '',
          })
        }
        if (result && result.mode) {
          setCompileMode(result.mode)
        }
      } catch (err) {
        hadError = true
        passedAll = false
        setCompileError(`Error de red: ${err.message}\n\nVerifica tu conexión o intenta de nuevo.`)
        setTests(prev => prev.map(t => ({ ...t, status: t.status === 'pending' ? 'failed' : t.status, diff: t.status === 'pending' ? null : t.diff })))
        break
      }

      if (result.compileError) {
        hadError = true
        passedAll = false
        const isServerBusy = result.compileError.includes('OCI runtime') || result.compileError.includes('Resource temporarily unavailable')
        setCompileError(
          isServerBusy
            ? 'El servidor de compilación está ocupado. Intenta de nuevo en unos segundos o activa la simulación offline.'
            : result.compileError
        )
        setCompileDiagnostics(result.compileDiagnostics || [])
        // Cada test queda marcado como failed con el compileError adjunto,
        // para que PracticeDiagnostics pueda razonar sobre él.
        setTests(prev => prev.map(t => ({
          ...t,
          status: 'failed',
          output: '',
          diff: null,
          compileError: result.compileError,
        })))
        break
      }

      // `verified === false` significa que la salida NO proviene de ejecutar el
      // código del usuario (simulador offline). Coincidir con lo esperado no
      // demuestra nada, así que ese test no puede contar como aprobado.
      const verified = result.verified !== false
      const matches = result.stdout === test.salida
      const passed = verified && matches
      if (!passed) passedAll = false
      if (!verified) anyUnverified = true
      const diff = matches ? null : getDiff(result.stdout, test.salida)

      setTests(prev => {
        const next = [...prev]
        next[i] = {
          ...next[i],
          status: !verified ? 'simulated' : passed ? 'passed' : 'failed',
          output: result.stdout,
          diff,
          // Campos extra para heurísticas de PracticeDiagnostics. Son aditivos
          // y no afectan al resto del flujo.
          stderr: result.stderr ?? '',
          exitCode: result.exitCode ?? null,
          signal: result.signal ?? null,
          compileError: null,
        }
        return next
      })
    }

    setIsRunning(false)
    setUnverifiedRun(anyUnverified)
    // Un ejercicio solo se da por dominado si TODOS los tests se ejecutaron de
    // verdad. Con el simulador offline no se registra intento ni se celebra:
    // sería premiar al usuario por código que nadie ha compilado.
    if (anyUnverified) {
      marcarEstado(id, 'practicando')
      if (!hadError) setCompileDiagnostics([])
      return
    }
    registrarIntento(id, passedAll)
    if (!hadError) setCompileDiagnostics([])
    if (passedAll && !hadError) {
      marcarEstado(id, 'dominado')
      setCelebrate(true)
    } else {
      marcarEstado(id, 'practicando')
    }
  }

  const handleClear = () => {
    const placeholder = getPlaceholder(exercise)
    setCode(placeholder)
    setCompileError(null)
    setCompileDiagnostics([])
    setCompileSource('')
    setCompileUserCode('')
    setTests((exercise?.tests || []).map(t => ({ ...t, status: 'pending', output: null, diff: null })))
  }

  const handleRunWithArgs = async () => {
    if (!exercise || runStatus === 'running') return
    setRunStatus('running')
    setRunResult(null)

    if (preferredCompileMode === 'mock') {
      const simulateFn = simulators[exercise.id]
      const stdout = simulateFn ? simulateFn(args) : ''
      setRunResult({
        compileError: null,
        stdout,
        stderr: '',
        exitCode: 0,
        signal: null,
        compileMessage: '',
        mode: 'mock',
      })
      setRunStatus('done')
      return
    }

    const fullCode = buildFullCode(exercise.id, exercise.tipoEntrega, code)
    try {
      const result = await compileAndRun(fullCode, args, exercise.id, { stdin })
      setRunResult(result)
    } catch (err) {
      setRunResult({
        compileError: null,
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
        compileMessage: '',
        networkError: err.message,
      })
    } finally {
      setRunStatus('done')
    }
  }

  const handleTrace = async () => {
    if (!exercise) return
    setDebugContext(null)
    setShowGdbTrace(true)
    const fullCode = buildFullCode(exercise.id, exercise.tipoEntrega, code)
    setTraceSource(fullCode)
    await liveTrace.run(fullCode, args, stdin, exercise.id)
  }

  const handleDebugTest = async (test) => {
    if (!exercise || !test) return
    const testArgs = (test.entrada || []).map(String)
    setArgs(testArgs)
    const diagnostico = test.status === 'failed'
      ? classifyFailure({
          test,
          result: {
            stdout: test.output ?? '',
            stderr: test.stderr ?? '',
            exitCode: test.exitCode ?? null,
            signal: test.signal ?? null,
            compileError: test.compileError ?? null,
          },
          exercise,
        })
      : null
    setDebugContext({ test, diagnostico })
    setShowGdbTrace(true)
    const fullCode = buildFullCode(exercise.id, exercise.tipoEntrega, code)
    setTraceSource(fullCode)
    await liveTrace.run(fullCode, testArgs, stdin, exercise.id)
  }

  const handleUseSolution = (solutionCode) => {
    setCode(solutionCode)
    setCompileError(null)
    setCompileDiagnostics([])
    setCompileSource('')
    setCompileUserCode('')
  }

  // Estado badge (con fallback seguro si viene un valor inesperado desde nube/localStorage)
  const ESTADO_BADGES = {
    no_iniciado: { label: 'Sin empezar',  cls: 'bg-zinc-100 text-zinc-500' },
    estudiando:  { label: 'Estudiando',   cls: 'bg-blue-100 text-blue-600' },
    practicando: { label: 'Practicando',  cls: 'bg-orange-100 text-orange-600' },
    dominado:    { label: '✓ Dominado',   cls: 'bg-green-100 text-green-700' },
  }
  const estadoBadge = ESTADO_BADGES[progreso?.estado] || ESTADO_BADGES.no_iniciado

  const renderTabContent = (tabName) => {
    switch (tabName) {
      case 'enunciado':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ClipboardList size={16} className="text-zinc-500" />
              <h2 className="font-bold text-sm text-zinc-800">Enunciado del Ejercicio</h2>
            </div>
            <SubjectViewer
              exercise={exercise}
              exerciseId={exercise.id}
              subject={exercise.subject}
              subjectEs={exercise.subjectEs}
              funcionesPermitidas={exercise.funcionesPermitidas}
              archivosEsperados={exercise.archivosEsperados}
            />

            {/* Lógica y Razonamiento Conceptual */}
            {exercise.razonamiento && (
              <div className="card p-4 space-y-3 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 text-zinc-800">
                  <span className="text-base">💡</span>
                  <h3 className="font-bold text-xs uppercase tracking-wider text-zinc-700">Lógica y Razonamiento</h3>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
                  {exercise.razonamiento.porQue}
                </p>

                {exercise.razonamiento.qa && exercise.razonamiento.qa.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-zinc-100 space-y-2">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Preguntas y Respuestas Clave</h4>
                    <div className="space-y-2">
                      {exercise.razonamiento.qa.map((qaItem, idx) => (
                        <details key={idx} className="group border border-zinc-100 rounded-xl bg-zinc-50/50 p-2.5 overflow-hidden transition-all duration-200">
                          <summary className="font-semibold text-xs text-zinc-700 cursor-pointer list-none flex items-center justify-between outline-none">
                            <span>{qaItem.pregunta}</span>
                            <span className="transition-transform group-open:rotate-180 text-zinc-400 font-mono text-[10px]">&gt;</span>
                          </summary>
                          <div className="mt-2 text-xs text-zinc-500 leading-relaxed border-t border-zinc-100/80 pt-2">
                            {qaItem.respuesta}
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      case 'moulinette':
        return (
          <div className="space-y-4">
            {/* Tests header */}
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-zinc-800 flex items-center gap-2 text-sm">
                <Trophy size={16} className="text-amber-500" />
                Tests de la Moulinette
              </h2>
              <span className={clsx(
                'text-sm font-bold tabular-nums',
                allPassed ? 'text-green-600' : 'text-zinc-500'
              )}>
                {passedCount}/{tests.length}
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
              <motion.div
                className={clsx('h-full rounded-full', allPassed ? 'bg-green-500' : 'bg-blue-500')}
                animate={{ width: tests.length ? `${(passedCount / tests.length) * 100}%` : '0%' }}
                transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              />
            </div>

            {/* Compilation mode indicator */}
            <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-50 border border-zinc-100 p-2 rounded-xl">
              <span className={clsx(
                'w-2 h-2 rounded-full inline-block shrink-0',
                isRunning && wasmStatus.state === 'downloading' ? 'bg-emerald-500 animate-pulse' :
                compileMode === 'local' ? 'bg-green-500 animate-pulse' :
                compileMode === 'wasm' ? 'bg-emerald-500' :
                compileMode === 'judge0' ? 'bg-indigo-500 animate-pulse' :
                compileMode === 'wandbox' ? 'bg-blue-500' :
                compileMode === 'mock' ? 'bg-orange-500 animate-pulse' :
                'bg-zinc-300'
              )}></span>
              <span>
                {isRunning && wasmStatus.state === 'downloading'
                  ? `Descargando compilador Clang en tu navegador… ${wasmStatus.percent}% (solo la primera vez)`
                  : compileMode === 'local' ? 'Verificación local en tu entorno con gcc'
                  : compileMode === 'wasm' ? 'Compilador Clang integrado en tu navegador (WebAssembly)'
                  : compileMode === 'judge0' ? 'Verificación remota en la nube (Judge0 GCC 42)'
                  : compileMode === 'wandbox' ? 'Verificación remota (Wandbox API)'
                  : compileMode === 'mock' ? 'Modo de simulación offline (Fallbacks activos)'
                  : 'Listo para compilar tu solución'}
              </span>
            </div>

            {/* Diagnóstico: "siguiente cosa que arreglar" — sólo aparece si hay
                tests fallidos y aporta una sugerencia heurística por cada uno. */}
            <PracticeDiagnostics
              tests={tests}
              exercise={exercise}
              onDebug={handleDebugTest}
              onInspect={(test) => {
                setArgs((test.entrada || []).map(String))
                if (isMobile) {
                  setActiveMobileTab('run')
                } else {
                  setActiveTab('run')
                }
              }}
            />

            {/* Separator */}
            <div className="h-px bg-zinc-100" />

            {/* Test list */}
            {tests.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-6">Sin tests definidos aún para este ejercicio.</p>
            ) : (
              <div className="space-y-2">
                {tests.map((test, i) => {
                  const firstFailIdx = tests.findIndex((t) => t.status === 'failed')
                  return (
                    <TestRow
                      key={test.id || i}
                      test={test}
                      index={i}
                      exercise={exercise}
                      onDebug={handleDebugTest}
                      autoOpen={i === firstFailIdx}
                    />
                  )
                })}
              </div>
            )}

            {/* Session stats */}
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-4 mt-6">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Estadísticas de la sesión</h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-black text-zinc-800">{intentos}</p>
                  <p className="text-[10px] font-semibold text-zinc-500">Intentos</p>
                </div>
                <div>
                  <p className="text-lg font-black text-zinc-800">{timer.fmt}</p>
                  <p className="text-[10px] font-semibold text-zinc-500">Tiempo</p>
                </div>
                <div>
                  <p className="text-lg font-black text-green-600">{passedCount}</p>
                  <p className="text-[10px] font-semibold text-zinc-500">Tests ✓</p>
                </div>
              </div>
            </div>
          </div>
        )
      case 'run':
        return (
          <RunPanel
            args={args}
            setArgs={setArgs}
            stdin={stdin}
            setStdin={setStdin}
            onRun={handleRunWithArgs}
            onTrace={handleTrace}
            running={runStatus === 'running'}
            tracing={liveTrace.status === 'running'}
            result={runResult?.networkError ? null : runResult}
            traceError={runResult?.networkError ? `Error de red: ${runResult.networkError}` : null}
            tests={exercise.tests}
            exercise={exercise}
          />
        )
      case 'mnemotecnia':
        return (
          <div className="space-y-4">
            <CampayoMethodCard exercise={exercise} />
            
            <div className="h-px bg-zinc-100 my-4" />
            <ImageGenerator exercise={exercise} />

            <div className="h-px bg-zinc-100 my-4" />

            {/* Hint system */}
            <HintSystem exercise={exercise} intentos={intentos} />

            {/* Solution reveal */}
            {intentos >= 3 && !allPassed && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                <SolutionReveal exercise={exercise} onUse={handleUseSolution} />
              </motion.div>
            )}
          </div>
        )
      case 'dojo3d': {
        return (
          <div className="space-y-5">
            {/* Pensamiento Algorítmico y Animación Visual (adaptada a panel/móvil) */}
            <AlgorithmThinkingGuide exercise={exercise} compact />

            {/* Antes aquí había un visualizador 3D que elegía la escena por
                palabras clave del `id`: 56 ejercicios repartidos en 8
                arquetipos, así que casi nadie veía su propio ejercicio. El
                recorrido sale ahora de la traza real del código del alumno. */}
            <div className="pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={handleTrace}
                disabled={liveTrace.status === 'running'}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-accent-line bg-accent-soft px-4 py-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-soft/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={15} />
                {liveTrace.status === 'running'
                  ? 'Trazando tu código…'
                  : 'Ver el recorrido de TU código'}
              </button>
              <p className="mt-2 text-center text-[11px] leading-snug text-zinc-500">
                Compila tu código instrumentado y dibuja, paso a paso, lo que
                recorre de verdad con los argumentos actuales.
              </p>
            </div>

            <div className="h-px bg-zinc-100 my-2" />

            {/* Dojo Ladder: 5 pasos (Predice, Investiga, Reconstruye, Modifica, Crea) */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm">🥋</span>
                <h4 className="font-bold text-xs uppercase tracking-wider text-zinc-700">
                  Escalera Didáctica de Práctica
                </h4>
              </div>
              <DojoLadder exercise={exercise} currentCode={code} />
            </div>
          </div>
        )
      }
      case 'tutor':
        return (
          <AiTutorPanel
            exercise={exercise}
            getCurrentCode={() => editorRef.current?.getValue() || ''}
            tests={tests}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col h-screen bg-zinc-50 overflow-hidden">
      <CelebrationOverlay
        show={celebrate}
        onClose={() => setCelebrate(false)}
        nextExercise={nextExercise}
        onNextExercise={() => {
          if (nextExercise) {
            navigate(`/practicar/${nextExercise.id}`)
          }
        }}
      />
      <GdbTraceModal
        open={showGdbTrace}
        onClose={() => setShowGdbTrace(false)}
        exercise={exercise}
        traceState={liveTrace}
        args={args}
        onRerun={() => (debugContext?.test ? handleDebugTest(debugContext.test) : handleTrace())}
        source={traceSource}
        tests={tests}
        debugContext={debugContext}
        onSelectTest={handleDebugTest}
      />

      {showSaveModal && (
        <SaveVariantModal
          code={code}
          onSave={saveVariant}
          onClose={() => setShowSaveModal(false)}
        />
      )}

      {/* ── Top header ── */}
      <header className="flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 bg-white border-b border-zinc-200 shrink-0">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={() => navigate(`/ejercicio/${id}`)}
            className="flex items-center gap-1 text-xs sm:text-sm text-zinc-500 hover:text-zinc-800 transition-colors shrink-0"
            aria-label="Volver al estudio"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Volver</span>
          </button>
          <div className="w-px h-4 sm:h-5 bg-zinc-200 shrink-0" />
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="text-sm sm:text-base shrink-0">{exercise.palacio?.emoji}</span>
            <span className="font-semibold text-xs sm:text-sm text-zinc-800 font-mono truncate max-w-[130px] sm:max-w-none">{exercise.nombre}</span>
            <LevelBadge nivel={exercise.nivel} tamaño="sm" />
            <span className={clsx('text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 hidden xs:inline-block', estadoBadge.cls)}>
              {estadoBadge.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-4 text-xs text-zinc-500 hidden md:flex">
            <span>Intentos: <strong className="text-zinc-700">{intentos}</strong></span>
            <span>Tests: <strong className="text-green-600">{passedCount}</strong>/<strong className="text-zinc-700">{tests.length}</strong></span>
          </div>
          <div className="flex items-center gap-1 text-xs sm:text-sm font-mono text-zinc-600 bg-zinc-100 px-2.5 sm:px-3 py-1 rounded-full">
            <Timer size={13} />
            {timer.fmt}
          </div>
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-700 p-1 sm:p-0"
            title="Limpiar y reiniciar"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* ── Main 2-column layout ── */}
      <div className="flex flex-1 overflow-hidden relative">

        {/* ── LEFT: Editor & Terminal ── */}
        <div className={clsx(
          "flex flex-col flex-1 min-w-0 border-r border-zinc-200 transition-all",
          isFullscreenEditor && "fixed inset-0 z-50 bg-zinc-900"
        )}>
          {/* Barra de herramientas IDE (Temas VS Code, Lenguajes, Ajustes) */}
          <EditorToolbar
            filename={`${exercise.id}.c`}
            theme={editorTheme}
            onThemeChange={(t) => {
              setEditorTheme(t)
              safeStorageSet('42prep-editor-theme', t)
            }}
            language={editorLanguage}
            onLanguageChange={setEditorLanguage}
            fontSize={editorFontSize}
            onFontSizeChange={(s) => {
              setEditorFontSize(s)
              safeStorageSet('42prep-editor-fontsize', String(s))
            }}
            tabSize={editorTabSize}
            onTabSizeChange={setEditorTabSize}
            insertSpaces={editorInsertSpaces}
            onInsertSpacesChange={setEditorInsertSpaces}
            minimap={editorMinimap}
            onMinimapToggle={() => setEditorMinimap(prev => !prev)}
            wordWrap={editorWordWrap}
            onWordWrapToggle={() => setEditorWordWrap(prev => prev === 'on' ? 'off' : 'on')}
            lineNumbers={editorLineNumbers}
            onLineNumbersToggle={() => setEditorLineNumbers(prev => prev === 'on' ? 'off' : 'on')}
            onFormatCode={handleFormatCode}
            onResetCode={handleResetCode}
            onCopyCode={handleCopyCode}
            isTerminalOpen={isTerminalOpen}
            onToggleTerminal={() => setIsTerminalOpen(prev => !prev)}
            isFullscreen={isFullscreenEditor}
            onToggleFullscreen={() => setIsFullscreenEditor(prev => !prev)}
            hasUnsavedChanges={code !== getPlaceholder(exercise)}
          />

          {/* Monaco Editor Canvas */}
          <div className="flex-1 overflow-hidden relative">
            <Editor
              height="100%"
              language={editorLanguage}
              theme={editorTheme}
              value={code}
              beforeMount={handleEditorWillMount}
              onChange={v => setCode(v || '')}
              onMount={editor => { editorRef.current = editor }}
              options={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
                fontSize: isMobile ? 12 : editorFontSize,
                lineHeight: Math.round((isMobile ? 12 : editorFontSize) * 1.55),
                minimap: { enabled: editorMinimap },
                scrollBeyondLastLine: false,
                tabSize: editorTabSize,
                insertSpaces: editorInsertSpaces,
                wordWrap: editorWordWrap,
                lineNumbers: editorLineNumbers,
                lineNumbersMinChars: isMobile ? 2 : 3,
                padding: { top: 12, bottom: isMobile ? 20 : 16 },
                renderLineHighlight: 'line',
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                formatOnPaste: true,
              }}
            />
          </div>

          {/* Lo que de verdad compila gcc (opcional, activable desde Más) */}
          {showTranslationUnit && (
            <TranslationUnit exercise={exercise} code={code} args={args} />
          )}

          {/* Terminal Interactiva y Depurador Propio */}
          <InteractiveTerminal
            code={code}
            exercise={exercise}
            filename={`${exercise.id}.c`}
            isOpen={isTerminalOpen}
            onClose={() => setIsTerminalOpen(false)}
          />

          {/* Compile error banner */}
          <AnimatePresence>
            {unverifiedRun && !compileError && (
              <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3">
                <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
                <div className="text-xs leading-relaxed text-amber-900">
                  <p className="font-semibold">Estos resultados no verifican tu código.</p>
                  <p className="mt-0.5 text-amber-800">
                    Ningún compilador respondió, así que la salida la ha generado el
                    simulador offline a partir del enunciado — no de lo que has escrito.
                    Sirve para ver el comportamiento esperado, pero el ejercicio no se
                    dará por dominado hasta que compile de verdad.
                  </p>
                </div>
              </div>
            )}

            {compileError && (
              <CompileErrorBanner
                error={compileError}
                diagnostics={compileDiagnostics}
                source={compileSource}
                userCode={compileUserCode}
                exercise={exercise}
                onDismiss={() => {
                  setCompileError(null)
                  setCompileDiagnostics([])
                  setCompileSource('')
                  setCompileUserCode('')
                }}
                preferredCompileMode={preferredCompileMode}
                onToggleMock={() => {
                  setPreferredCompileMode('mock')
                  handleCompile('mock')
                }}
              />
            )}
          </AnimatePresence>

          {/* Desktop Bottom action bar — limpia y enfocada */}
          {!isMobile && (
            <div className="shrink-0 flex items-center gap-2.5 px-4 py-2.5 bg-white border-t border-zinc-200">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => handleCompile()}
                disabled={isRunning}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-sm',
                  isRunning
                    ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                    : preferredCompileMode === 'mock'
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-zinc-900 text-white hover:bg-zinc-700'
                )}
              >
                <Play size={14} className={isRunning ? 'animate-pulse' : ''} />
                <span>
                  {isRunning
                    ? 'Validando…'
                    : preferredCompileMode === 'mock'
                    ? 'Simular ⚡'
                    : 'Compilar'}
                </span>
                <span className="text-[10px] font-mono opacity-60 hidden lg:inline">Ctrl+↵</span>
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  const firstFailed = tests.find((t) => t.status === 'failed')
                  if (firstFailed) handleDebugTest(firstFailed)
                  else handleTrace()
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors"
                title="Ejecuta tu código paso a paso para ver qué pasa en cada línea y por qué falla"
              >
                <Bug size={14} />
                <span>Paso a paso</span>
              </button>

              {preferredCompileMode === 'mock' && (
                <button
                  type="button"
                  onClick={() => setPreferredCompileMode('auto')}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
                >
                  Simulador activo · Volver a Clang
                </button>
              )}

              <div className="ml-auto flex items-center gap-2.5">
                <label
                  className="flex items-center gap-1.5 text-xs text-zinc-500 cursor-pointer select-none"
                  title="Compilar con -Wall -Wextra -Werror, como la Moulinette de 42"
                >
                  <input
                    type="checkbox"
                    checked={strictMoulinette}
                    onChange={toggleStrictMoulinette}
                    className="accent-zinc-900"
                  />
                  <span className="font-mono text-[11px]">-Werror</span>
                </label>

                <div className="relative" ref={moreMenuRef}>
                  <button
                    type="button"
                    onClick={() => setShowMoreMenu((v) => !v)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 bg-zinc-100 hover:bg-zinc-200 transition-colors"
                    title="Más acciones"
                    aria-label="Más acciones"
                  >
                    <MoreHorizontal size={15} />
                  </button>

                  {showMoreMenu && (
                    <div className="absolute right-0 bottom-full mb-2 w-56 rounded-xl bg-white border border-zinc-200 shadow-xl z-40 py-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSaveModal(true)
                          setShowMoreMenu(false)
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-left text-zinc-700 hover:bg-zinc-50"
                      >
                        <Save size={13} className="text-blue-600" />
                        <span>Guardar variante</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowTranslationUnit((v) => !v)
                          setShowMoreMenu(false)
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-left text-zinc-700 hover:bg-zinc-50"
                      >
                        <Code2 size={13} className="text-zinc-500" />
                        <span>{showTranslationUnit ? 'Ocultar unidad compilada' : 'Ver unidad compilada'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreferredCompileMode((m) => (m === 'mock' ? 'auto' : 'mock'))
                          setShowMoreMenu(false)
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-left text-zinc-700 hover:bg-zinc-50"
                      >
                        <Zap size={13} className="text-purple-600" />
                        <span>{preferredCompileMode === 'mock' ? 'Usar compilador Clang real' : 'Usar simulador offline'}</span>
                      </button>
                      <div className="my-1 h-px bg-zinc-100" />
                      <button
                        type="button"
                        onClick={() => {
                          handleClear()
                          setShowMoreMenu(false)
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                        <span>Limpiar código</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── DRAGGABLE DIVIDER (Resizer) ── */}
        {!isMobile && !isSidebarCollapsed && (
          <div
            onMouseDown={handleMouseDown}
            className="w-[5px] hover:w-[7px] bg-zinc-200 hover:bg-zinc-400 cursor-col-resize select-none shrink-0 transition-all flex items-center justify-center relative group z-30"
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                setIsSidebarCollapsed(true)
              }}
              className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-4 h-7 rounded-full bg-zinc-800 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-zinc-900 border border-zinc-700 shadow"
              title="Ocultar panel lateral"
            >
              <span className="text-[10px] font-bold">&gt;</span>
            </button>
          </div>
        )}

        {/* ── RIGHT: Tabbed Sidebar Panel (Desktop) ── */}
        {!isMobile && !isSidebarCollapsed && (
          <div
            style={{ width: `${sidebarWidth}px` }}
            className="shrink-0 flex flex-col bg-white border-l border-zinc-200 overflow-hidden"
          >
            <PanelTabs
              uid={uidPanel}
              activa={activeTab}
              onChange={setActiveTab}
              insignia={(id) =>
                id === 'moulinette' ? (
                  <span
                    className={clsx(
                      'ml-0.5 shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                      allPassed ? 'bg-green-100 font-bold text-green-700' : 'bg-zinc-200 text-zinc-600'
                    )}
                  >
                    {passedCount}/{tests.length}
                  </span>
                ) : null
              }
            />

            {/* Active Tab Panel Content */}
            <div {...panelDePestana(uidPanel, activeTab)} className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  {renderTabContent(activeTab)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Floating expand button if sidebar is hidden (Desktop) */}
        {!isMobile && isSidebarCollapsed && (
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            className="absolute right-4 bottom-20 z-40 bg-zinc-900 text-white rounded-full p-3 shadow-lg hover:bg-zinc-800 transition-all flex items-center justify-center hover:scale-105 border border-zinc-700"
            title="Mostrar panel lateral"
          >
            <ClipboardList size={20} />
          </button>
        )}
      </div>

      {/* ── MOBILE UNIFIED CONTROL CENTER (Only 1 clean mobile bar) ── */}
      {isMobile && (
        <div className="shrink-0 bg-white border-t border-zinc-200 shadow-xl z-30 pb-safe">
          {/* 1. Quick C Symbols Bar */}
          <div className="flex items-center gap-1.5 px-2 py-1.5 bg-zinc-50 border-b border-zinc-200/80 overflow-x-auto select-none">
            <span className="text-[10px] font-bold font-mono text-zinc-400 shrink-0 px-1">C:</span>
            {C_QUICK_KEYS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleInsertSymbol(item.code)}
                className="shrink-0 px-2.5 py-1 bg-white hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-200 rounded-lg text-xs font-mono font-bold text-zinc-700 active:scale-95 transition-all shadow-2xs"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* 2. Primary Mobile Action Controls */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white border-b border-zinc-100">
            {/* Compile button */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => handleCompile()}
              disabled={isRunning}
              className={clsx(
                'flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-bold text-xs shadow-sm transition-all',
                isRunning
                  ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  : preferredCompileMode === 'mock'
                  ? 'bg-purple-600 text-white active:bg-purple-700'
                  : 'bg-zinc-900 text-white active:bg-zinc-800'
              )}
            >
              <Play size={13} className={isRunning ? 'animate-spin' : 'fill-current'} />
              <span>{isRunning ? 'Validando…' : preferredCompileMode === 'mock' ? 'Simular ⚡' : 'Compilar ▶'}</span>
              <span className={clsx(
                'text-[10px] font-mono px-1.5 py-0.2 rounded-full ml-1',
                allPassed ? 'bg-green-400 text-green-950 font-bold' : 'bg-white/20 text-white'
              )}>
                {passedCount}/{tests.length}
              </span>
            </motion.button>

            {/* Step Trace Button */}
            <button
              type="button"
              onClick={() => {
                const firstFailed = tests.find((t) => t.status === 'failed')
                if (firstFailed) handleDebugTest(firstFailed)
                else handleTrace()
              }}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors shrink-0"
              title="Depurar paso a paso"
            >
              <Bug size={14} />
              <span>Paso a paso</span>
            </button>

            {/* Terminal Toggle */}
            <button
              type="button"
              onClick={() => setIsTerminalOpen((v) => !v)}
              className={clsx(
                'p-2 rounded-xl border transition-colors shrink-0',
                isTerminalOpen
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200'
              )}
              title="Abrir o cerrar terminal"
              aria-label="Abrir o cerrar terminal"
            >
              <Terminal size={15} />
            </button>
          </div>

          <PanelTabsMovil
            activa={activeMobileTab}
            onChange={setActiveMobileTab}
            insignia={(id) =>
              id === 'moulinette' && passedCount > 0 ? (
                <span className="absolute right-1 top-0 h-2 w-2 rounded-full bg-green-500" />
              ) : null
            }
          />
        </div>
      )}

      {/* ── MOBILE CONTEXT BOTTOM SHEET ── */}
      {isMobile && (
        <AnimatePresence>
          {activeMobileTab && (
            <div className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end">
              <div className="absolute inset-0" onClick={() => setActiveMobileTab(null)} />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 26, stiffness: 260 }}
                className="relative z-10 w-full h-[85vh] bg-white rounded-t-2xl border-t border-zinc-200 flex flex-col shadow-2xl overflow-hidden"
              >
                {/* Handle bar */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-100 bg-zinc-50 shrink-0 select-none relative">
                  <div className="w-12 h-1 bg-zinc-300 rounded-full absolute left-1/2 -translate-x-1/2 top-1.5" />
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700 uppercase mt-1">
                    {activeMobileTab === 'enunciado' && 'Enunciado del Ejercicio'}
                    {activeMobileTab === 'dojo3d' && 'Guía y lógica'}
                    {activeMobileTab === 'moulinette' && `Tests (${passedCount}/${tests.length} superados)`}
                    {activeMobileTab === 'run' && 'Depurar y parámetros'}
                    {activeMobileTab === 'mnemotecnia' && 'Memoria (Campayo)'}
                    {activeMobileTab === 'tutor' && 'Tutor AI'}
                  </div>
                  <button
                    onClick={() => setActiveMobileTab(null)}
                    className="p-1.5 rounded-full bg-zinc-200 text-zinc-600 hover:bg-zinc-300 transition-colors"
                  >
                    <X size={15} />
                  </button>
                </div>
                
                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 space-y-4 pb-8">
                  {renderTabContent(activeMobileTab)}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}
