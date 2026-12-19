import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { Maximize2, Minimize2, X } from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { catalogoLibft, fichaLibftDe } from '@/data/libft/catalogo'
import { FUNDAMENTOS_INDICE, TODAS_LAS_LECCIONES_IDS } from '@/data/fundamentos/curso'
import { useEjercicio } from '@/hooks/useEjercicio'
import { useProgressStore } from '@/store/progressStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'
import TutorChatCore from './TutorChatCore'

function detectSelectionFromLocation(pathname, search, ultimaLeccion) {
  const rankMatch = pathname.match(/\/(?:ejercicio|practicar)\/([a-zA-Z0-9_-]+)/)
  if (rankMatch?.[1]) {
    return { kind: 'rank02', id: rankMatch[1] }
  }

  const libftMatch = pathname.match(/\/libft\/([a-zA-Z0-9_-]+)/)
  if (libftMatch?.[1]) {
    return { kind: 'libft', id: libftMatch[1] }
  }

  if (pathname.startsWith('/fundamentos')) {
    const params = new URLSearchParams(search)
    const lec = params.get('leccion') || ultimaLeccion || 'what-is-program'
    return { kind: 'fundamentos', id: lec }
  }

  if (pathname.startsWith('/herramientas')) {
    return { kind: 'herramientas', id: 'herramientas' }
  }

  return { kind: 'platform', id: '' }
}

export default function GlobalAiTutorDrawer({ abierto = false, onCerrar = () => {} }) {
  const location = useLocation()
  const [isExpanded, setIsExpanded] = useState(false)

  const ejerciciosProg = useProgressStore((s) => s.ejercicios)
  const libftProg = useLibftStore((s) => s.progreso)
  const fundamentosDoneMap = useFundamentosStore((s) => s.completadas)
  const ultimaLeccion = useFundamentosStore((s) => s.ultimaLeccion)

  const [selection, setSelection] = useState(() =>
    detectSelectionFromLocation(location.pathname, location.search, ultimaLeccion)
  )

  // Sincronizar automáticamente cuando el estudiante navega a otro ejercicio/proyecto
  useEffect(() => {
    setSelection(detectSelectionFromLocation(location.pathname, location.search, ultimaLeccion))
  }, [location.pathname, location.search, ultimaLeccion])

  // Cerrar con Escape
  useEffect(() => {
    if (!abierto) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto, onCerrar])

  // Cargar detalle completo solo cuando el contexto seleccionado es Rank 02
  const { ejercicio: activeRank02 } = useEjercicio(
    selection.kind === 'rank02' ? selection.id : ''
  )

  const activeContext = useMemo(() => {
    if (selection.kind === 'rank02' && activeRank02) {
      return { kind: 'rank02', ...activeRank02 }
    }
    if (selection.kind === 'libft') {
      const fn = fichaLibftDe(selection.id)
      if (fn) return { kind: 'libft', ...fn }
    }
    if (selection.kind === 'fundamentos') {
      const lec = FUNDAMENTOS_INDICE.find((l) => l.id === selection.id)
      if (lec) return { kind: 'fundamentos', ...lec }
    }
    if (selection.kind === 'herramientas') {
      return {
        kind: 'herramientas',
        id: 'herramientas',
        titulo: '7 Herramientas Universales de C',
      }
    }
    return {
      kind: 'platform',
      route: location.pathname,
      label: 'Plataforma 42 Prep Studio',
    }
  }, [selection, activeRank02, location.pathname])

  // Leer código actual del estudiante si existe para Rank 02 o Libft
  const codePreview = useMemo(() => {
    if (selection.kind === 'rank02' && selection.id) {
      try {
        return localStorage.getItem(`42prep-code-${selection.id}`) || ''
      } catch {
        return ''
      }
    }
    if (selection.kind === 'libft' && selection.id) {
      return libftProg[selection.id]?.codigo || ''
    }
    return ''
  }, [selection, libftProg, abierto])

  const platformProgress = useMemo(() => {
    const rank02Done = catalogo.filter((ex) => ejerciciosProg[ex.id]?.estado === 'dominado').length
    const libftDone = catalogoLibft.filter((fn) => libftProg[fn.id]?.estado === 'dominado').length
    const fundamentosDone = TODAS_LAS_LECCIONES_IDS.filter((id) => fundamentosDoneMap[id]).length
    return {
      rank02Done,
      rank02Total: catalogo.length,
      libftDone,
      libftTotal: catalogoLibft.length,
      fundamentosDone,
      fundamentosTotal: TODAS_LAS_LECCIONES_IDS.length,
    }
  }, [ejerciciosProg, libftProg, fundamentosDoneMap])

  return (
    <AnimatePresence>
      {abierto && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => (isExpanded ? setIsExpanded(false) : onCerrar())}
            className={clsx(
              'fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]',
              !isExpanded && 'sm:hidden'
            )}
          />

          <motion.aside
            role="dialog"
            aria-label="Profesor 42 IA"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={clsx(
              'fixed z-50 flex flex-col overflow-hidden border border-line-strong bg-paper shadow-pop max-w-[calc(100vw-1rem)]',
              isExpanded
                ? 'inset-2.5 sm:inset-6 md:inset-y-8 md:inset-x-auto md:left-1/2 md:w-[min(740px,92vw)] md:-translate-x-1/2 rounded-2xl sm:rounded-3xl'
                : 'inset-x-2 bottom-[4.5rem] h-[min(450px,68dvh)] sm:inset-x-auto sm:bottom-[4.75rem] sm:right-5 sm:w-[360px] sm:h-[min(510px,74dvh)] rounded-2xl'
            )}
          >
            <TutorChatCore
              storageKey="42prep-tutor-global-chat"
              context={activeContext}
              codePreview={codePreview}
              platformProgress={platformProgress}
              allowContextPicker
              compact
              onSelectContext={(sel) => setSelection(sel)}
              onNavigate={() => {
                if (window.innerWidth < 768) onCerrar()
              }}
              headerRight={
                <>
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    title={isExpanded ? 'Restaurar tamaño' : 'Ampliar ventana'}
                    aria-label={isExpanded ? 'Restaurar tamaño' : 'Ampliar ventana'}
                    className="hidden sm:inline-flex rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-sunk hover:text-ink"
                  >
                    {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={onCerrar}
                    title="Cerrar (Esc)"
                    aria-label="Cerrar Profesor 42"
                    className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-sunk hover:text-ink"
                  >
                    <X size={16} />
                  </button>
                </>
              }
            />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
