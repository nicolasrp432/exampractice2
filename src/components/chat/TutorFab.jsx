import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { GraduationCap, X } from 'lucide-react'
import clsx from 'clsx'
import { fichaDe } from '@/data/catalogo'
import { fichaLibftDe } from '@/data/libft/catalogo'

/* ─────────────────────────────────────────────────────────────────────────────
   El botón del tutor, separado del cajón para mantener ligera la portada.
   Solo importa catálogos ligeros para su insignia; el chat completo y los
   componentes visuales se descargan bajo demanda la primera vez que se abre.
   ──────────────────────────────────────────────────────────────────────────── */

const GlobalAiTutorDrawer = lazy(() => import('@/components/chat/GlobalAiTutorDrawer'))

function getContextPill(pathname) {
  const rankMatch = pathname.match(/\/(?:ejercicio|practicar)\/([a-zA-Z0-9_-]+)/)
  if (rankMatch?.[1]) {
    const f = fichaDe(rankMatch[1])
    if (f) return f.nombre
  }
  const libftMatch = pathname.match(/\/libft\/([a-zA-Z0-9_-]+)/)
  if (libftMatch?.[1]) {
    const f = fichaLibftDe(libftMatch[1])
    if (f) return f.nombre
  }
  if (pathname.startsWith('/fundamentos')) return 'Fundamentos'
  if (pathname.startsWith('/libft')) return '42 Libft'
  return ''
}

export default function TutorFab() {
  const location = useLocation()
  const [abierto, setAbierto] = useState(false)
  const [montado, setMontado] = useState(false)

  const pillLabel = getContextPill(location.pathname)

  const alternar = () => {
    setMontado(true)
    setAbierto((v) => !v)
  }

  // Atajo global Cmd/Ctrl + J para abrir/cerrar al Profesor 42 rápido
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setMontado(true)
        setAbierto((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <div
        data-tour="tutor-fab"
        className="fixed right-3.5 sm:right-5 z-40"
        style={{ bottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
      >
        <motion.button
          type="button"
          onClick={alternar}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          aria-expanded={abierto}
          aria-label={abierto ? 'Cerrar Profesor 42' : 'Abrir Profesor 42 IA'}
          title="Profesor 42 IA (⌘J / Ctrl+J)"
          className={clsx(
            'flex h-12 w-12 sm:h-auto sm:w-auto items-center justify-center gap-2 rounded-full border text-sm font-semibold shadow-pop transition-colors sm:px-4 sm:py-2.5',
            abierto
              ? 'border-line-strong bg-ink text-paper'
              : 'border-accent-line bg-accent text-white hover:bg-accent-hover'
          )}
        >
          <span className="relative flex items-center justify-center">
            {abierto ? <X size={18} /> : <GraduationCap size={19} />}
            {!abierto && (
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full border-2 border-accent bg-ok" />
            )}
          </span>
          <span className="hidden sm:inline">
            {abierto ? 'Cerrar' : 'Profesor 42'}
          </span>
          {!abierto && pillLabel && (
            <span className="hidden rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10.5px] font-medium sm:inline-block">
              {pillLabel}
            </span>
          )}
        </motion.button>
      </div>

      {montado && (
        <Suspense fallback={null}>
          <GlobalAiTutorDrawer abierto={abierto} onCerrar={() => setAbierto(false)} />
        </Suspense>
      )}
    </>
  )
}
