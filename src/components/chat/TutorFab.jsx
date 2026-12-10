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
      <div className="fixed bottom-5 right-5 z-40">
        <motion.button
          type="button"
          onClick={alternar}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-expanded={abierto}
          /* En movil el rotulo no se pinta, asi que el nombre se lo da el
             `aria-label`. Con un `sr-only` dentro, en escritorio se anunciaba
             dos veces: el rotulo visible y la copia oculta. */
          aria-label="Profesor 42 IA"
          className={clsx(
            'flex items-center gap-2 rounded-full border p-3 text-sm font-bold shadow-xl transition-all sm:px-4 sm:py-3',
            abierto
              ? 'border-zinc-700 bg-zinc-900 text-white'
              : 'border-purple-400/40 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-purple-500/25'
          )}
        >
          <span className="relative">
            <Bot size={20} />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-purple-600 bg-emerald-400" />
          </span>
          {/* El rotulo solo cuando hay sitio. En movil el boton medio 320 px
              de ancho y tapaba la esquina inferior derecha de TODA pagina:
              en la portada se comia la frase de «Proximos a repasar». Como
              circulo de 48 px tapa lo que tapa un dedo, que es lo normal. */}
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
