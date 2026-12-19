import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  GraduationCap,
  Send,
  Trash2,
  Sparkles,
  Code2,
  Eye,
  Compass,
  Zap,
  AlertTriangle,
  Lightbulb,
  KeyRound,
  ChevronDown,
  Search,
  Check,
  X,
  FileCode2,
  Layers,
  BookOpen,
  SlidersHorizontal,
} from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { catalogoLibft } from '@/data/libft/catalogo'
import { FUNDAMENTOS_INDICE } from '@/data/fundamentos/curso'
import { parseTutorMessage, TUTOR_MODES, compactTutorContext } from '@/utils/tutorPrompt'
import { generateSocraticResponse } from '@/utils/socraticTutor'
import { useSettingsStore } from '@/store/settingsStore'
import VisualBlockRenderer, { CodeSnippet } from './VisualBlocks'

const MODE_LIST = [
  { id: 'guiado', label: 'Guiado', icon: GraduationCap },
  { id: 'visual', label: 'Visual', icon: Eye },
  { id: 'directo', label: 'Directo', icon: Zap },
]

function buildContextLabel(context) {
  if (!context) return { tag: 'General', title: 'Plataforma 42', icon: Compass }
  if (context.kind === 'rank02') {
    return {
      tag: `Rank 02 · N${context.nivel || 1}`,
      title: context.nombre || context.id,
      icon: Code2,
    }
  }
  if (context.kind === 'libft') {
    return {
      tag: '42 Libft',
      title: context.nombre || context.id,
      icon: Layers,
    }
  }
  if (context.kind === 'fundamentos') {
    return {
      tag: 'Fundamentos',
      title: context.titulo || context.id,
      icon: BookOpen,
    }
  }
  if (context.kind === 'herramientas') {
    return {
      tag: 'Herramientas',
      title: context.titulo || '7 Patrones de C',
      icon: Sparkles,
    }
  }
  return { tag: 'Plataforma', title: context.label || 'C y Plataforma 42', icon: Compass }
}

function buildStarterCards(context, hasCode) {
  const kind = context?.kind || 'platform'
  const name = context?.nombre || context?.titulo || ''

  if (kind === 'rank02') {
    const cards = [
      {
        title: 'Explícamelo con animación',
        sub: `Visualiza cómo funciona ${name} paso a paso`,
        icon: Eye,
        modeOverride: 'visual',
        prompt: `Explícame ${name} con un diagrama animado paso a paso y sin saturar de texto.`,
      },
      hasCode
        ? {
            title: 'Revisa mi código actual',
            sub: 'Detecta errores, casos borde o segfaults',
            icon: FileCode2,
            prompt: `Revisa mi código actual para ${name}: dime si voy bien, qué puede fallar en Moulinette y cuál es el siguiente paso.`,
          }
        : {
            title: '¿Cómo lo planteo desde cero?',
            sub: 'Mapa mental y estructura antes de programar',
            icon: Lightbulb,
            prompt: `¿Cómo debo razonar y estructurar ${name} desde cero antes de escribir código?`,
          },
      {
        title: 'Trampas de Moulinette',
        sub: 'Casos borde que suelen dar KO',
        icon: AlertTriangle,
        prompt: `¿Cuáles son los casos borde o trampas de Moulinette más importantes en ${name}?`,
      },
      {
        title: '¿Por qué podría dar Segfault?',
        sub: 'Puntos delicados de memoria y punteros',
        icon: Zap,
        prompt: `¿Dónde suelen ocurrir Segfaults o errores de memoria en ${name} y cómo evitarlos?`,
      },
    ]
    return cards
  }

  if (kind === 'libft') {
    return [
      {
        title: 'Explícamelo visualmente',
        sub: `Animación paso a paso de ${name}`,
        icon: Eye,
        modeOverride: 'visual',
        prompt: `Explícame cómo funciona ${name} de 42 Libft con una visualización animada y breve.`,
      },
      hasCode
        ? {
            title: 'Revisa mi código Libft',
            sub: 'Comprueba prototipo, memoria y edge cases',
            icon: FileCode2,
            prompt: `Revisa mi implementación de ${name} y señálame posibles bugs, fugas o casos límite.`,
          }
        : {
            title: 'Casos límite obligatorios',
            sub: 'NULL, tamaños 0, solapamiento o overflow',
            icon: AlertTriangle,
            prompt: `¿Qué casos límite debo controlar sí o sí al programar ${name} en Libft?`,
          },
      {
        title: 'Complejidad y memoria',
        sub: 'Stack vs Heap y funciones permitidas',
        icon: Code2,
        prompt: `Explícame la complejidad temporal/espacial y el manejo de memoria de ${name}.`,
      },
      {
        title: '¿Con qué otra función conecta?',
        sub: 'Dependencias dentro de tu librería libft',
        icon: Layers,
        prompt: `¿Qué funciones de Libft puedo reutilizar dentro de ${name} y dónde se usa después?`,
      },
    ]
  }

  if (kind === 'fundamentos') {
    return [
      {
        title: 'Verlo con un diagrama animado',
        sub: `Entiende ${name} en segundos`,
        icon: Eye,
        modeOverride: 'visual',
        prompt: `Explícame ${name} con un diagrama visual animado y una explicación muy puntual.`,
      },
      {
        title: 'Ejemplo mínimo en C',
        sub: 'Código corto y comentado línea a línea',
        icon: Code2,
        prompt: `Dame un ejemplo mínimo y claro en C sobre ${name}.`,
      },
      {
        title: '¿Dónde sale esto en el examen?',
        sub: 'Conexión con Rank 02 y Libft',
        icon: Compass,
        prompt: `¿En qué ejercicios de Exam Rank 02 y 42 Libft se aplica ${name}?`,
      },
      {
        title: 'Errores típicos de principiante',
        sub: 'Qué evitar para no romper memoria',
        icon: AlertTriangle,
        prompt: `¿Cuáles son los errores más comunes al aprender ${name} en C?`,
      },
    ]
  }

  return [
    {
      title: 'Entender punteros (* y &)',
      sub: 'Con animación de celdas en memoria',
      icon: Eye,
      modeOverride: 'visual',
      prompt: 'Explícame punteros (* y &) en C de forma muy clara y con una animación de memoria.',
    },
    {
      title: '¿Por qué da Segfault mi código?',
      sub: 'Las 3 causas reales y cómo evitarlas',
      icon: AlertTriangle,
      prompt: '¿Por qué ocurren los Segmentation Fault en C y cómo los detecto rápido?',
    },
    {
      title: '¿Cómo aprovecho la plataforma?',
      sub: 'Ruta recomendada según mi progreso',
      icon: Compass,
      prompt: '¿Cómo funciona esta plataforma y qué me recomiendas estudiar ahora según mi progreso?',
    },
    {
      title: 'Stack vs Heap (malloc y free)',
      sub: 'Cuándo reservar y cómo evitar leaks',
      icon: Layers,
      prompt: 'Explícame la diferencia entre Stack y Heap en C y cuándo usar malloc y free.',
    },
  ]
}

/**
 * Selector buscable de contexto (General, Rank 02, 42 Libft, Fundamentos).
 */
function ContextPickerPopover({ open, onClose, currentContext, onSelect }) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const term = query.trim().toLowerCase()

  const items = useMemo(() => {
    const list = []
    if (tab === 'all' || tab === 'platform') {
      if (!term || 'general plataforma c programacion'.includes(term)) {
        list.push({
          key: 'platform',
          kind: 'platform',
          id: '',
          title: 'Plataforma General / C',
          meta: 'Cualquier duda de programación o ruta',
          badge: 'General',
        })
      }
    }
    if (tab === 'all' || tab === 'rank02') {
      for (const ex of catalogo) {
        if (!term || ex.nombre.toLowerCase().includes(term) || `nivel ${ex.nivel}`.includes(term)) {
          list.push({
            key: `rank02:${ex.id}`,
            kind: 'rank02',
            id: ex.id,
            title: ex.nombre,
            meta: `Nivel ${ex.nivel} · ${ex.tipoEntrega}`,
            badge: `N${ex.nivel}`,
          })
        }
      }
    }
    if (tab === 'all' || tab === 'libft') {
      for (const fn of catalogoLibft) {
        if (!term || fn.nombre.toLowerCase().includes(term) || fn.categoria.toLowerCase().includes(term)) {
          list.push({
            key: `libft:${fn.id}`,
            kind: 'libft',
            id: fn.id,
            title: fn.nombre,
            meta: `${fn.parte} · ${fn.categoria}`,
            badge: 'Libft',
          })
        }
      }
    }
    if (tab === 'all' || tab === 'fundamentos') {
      for (const lec of FUNDAMENTOS_INDICE) {
        if (
          !term ||
          lec.titulo.toLowerCase().includes(term) ||
          lec.subtitulo.toLowerCase().includes(term)
        ) {
          list.push({
            key: `fundamentos:${lec.id}`,
            kind: 'fundamentos',
            id: lec.id,
            title: lec.titulo,
            meta: lec.subtitulo,
            badge: `M${lec.modulo}`,
          })
        }
      }
    }
    return list.slice(0, 60)
  }, [tab, term])

  const activeKey =
    currentContext?.kind === 'platform' || !currentContext?.id
      ? 'platform'
      : `${currentContext.kind}:${currentContext.id}`

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.14 }}
          className="absolute left-2 right-2 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-line-strong bg-surface shadow-pop"
        >
          <div className="border-b border-line p-2 space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-paper px-2.5 py-1.5">
              <Search size={13} className="shrink-0 text-ink-faint" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ejercicio, función Libft o lección..."
                className="w-full bg-transparent text-xs text-ink placeholder:text-ink-faint focus:outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} className="text-ink-faint hover:text-ink">
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: 'Todo' },
                { id: 'rank02', label: 'Rank 02 (56)' },
                { id: 'libft', label: 'Libft (43)' },
                { id: 'fundamentos', label: 'Fundamentos (22)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={clsx(
                    'shrink-0 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors',
                    tab === t.id
                      ? 'bg-accent-soft text-accent-ink'
                      : 'text-ink-soft hover:bg-sunk hover:text-ink'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {items.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-faint">No hay coincidencias para "{query}".</p>
            ) : (
              items.map((item) => {
                const selected = item.key === activeKey
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onSelect({ kind: item.kind, id: item.id })
                      onClose()
                    }}
                    className={clsx(
                      'w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors',
                      selected
                        ? 'bg-accent-soft text-accent-ink'
                        : 'text-ink hover:bg-sunk/80'
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs font-semibold">{item.title}</p>
                      <p className="truncate text-[10.5px] text-ink-faint">{item.meta}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[9.5px] text-ink-soft">
                        {item.badge}
                      </span>
                      {selected && <Check size={13} className="text-accent" />}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Popover compacto para ver estado de IA / configurar API Key de Gemini.
 */
function ApiKeyPopover({ open, onClose, serverHasKey, customKey, onSaveKey }) {
  const [draft, setDraft] = useState(customKey || '')
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    if (open) {
      setDraft(customKey || '')
      setSavedNotice(false)
    }
  }, [open, customKey])

  const handleSave = (e) => {
    e.preventDefault()
    onSaveKey(draft.trim())
    setSavedNotice(true)
    setTimeout(() => onClose(), 550)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.14 }}
          className="absolute left-2 right-2 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-line-strong bg-surface p-3 shadow-pop"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <KeyRound size={14} className="text-accent" />
              <span className="text-xs font-bold text-ink">Conexión Gemini IA</span>
            </div>
            <button type="button" onClick={onClose} className="text-ink-faint hover:text-ink">
              <X size={14} />
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-ink-soft mb-2.5">
            {serverHasKey || customKey
              ? 'El Profesor 42 está conectado a Gemini para responder cualquier pregunta abierta. También puedes usar tu propia clave:'
              : 'Ahora mismo funciona en Modo Profesor Local (instantáneo y visual). Añade una Gemini API Key gratuita para respuestas IA ilimitadas:'}
          </p>

          <form onSubmit={handleSave} className="space-y-2">
            <input
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="AIzaSy... (opcional)"
              className="w-full rounded-xl border border-line bg-paper px-2.5 py-2 font-mono text-[11px] text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              {customKey ? (
                <button
                  type="button"
                  onClick={() => {
                    onSaveKey('')
                    setDraft('')
                  }}
                  className="text-[11px] font-medium text-err hover:underline"
                >
                  Quitar clave
                </button>
              ) : (
                <span className="text-[10px] text-ink-faint">Se guarda solo en tu navegador</span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                {savedNotice ? <Check size={12} /> : null}
                <span>{savedNotice ? 'Guardada' : 'Guardar'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Burbuja de mensaje del Profesor 42 con Markdown limpio, código resaltado,
 * bloques visuales animados y sugerencias clicables.
 */
function TeacherMessageContent({ text, isLatest, onFollowup, onNavigate }) {
  const { segments, followups } = useMemo(() => parseTutorMessage(text), [text])

  return (
    <div className="min-w-0 max-w-full space-y-1.5 overflow-x-hidden">
      {segments.map((seg, i) => {
        if (seg.kind === 'visual') {
          return <VisualBlockRenderer key={`v-${i}`} data={seg.data} onNavigate={onNavigate} />
        }
        return (
          <div
            key={`m-${i}`}
            className="min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-[12px] leading-relaxed text-ink"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-1.5 last:mb-0 break-words">{children}</p>,
                ul: ({ children }) => <ul className="mb-1.5 list-disc space-y-0.5 pl-4 last:mb-0">{children}</ul>,
                ol: ({ children }) => <ol className="mb-1.5 list-decimal space-y-0.5 pl-4 last:mb-0">{children}</ol>,
                li: ({ children }) => <li className="text-ink-soft marker:text-accent break-words">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
                h3: ({ children }) => <h3 className="mt-1.5 mb-1 text-xs font-bold text-ink">{children}</h3>,
                h4: ({ children }) => <h4 className="mt-1 mb-0.5 text-[11.5px] font-bold text-ink">{children}</h4>,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline break-all hover:text-accent-hover"
                  >
                    {children}
                  </a>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-1.5 border-l-2 border-accent pl-2.5 text-ink-soft italic">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="my-1.5 max-w-full overflow-x-auto">
                    <table className="w-full border-collapse text-[11px]">{children}</table>
                  </div>
                ),
                pre: ({ children }) => <>{children}</>,
                code: ({ className, children, ...props }) => {
                  const match = /language-(\w+)/.exec(className || '')
                  const raw = String(children || '')
                  const isBlock = Boolean(match) || raw.includes('\n')
                  if (isBlock) {
                    return <CodeSnippet code={raw} lang={match ? match[1] : 'c'} compact />
                  }
                  return (
                    <code
                      className="rounded border border-line bg-sunk px-1 py-0.5 font-mono text-[10.5px] font-medium text-accent-ink break-all"
                      {...props}
                    >
                      {children}
                    </code>
                  )
                },
              }}
            >
              {seg.content}
            </ReactMarkdown>
          </div>
        )
      })}

      {isLatest && followups.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="flex flex-wrap gap-1 pt-1.5"
        >
          {followups.slice(0, 3).map((label, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onFollowup(label)}
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-accent-line bg-accent-soft/60 px-2 py-0.5 text-left text-[10.5px] font-medium text-accent-ink transition-all hover:bg-accent-soft"
            >
              <Sparkles size={9} className="shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}

export default function TutorChatCore({
  storageKey = '42prep-tutor-global-chat',
  context = null,
  getCurrentCode = null,
  codePreview = '',
  testSummary = '',
  platformProgress = null,
  allowContextPicker = false,
  onSelectContext = null,
  onNavigate = null,
  headerRight = null,
  compact = false,
}) {
  const geminiApiKey = useSettingsStore((s) => s.geminiApiKey)
  const setGeminiApiKey = useSettingsStore((s) => s.setGeminiApiKey)

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [input, setInput] = useState('')
  const [mode, setMode] = useState('guiado')
  const [attachCode, setAttachCode] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [serverHasKey, setServerHasKey] = useState(false)
  const [lastProvider, setLastProvider] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [keyOpen, setKeyOpen] = useState(false)

  const scrollEndRef = useRef(null)
  const textareaRef = useRef(null)

  // Recargar historial si cambia storageKey (p.ej. al cambiar de ejercicio en PracticeMode)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      setMessages(saved ? JSON.parse(saved) : [])
    } catch {
      setMessages([])
    }
  }, [storageKey])

  // Persistir historial
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40)))
    } catch {
      // Storage lleno o deshabilitado
    }
  }, [messages, storageKey])

  // Consultar si el servidor tiene GEMINI_API_KEY configurada
  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setServerHasKey(Boolean(data.hasGeminiKey))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Auto-scroll suave al llegar mensajes nuevos
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`
  }, [input])

  const liveCode = (getCurrentCode ? getCurrentCode() : codePreview) || ''
  const hasRealCode = liveCode.trim().length > 10 && liveCode.trim() !== '// Tu código aquí'
  const codeLineCount = hasRealCode ? liveCode.trim().split('\n').length : 0

  const ctxBadge = buildContextLabel(context)
  const CtxIcon = ctxBadge.icon
  const starterCards = useMemo(() => buildStarterCards(context, hasRealCode), [context, hasRealCode])
  const isGeminiReady = Boolean(geminiApiKey?.trim()) || serverHasKey || lastProvider === 'gemini'

  const handleClear = () => {
    setMessages([])
    try {
      localStorage.removeItem(storageKey)
    } catch {}
  }

  const handleSend = async (customText = null, options = {}) => {
    const text = String(customText ?? input).trim()
    if (!text || isLoading) return

    const effectiveMode = options.modeOverride || mode
    if (options.modeOverride && options.modeOverride !== mode) {
      setMode(options.modeOverride)
    }

    setInput('')
    setPickerOpen(false)
    setOptionsOpen(false)
    setKeyOpen(false)
    setIsLoading(true)

    const userMsg = { role: 'user', text, timestamp: Date.now() }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)

    const currentCode = attachCode ? ((getCurrentCode ? getCurrentCode() : codePreview) || '') : ''
    const compactCtx = compactTutorContext(context)

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-10),
          context: compactCtx,
          codeContext: currentCode,
          testSummary,
          mode: effectiveMode,
          platformProgress,
          customKey: geminiApiKey?.trim() || undefined,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.reply) {
          setLastProvider(data.provider || (data.isFallback ? 'local' : 'gemini'))
          setMessages((prev) => [
            ...prev,
            {
              role: 'model',
              text: data.reply,
              provider: data.provider || (data.isFallback ? 'local' : 'gemini'),
              modelUsed: data.modelUsed || null,
              timestamp: Date.now(),
            },
          ])
          return
        }
      }
      throw new Error(`HTTP ${res.status}`)
    } catch {
      const fallbackReply = generateSocraticResponse({
        message: text,
        context: compactCtx,
        code: currentCode,
        mode: effectiveMode,
        testSummary,
        platformProgress,
      })
      setLastProvider('local')
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: fallbackReply,
          provider: 'local',
          timestamp: Date.now(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex h-full min-w-0 max-w-full flex-col overflow-hidden bg-paper text-ink">
      {/* ── Cabecera compacta de una sola fila (opciones secundarias en desplegable) ── */}
      <div className="relative shrink-0 border-b border-line bg-surface">
        <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div
              title={isGeminiReady ? 'Profesor 42 · IA Live' : 'Profesor 42 · Modo Local'}
              className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent-line bg-accent-soft text-accent-ink"
            >
              <GraduationCap size={15} />
              <span
                className={clsx(
                  'absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-[1.5px] border-surface',
                  isGeminiReady ? 'bg-ok' : 'bg-warn'
                )}
              />
            </div>

            {allowContextPicker ? (
              <button
                type="button"
                onClick={() => {
                  setOptionsOpen(false)
                  setKeyOpen(false)
                  setPickerOpen((v) => !v)
                }}
                title={`Tema actual: ${ctxBadge.title} (clic para cambiar)`}
                className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-accent-line"
              >
                <CtxIcon size={11} className="shrink-0 text-accent" />
                <span className="truncate">{ctxBadge.title}</span>
                <ChevronDown
                  size={11}
                  className={clsx('shrink-0 text-ink-faint transition-transform', pickerOpen && 'rotate-180')}
                />
              </button>
            ) : (
              <div className="min-w-0 flex items-center gap-1.5">
                <span className="truncate text-xs font-bold text-ink">Profesor 42</span>
                <span className="hidden xs:inline-flex max-w-[120px] truncate rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
                  {ctxBadge.title}
                </span>
              </div>
            )}
          </div>

          {/* Iconos compactos: Opciones (modo, código, clave, limpiar) + controles ventana */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setPickerOpen(false)
                setKeyOpen(false)
                setOptionsOpen((v) => !v)
              }}
              title="Opciones del Profesor (modo, código, API Key, limpiar)"
              aria-label="Opciones del Profesor 42"
              aria-expanded={optionsOpen}
              className={clsx(
                'rounded-lg p-1.5 transition-colors',
                optionsOpen || keyOpen
                  ? 'bg-accent-soft text-accent-ink'
                  : 'text-ink-faint hover:bg-sunk hover:text-ink'
              )}
            >
              <SlidersHorizontal size={14} />
            </button>
            {headerRight}
          </div>
        </div>

        {/* Desplegable compacto de opciones (oculta controles secundarios hasta que se necesiten) */}
        <AnimatePresence>
          {optionsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.13 }}
              className="absolute right-2.5 top-full z-30 mt-1.5 w-[min(250px,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line-strong bg-surface p-2.5 shadow-pop space-y-2.5"
            >
              {/* Modo de respuesta */}
              <div className="space-y-1">
                <p className="px-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                  Modo de respuesta
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-paper p-0.5">
                  {MODE_LIST.map((m) => {
                    const Icon = m.icon
                    const active = mode === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        title={TUTOR_MODES[m.id]?.desc}
                        className={clsx(
                          'flex items-center justify-center gap-1 rounded-md py-1 text-[10.5px] font-semibold transition-colors',
                          active ? 'bg-accent text-white' : 'text-ink-soft hover:text-ink'
                        )}
                      >
                        <Icon size={11} />
                        <span>{m.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Incluir código del editor (si existe) */}
              {hasRealCode && (
                <button
                  type="button"
                  onClick={() => setAttachCode((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[11px] font-medium text-ink hover:bg-sunk transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <FileCode2 size={12} className={attachCode ? 'text-ok' : 'text-ink-faint'} />
                    <span>Enviar mi código ({codeLineCount}L)</span>
                  </span>
                  <span
                    className={clsx(
                      'rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold',
                      attachCode ? 'bg-ok-soft text-ok' : 'bg-sunk text-ink-faint'
                    )}
                  >
                    {attachCode ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}

              {/* Acciones secundarias */}
              <div className="border-t border-line pt-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setOptionsOpen(false)
                    setKeyOpen(true)
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <KeyRound size={12} className="text-accent" />
                    <span>API Key Gemini</span>
                  </span>
                  <span
                    className={clsx(
                      'rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold',
                      isGeminiReady ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'
                    )}
                  >
                    {isGeminiReady ? 'IA' : 'Local'}
                  </span>
                </button>

                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClear()
                      setOptionsOpen(false)
                    }}
                    className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium text-err hover:bg-err-soft transition-colors"
                  >
                    <Trash2 size={12} />
                    <span>Limpiar conversación</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Popovers */}
        {allowContextPicker && (
          <ContextPickerPopover
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            currentContext={context}
            onSelect={(sel) => onSelectContext?.(sel)}
          />
        )}
        <ApiKeyPopover
          open={keyOpen}
          onClose={() => setKeyOpen(false)}
          serverHasKey={serverHasKey}
          customKey={geminiApiKey}
          onSaveKey={(k) => setGeminiApiKey(k)}
        />
      </div>

      {/* ── Área de Conversación (scroll vertical limpio, cero desborde horizontal) ── */}
      <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-2.5 sm:p-3">
        {messages.length === 0 ? (
          <div className="mx-auto flex flex-col justify-center py-2 space-y-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-line bg-accent-soft text-accent-ink">
                <GraduationCap size={16} />
              </div>
              <div className="min-w-0">
                <h4 className="truncate text-xs font-bold text-ink">
                  {context?.kind === 'rank02' || context?.kind === 'libft'
                    ? `¿Dudas con ${context.nombre}?`
                    : '¿En qué te ayudo hoy?'}
                </h4>
                <p className="truncate text-[11px] text-ink-faint">
                  Pregunta sobre C, memoria o tu código
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {starterCards.map((card, idx) => {
                const Icon = card.icon
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(card.prompt, { modeOverride: card.modeOverride })}
                    className="group flex items-center gap-2.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-left transition-all hover:border-accent-line hover:bg-accent-soft/30"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sunk text-accent group-hover:bg-accent-soft group-hover:text-accent-ink">
                      <Icon size={13} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
                      {card.title}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="min-w-0 max-w-full space-y-2.5">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user'
              const isLatestModel = !isUser && idx === messages.length - 1
              return (
                <motion.div
                  key={`${msg.timestamp || idx}-${idx}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className={clsx('flex min-w-0 max-w-full flex-col', isUser ? 'items-end' : 'items-start')}
                >
                  {isUser ? (
                    <div className="max-w-[86%] rounded-2xl rounded-tr-sm bg-accent px-3 py-2 text-[12px] leading-relaxed text-white shadow-2xs">
                      <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{msg.text}</p>
                    </div>
                  ) : (
                    <div className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl rounded-tl-sm border border-line bg-surface px-3 py-2.5 shadow-2xs">
                      <TeacherMessageContent
                        text={msg.text}
                        isLatest={isLatestModel && !isLoading}
                        onFollowup={(q) => handleSend(q)}
                        onNavigate={onNavigate}
                      />
                    </div>
                  )}
                </motion.div>
              )
            })}

            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start"
              >
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-line bg-surface px-3 py-2 text-[11.5px] text-ink-soft">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" />
                  </span>
                  <span>Pensando…</span>
                </div>
              </motion.div>
            )}

            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* ── Barra de Entrada compacta ── */}
      <div className="shrink-0 border-t border-line bg-surface p-2">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-end gap-1.5 rounded-xl border border-line bg-paper px-2.5 py-1.5 transition-colors focus-within:border-accent"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder={
              context?.nombre
                ? `Duda sobre ${context.nombre}…`
                : 'Escribe tu duda de C…'
            }
            disabled={isLoading}
            className="max-h-24 min-w-0 flex-1 resize-none bg-transparent py-0.5 text-[13px] sm:text-xs leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none disabled:opacity-60"
          />

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                if (input.trim()) {
                  handleSend(input.trim(), { modeOverride: 'visual' })
                } else {
                  setMode((m) => (m === 'visual' ? 'guiado' : 'visual'))
                }
              }}
              title={mode === 'visual' ? 'Modo visual activo' : 'Pedir explicación visual'}
              aria-label="Modo visual"
              className={clsx(
                'flex h-7 w-7 items-center justify-center rounded-lg border transition-colors',
                mode === 'visual'
                  ? 'border-accent-line bg-accent-soft text-accent-ink'
                  : 'border-transparent text-ink-faint hover:bg-sunk hover:text-ink'
              )}
            >
              <Sparkles size={13} />
            </button>

            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Enviar pregunta"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-faint"
            >
              <Send size={12} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
