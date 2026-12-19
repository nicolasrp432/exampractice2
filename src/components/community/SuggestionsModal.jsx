import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  MessageSquarePlus,
  X,
  Lightbulb,
  Bug,
  BookPlus,
  Smartphone,
  Send,
  CheckCircle2,
  Loader2,
  Clock,
  MapPin,
} from 'lucide-react'
import clsx from 'clsx'
import { cargarFirebase, isConfigured as isFirebaseConfigured } from '@/utils/firebase'
import { useProgressStore } from '@/store/progressStore'

const HISTORY_KEY = '42prep-suggestions-history'

const CATEGORIES = [
  { id: 'idea', label: 'Mejora / Idea', icon: Lightbulb },
  { id: 'bug', label: 'Reportar error', icon: Bug },
  { id: 'content', label: 'Nuevo contenido', icon: BookPlus },
  { id: 'ui', label: 'Diseño / Móvil', icon: Smartphone },
]

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.slice(0, 10) : []
  } catch {
    return []
  }
}

function saveHistory(entry) {
  try {
    const prev = loadHistory()
    const next = [entry, ...prev].slice(0, 10)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
    return next
  } catch {
    return [entry]
  }
}

/**
 * Buzón contextual de sugerencias accesible desde cualquier página.
 * Guarda en Firestore (cuando está configurado) y notifica a `/api/suggestions`.
 */
export default function SuggestionsModal({ open, onClose }) {
  const { pathname } = useLocation()
  const user = useProgressStore((s) => s.user)

  const [tab, setTab] = useState('new') // 'new' | 'history'
  const [category, setCategory] = useState('idea')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [contact, setContact] = useState('')
  const [includeContext, setIncludeContext] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [history, setHistory] = useState(() => loadHistory())

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (open) {
      setErrorMsg('')
      setSubmitted(false)
      setHistory(loadHistory())
    }
  }, [open])

  const canSubmit = title.trim().length >= 3 && description.trim().length >= 10 && !submitting

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setErrorMsg('')

    const viewport =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : ''

    const payload = {
      category,
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 2000),
      contact: contact.trim().slice(0, 120),
      route: includeContext ? pathname.slice(0, 200) : '',
      viewport: includeContext ? viewport.slice(0, 60) : '',
    }

    let delivered = false

    // 1. Intentar envío a Firestore (colección `suggestions` con reglas estrictas)
    if (isFirebaseConfigured) {
      try {
        const fb = await cargarFirebase()
        if (fb?.db) {
          const { addDoc, collection, serverTimestamp } = await import('firebase/firestore')
          await addDoc(collection(fb.db, 'suggestions'), {
            ...payload,
            status: 'open',
            uid: user?.uid || null,
            createdAt: serverTimestamp(),
          })
          delivered = true
        }
      } catch (err) {
        console.warn('Firestore suggestion fallback:', err?.message)
      }
    }

    // 2. Enviar también al endpoint del servidor (webhook opcional + respaldo)
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) delivered = true
      else if (!delivered) {
        const data = await res.json().catch(() => ({}))
        setErrorMsg(data?.error || 'No se pudo enviar tu sugerencia. Revisa los campos e inténtalo de nuevo.')
        setSubmitting(false)
        return
      }
    } catch {
      // Si Firestore ya guardó, todo bien; si está offline, guardamos localmente con aviso
    }

    const saved = saveHistory({
      id: `local_${Date.now()}`,
      category: payload.category,
      title: payload.title,
      route: payload.route,
      createdAt: new Date().toISOString(),
      synced: delivered,
    })
    setHistory(saved)

    setTitle('')
    setDescription('')
    setSubmitted(true)
    setSubmitting(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="suggestions-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-pop"
          >
            {/* Cabecera */}
            <div className="flex items-start justify-between gap-3 border-b border-line bg-paper px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-line bg-accent-soft text-accent">
                  <MessageSquarePlus size={18} />
                </span>
                <div className="min-w-0">
                  <h2 id="suggestions-modal-title" className="text-base font-bold text-ink">
                    Sugerencias del proyecto
                  </h2>
                  <p className="text-xs text-ink-soft">
                    Propón mejoras, nuevos ejercicios o reporta cualquier detalle
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buzón de sugerencias"
                className="rounded-lg p-1.5 text-ink-faint hover:bg-sunk hover:text-ink transition-colors"
              >
                <X size={17} />
              </button>
            </div>

            {/* Pestañas Nueva / Enviadas */}
            {history.length > 0 && (
              <div className="flex items-center gap-1 border-b border-line bg-surface px-5 pt-2">
                <button
                  type="button"
                  onClick={() => setTab('new')}
                  className={clsx(
                    'border-b-2 px-3 py-2 text-xs font-semibold transition-colors',
                    tab === 'new'
                      ? 'border-accent text-accent-ink'
                      : 'border-transparent text-ink-soft hover:text-ink'
                  )}
                >
                  Nueva sugerencia
                </button>
                <button
                  type="button"
                  onClick={() => setTab('history')}
                  className={clsx(
                    'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors',
                    tab === 'history'
                      ? 'border-accent text-accent-ink'
                      : 'border-transparent text-ink-soft hover:text-ink'
                  )}
                >
                  <span>Enviadas</span>
                  <span className="rounded-full bg-sunk px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
                    {history.length}
                  </span>
                </button>
              </div>
            )}

            <div className="overflow-y-auto p-5">
              {tab === 'history' ? (
                <div className="space-y-2.5">
                  {history.map((item) => {
                    const cat = CATEGORIES.find((c) => c.id === item.category) || CATEGORIES[0]
                    const Icon = cat.icon
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-line bg-paper p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-ink">
                            <Icon size={12} />
                            {cat.label}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-faint">
                            <Clock size={10} />
                            {new Date(item.createdAt).toLocaleDateString('es-ES')}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-ink">{item.title}</p>
                        {item.route && (
                          <p className="font-mono text-[10.5px] text-ink-faint">
                            Contexto: {item.route}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : submitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ok-soft text-ok">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-ink">¡Sugerencia recibida!</h3>
                    <p className="mx-auto max-w-sm text-xs leading-relaxed text-ink-soft">
                      Gracias por ayudar a pulir 42 Prep Studio. Revisamos cada propuesta para priorizar las siguientes mejoras.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-sunk transition-colors"
                    >
                      Enviar otra
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
                    >
                      Volver al estudio
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Selector de categoría */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                      Tipo de sugerencia
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setCategory(id)}
                          className={clsx(
                            'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                            category === id
                              ? 'border-accent bg-accent-soft text-accent-ink'
                              : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                          )}
                        >
                          <Icon size={14} className="shrink-0" />
                          <span className="truncate">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Título */}
                  <div>
                    <label htmlFor="sug-title" className="mb-1 block text-xs font-semibold text-ink">
                      Resumen breve
                    </label>
                    <input
                      id="sug-title"
                      type="text"
                      required
                      minLength={3}
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ej. Añadir ejercicios de Exam Rank 03 o mejorar vista en móvil"
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                    />
                  </div>

                  {/* Descripción */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label htmlFor="sug-desc" className="text-xs font-semibold text-ink">
                        Cuéntanos el detalle
                      </label>
                      <span className="font-mono text-[10px] text-ink-faint">
                        {description.length}/2000
                      </span>
                    </div>
                    <textarea
                      id="sug-desc"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="¿Qué mejorarías, qué falló o qué te gustaría ver en la plataforma?"
                      className="w-full resize-none rounded-xl border border-line bg-paper px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                    />
                  </div>

                  {/* Contacto opcional */}
                  <div>
                    <label htmlFor="sug-contact" className="mb-1 block text-xs font-medium text-ink-soft">
                      Contacto opcional (email o intra 42, solo si quieres respuesta)
                    </label>
                    <input
                      id="sug-contact"
                      type="text"
                      maxLength={120}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="Opcional · ej. tu_login@student.42..."
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                    />
                  </div>

                  {/* Contexto automático de ruta */}
                  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-sunk/60 px-3 py-2">
                    <span className="flex items-center gap-2 min-w-0 text-[11px] text-ink-soft">
                      <MapPin size={13} className="shrink-0 text-accent" />
                      <span className="truncate">
                        Adjuntar página actual (<span className="font-mono text-ink">{pathname}</span>)
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={includeContext}
                      onChange={(e) => setIncludeContext(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                    />
                  </label>

                  {errorMsg && (
                    <div className="rounded-xl border border-err/30 bg-err-soft px-3 py-2 text-xs text-err">
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-card transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Enviando…</span>
                        </>
                      ) : (
                        <>
                          <Send size={13} />
                          <span>Enviar sugerencia</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
