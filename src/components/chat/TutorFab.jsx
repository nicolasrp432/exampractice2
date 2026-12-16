import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bot } from 'lucide-react'
import clsx from 'clsx'
import { fichaDe } from '@/data/catalogo'

/* ─────────────────────────────────────────────────────────────────────────────
   El botón del tutor, separado del tutor.

   POR QUÉ
   -------
   El cajón del tutor importa los 56 ejercicios enteros, y estaba montado en el
   Layout: en toda página. Envolverlo en `lazy()` no arregló nada, porque
   `lazy()` descarga cuando el componente SE RENDERIZA, y este se renderizaba
   siempre aunque estuviera cerrado. La portada seguía bajando 182 KB de chat
   y 496 KB de datos que no iba a usar.

   El botón es lo único que tiene que estar siempre, y para su insignia le
   basta el catálogo. El cajón se descarga al abrirlo por primera vez.
   ──────────────────────────────────────────────────────────────────────────── */

const GlobalAiTutorDrawer = lazy(() => import('@/components/chat/GlobalAiTutorDrawer'))

export default function TutorFab() {
  const location = useLocation()
  const [abierto, setAbierto] = useState(false)
  // Una vez abierto, el cajón se queda montado: cerrarlo y volver a abrirlo no
  // debe perder la conversación ni descargar nada otra vez.
  const [montado, setMontado] = useState(false)
  const [ejercicioId, setEjercicioId] = useState('')

  useEffect(() => {
    const m = location.pathname.match(/\/(?:ejercicio|practicar)\/([a-zA-Z0-9_-]+)/)
    if (m) setEjercicioId(m[1])
  }, [location.pathname])

  const ficha = ejercicioId ? fichaDe(ejercicioId) : null

  const alternar = () => {
    setMontado(true)
    setAbierto((v) => !v)
  }

  return (
    <>
      <div
        className="fixed right-3.5 sm:right-5 z-40"
        style={{ bottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
      >
        <motion.button
          type="button"
          onClick={alternar}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-expanded={abierto}
          /* En movil el rotulo no se pinta, asi que el nombre se lo da el
             `aria-label`. Con un `sr-only` dentro, en escritorio se anunciaba
             dos veces: el rotulo visible y la copia oculta. */
          aria-label="Profesor 42 IA"
          className={clsx(
            'flex h-11 w-11 sm:h-auto sm:w-auto items-center justify-center gap-2 rounded-full border text-sm font-bold shadow-lg transition-all sm:px-4 sm:py-2.5',
            abierto
              ? 'border-line-strong bg-ink text-paper'
              : 'border-accent-line bg-accent text-white shadow-accent/25'
          )}
        >
          <span className="relative">
            <Bot size={19} />
            <span className="absolute -right-1 -top-1 h-2 w-2 animate-pulse rounded-full border-2 border-accent bg-emerald-400" />
          </span>
          {/* El rotulo solo cuando hay sitio. En movil el boton queda como circulo
              compacto de 44px para no tapar el contenido de las tarjetas. */}
          <span className="hidden sm:inline">Profesor 42 IA</span>
          {ficha && (
            <span className="hidden rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-normal sm:inline-block">
              {ficha.nombre}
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
