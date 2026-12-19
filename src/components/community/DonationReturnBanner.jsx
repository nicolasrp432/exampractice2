import { motion } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'

/**
 * Banner sutil de agradecimiento cuando el usuario vuelve desde Stripe Checkout (`?donacion=gracias`).
 */
export default function DonationReturnBanner({ status, onDismiss }) {
  if (status !== 'gracias') return null
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="shrink-0 border-b border-ok/25 bg-ok-soft px-4 py-2"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 text-xs text-ok">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={15} className="shrink-0" />
          <span className="font-medium">
            ¡Muchísimas gracias por apoyar 42 Prep Studio! Tu contribución ayuda a mantener el proyecto gratuito y activo.
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar agradecimiento"
          className="rounded-md p-1 hover:bg-ok/10 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  )
}
