import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, X, ShieldCheck, ExternalLink, Loader2, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { isValidStripePaymentLink } from '@/utils/security'

const PRESETS = [
  { euros: 3, label: '3 €', tag: 'Un café' },
  { euros: 5, label: '5 €', tag: 'Apoyo' },
  { euros: 10, label: '10 €', tag: 'Mantenimiento' },
  { euros: 25, label: '25 €', tag: 'Impulsor' },
]

const PAYMENT_LINK_RAW = import.meta.env.VITE_STRIPE_PAYMENT_LINK_URL || ''
const SAFE_PAYMENT_LINK = isValidStripePaymentLink(PAYMENT_LINK_RAW) ? PAYMENT_LINK_RAW.trim() : ''

/**
 * Modal sutil, voluntario y transparente para apoyar el mantenimiento del proyecto vía Stripe.
 * Nunca se abre solo ni bloquea ninguna función de la plataforma.
 *
 * · Si el servidor tiene STRIPE_SECRET_KEY activa (`/api/health` -> `hasStripeCheckout`),
 *   permite elegir importe exacto en el modal y crea una Stripe Checkout Session.
 * · Si se usa Stripe Payment Link (`VITE_STRIPE_PAYMENT_LINK_URL`), ofrece un enlace
 *   directo nativo sin bloqueo de popups en móvil ni peticiones 503 innecesarias.
 */
export default function SupportModal({ open, onClose }) {
  const [selectedEuros, setSelectedEuros] = useState(5)
  const [customEuros, setCustomEuros] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [hasServerCheckout, setHasServerCheckout] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    setErrorMsg('')
    let active = true
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setHasServerCheckout(Boolean(data.hasStripeCheckout))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [open])

  const useDirectPaymentLink = Boolean(SAFE_PAYMENT_LINK) && !hasServerCheckout
  const effectiveEuros = customEuros.trim()
    ? Number(customEuros.replace(',', '.'))
    : selectedEuros
  const validAmount = Number.isFinite(effectiveEuros) && effectiveEuros >= 1 && effectiveEuros <= 500
  const amountCents = validAmount ? Math.round(effectiveEuros * 100) : 0

  async function handleDonate(e) {
    e.preventDefault()
    if (!validAmount || loading) return
    setLoading(true)
    setErrorMsg('')

    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents,
          note: note.trim().slice(0, 180),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.url) {
        window.location.assign(data.url)
        return
      }

      if (SAFE_PAYMENT_LINK) {
        window.location.assign(SAFE_PAYMENT_LINK)
        return
      }

      setErrorMsg(
        data?.code === 'stripe_not_configured'
          ? 'La pasarela de Stripe aún no está conectada en este entorno.'
          : data?.error || 'No se pudo conectar con Stripe en este momento. Inténtalo de nuevo más tarde.'
      )
    } catch {
      if (SAFE_PAYMENT_LINK) {
        window.location.assign(SAFE_PAYMENT_LINK)
      } else {
        setErrorMsg('Sin conexión con el servidor de pagos. Inténtalo de nuevo más tarde.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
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
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-pop"
          >
            {/* Cabecera sobria */}
            <div className="flex items-start justify-between gap-3 border-b border-line bg-paper px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-line bg-accent-soft text-accent">
                  <Heart size={18} />
                </span>
                <div className="min-w-0">
                  <h2 id="support-modal-title" className="text-base font-bold text-ink">
                    Apoyar 42 Prep Studio
                  </h2>
                  <p className="text-xs text-ink-soft">
                    100 % gratuito · Donación voluntaria
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana de apoyo"
                className="rounded-lg p-1.5 text-ink-faint hover:bg-sunk hover:text-ink transition-colors"
              >
                <X size={17} />
              </button>
            </div>

            {useDirectPaymentLink ? (
              <div className="space-y-4 p-5">
                <p className="text-xs sm:text-[13px] leading-relaxed text-ink-soft">
                  Todo el contenido —los 56 ejercicios, el Palacio 3D, Libft, Fundamentos y el simulador— es y seguirá siendo{' '}
                  <strong className="font-semibold text-ink">totalmente gratis</strong>. Si la plataforma te ha ayudado y
                  quieres colaborar, puedes elegir el importe que prefieras directamente en la página segura de Stripe para
                  ayudar a mantener servidores, compiladores, IA y futuras mejoras.
                </p>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-paper p-2.5 text-center">
                  <div>
                    <p className="font-mono text-xs font-bold text-ink">3 €</p>
                    <p className="text-[10.5px] text-ink-faint">Un café</p>
                  </div>
                  <div className="border-x border-line">
                    <p className="font-mono text-xs font-bold text-accent-ink">5 €</p>
                    <p className="text-[10.5px] text-ink-faint">Sugerido</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold text-ink">Libre</p>
                    <p className="text-[10.5px] text-ink-faint">Tú eliges</p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <a
                    href={SAFE_PAYMENT_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-accent-hover"
                  >
                    <Sparkles size={15} />
                    <span>Donar voluntariamente con Stripe</span>
                    <ExternalLink size={13} className="opacity-80" />
                  </a>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-faint">
                    <ShieldCheck size={13} className="text-ok shrink-0" />
                    <span>Pago seguro gestionado por Stripe · Nunca guardamos tus datos bancarios</span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDonate} className="space-y-4 p-5">
                <p className="text-xs sm:text-[13px] leading-relaxed text-ink-soft">
                  Todo el contenido —los 56 ejercicios, el Palacio 3D, Libft, Fundamentos y el simulador— es y seguirá siendo{' '}
                  <strong className="font-semibold text-ink">totalmente gratis</strong>. Si la plataforma te ha ayudado y
                  quieres aportar algo, ayudas a cubrir servidores, compiladores, API de IA y nuevas mejoras.
                </p>

                {/* Presets de importe */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                    Elige un aporte puntual
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESETS.map((p) => {
                      const active = !customEuros.trim() && selectedEuros === p.euros
                      return (
                        <button
                          key={p.euros}
                          type="button"
                          onClick={() => {
                            setSelectedEuros(p.euros)
                            setCustomEuros('')
                          }}
                          className={clsx(
                            'flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 transition-all',
                            active
                              ? 'border-accent bg-accent-soft text-accent-ink shadow-2xs'
                              : 'border-line bg-paper text-ink hover:border-line-strong hover:bg-sunk'
                          )}
                        >
                          <span className="font-mono text-sm font-bold">{p.label}</span>
                          <span className="mt-0.5 text-[10px] text-ink-faint">{p.tag}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Importe libre + mensaje opcional */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="donate-custom" className="mb-1 block text-[11px] font-medium text-ink-soft">
                      Otra cantidad (EUR)
                    </label>
                    <div className="relative">
                      <input
                        id="donate-custom"
                        type="number"
                        min="1"
                        max="500"
                        step="1"
                        inputMode="numeric"
                        value={customEuros}
                        onChange={(e) => setCustomEuros(e.target.value)}
                        placeholder="Ej. 15"
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 pr-7 font-mono text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-faint">
                        €
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="donate-note" className="mb-1 block text-[11px] font-medium text-ink-soft">
                      Nota opcional (campus / ánimo)
                    </label>
                    <input
                      id="donate-note"
                      type="text"
                      maxLength={140}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Ej. ¡Aprobé Rank 02 en 42 Madrid!"
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-warn/30 bg-warn-soft px-3 py-2 text-xs leading-relaxed text-warn">
                    {errorMsg}
                  </div>
                )}

                {/* Acción Stripe */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={!validAmount || loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Conectando con Stripe…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        <span>
                          Donar {validAmount ? `${effectiveEuros} €` : ''} con Stripe
                        </span>
                        <ExternalLink size={13} className="opacity-80" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-faint">
                    <ShieldCheck size={13} className="text-ok shrink-0" />
                    <span>Pago seguro gestionado por Stripe · Nunca guardamos tus datos bancarios</span>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
