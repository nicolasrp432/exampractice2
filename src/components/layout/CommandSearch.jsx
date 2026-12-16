import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, ArrowRight, Layers, Code2, Compass, CheckCircle2, GraduationCap, X } from 'lucide-react'
import clsx from 'clsx'
import { catalogo } from '@/data/catalogo'
import { catalogoLibft } from '@/data/libft/catalogo'
import { FUNDAMENTOS_INDICE } from '@/data/fundamentos/curso'
import { useProgressStore } from '@/store/progressStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'

const ROOM_NAME = { 1: 'Cocina · N1', 2: 'Salón · N2', 3: 'Dormitorio · N3', 4: 'Garaje · N4' }

const STATIC_PAGES = [
  { id: 'nav-home', title: 'Inicio', subtitle: 'Panel general y resumen de estudio', to: '/', group: 'Navegación', badge: 'Panel' },
  { id: 'nav-fund', title: 'Fundamentos de C', subtitle: 'Memoria, punteros, bits, listas, ASCII y stack', to: '/fundamentos', group: 'Navegación', badge: 'Guía' },
  { id: 'nav-libft', title: '42 Libft · 43 funciones', subtitle: 'Parte 1, Parte 2 y Bonus t_list con animación 2D/3D', to: '/libft', group: 'Navegación', badge: 'Libft' },
  { id: 'nav-palacio', title: 'Palacio de la Memoria', subtitle: 'Habitaciones y personajes Campayo', to: '/palacio', group: 'Navegación', badge: 'Memoria' },
  { id: 'nav-exam', title: 'Simulador de Examen', subtitle: 'Sesión cronometrada Rank 02 estilo 42', to: '/examen', group: 'Navegación', badge: 'Examen' },
  { id: 'nav-flash', title: 'Flashcards (Anki)', subtitle: 'Repaso espaciado de patrones y fórmulas', to: '/flashcards', group: 'Navegación', badge: 'Repaso' },
  { id: 'nav-tools', title: 'Herramientas y Gym', subtitle: 'Decodificador de subjects, quiz y lógica', to: '/herramientas', group: 'Navegación', badge: 'Tools' },
  { id: 'nav-prog', title: 'Progreso y Estadísticas', subtitle: 'Dominio por nivel y racha de estudio', to: '/progreso', group: 'Navegación', badge: 'Stats' },
]

export default function CommandSearch({ open, onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)

  const rankProg = useProgressStore((s) => s.ejercicios)
  const libftProg = useLibftStore((s) => s.progreso)
  const fundDone = useFundamentosStore((s) => s.completadas)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setCursor(0)
    const id = setTimeout(() => inputRef.current?.focus(), 20)
    return () => clearTimeout(id)
  }, [open])

  const allItems = useMemo(() => {
    const rankItems = catalogo.map((ex) => ({
      id: `r2-${ex.id}`,
      title: ex.nombre,
      subtitle: ex.descripcion || ROOM_NAME[ex.nivel],
      to: `/ejercicio/${ex.id}`,
      group: 'Exam Rank 02',
      badge: ROOM_NAME[ex.nivel],
      done: rankProg[ex.id]?.estado === 'dominado',
      searchText: `${ex.nombre} ${ex.id} ${ex.descripcion || ''} nivel ${ex.nivel} ${ROOM_NAME[ex.nivel]}`.toLowerCase(),
    }))
    const libftItems = catalogoLibft.map((fn) => ({
      id: `lf-${fn.id}`,
      title: fn.nombre,
      subtitle: fn.resumen,
      to: `/libft/${fn.id}`,
      group: '42 Libft',
      badge: fn.parte === 'parte1' ? 'Libft P1' : fn.parte === 'parte2' ? 'Libft P2' : 'Libft Bonus',
      done: libftProg[fn.id]?.estado === 'dominado',
      searchText: `${fn.nombre} ${fn.id} ${fn.resumen} ${fn.regla} ${fn.prototipo} libft ${fn.parte}`.toLowerCase(),
    }))
    const fundItems = FUNDAMENTOS_INDICE.map((f) => ({
      id: `fd-${f.id}`,
      title: f.titulo,
      subtitle: f.subtitulo,
      to: `/fundamentos?tema=${f.id}`,
      group: 'Fundamentos',
      badge: `Curso ${f.modulo}`,
      done: Boolean(fundDone[f.id]),
      searchText: `${f.titulo} ${f.subtitulo} ${f.id} fundamentos curso ${f.modulo}`.toLowerCase(),
    }))
    return [
      ...STATIC_PAGES.map((p) => ({
        ...p,
        done: false,
        searchText: `${p.title} ${p.subtitle} ${p.badge}`.toLowerCase(),
      })),
      ...fundItems,
      ...libftItems,
      ...rankItems,
    ]
  }, [rankProg, libftProg, fundDone])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return [
        ...STATIC_PAGES.slice(0, 4).map((p) => ({ ...p, done: false })),
        ...allItems.filter((it) => it.group === '42 Libft').slice(0, 4),
        ...allItems.filter((it) => it.group === 'Exam Rank 02').slice(0, 4),
      ]
    }
    return allItems
      .filter((it) => it.searchText.includes(q))
      .sort((a, b) => {
        const aStarts = a.title.toLowerCase().startsWith(q) ? 0 : 1
        const bStarts = b.title.toLowerCase().startsWith(q) ? 0 : 1
        return aStarts - bStarts
      })
      .slice(0, 14)
  }, [query, allItems])

  useEffect(() => {
    setCursor(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c) => (results.length ? (c + 1) % results.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c) => (results.length ? (c - 1 + results.length) % results.length : 0))
      } else if (e.key === 'Enter' && results[cursor]) {
        e.preventDefault()
        navigate(results[cursor].to)
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results, cursor, navigate, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-3 pt-[10vh] backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Buscador rápido de ejercicios y temas"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search size={16} className="shrink-0 text-ink-faint" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ejercicios Rank 02, funciones Libft o secciones…"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="rounded-md p-1 text-ink-faint hover:bg-sunk hover:text-ink"
              >
                <X size={15} />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-xs text-ink-faint">
                  No se encontraron resultados para “{query}”.
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {results.map((item, idx) => {
                    const active = idx === cursor
                    const Icon =
                      item.group === 'Fundamentos'
                        ? GraduationCap
                        : item.group === '42 Libft'
                        ? Layers
                        : item.group === 'Exam Rank 02'
                        ? Code2
                        : Compass
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setCursor(idx)}
                          onClick={() => {
                            navigate(item.to)
                            onClose()
                          }}
                          className={clsx(
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors',
                            active ? 'bg-accent-soft text-accent-ink' : 'text-ink hover:bg-sunk/80'
                          )}
                        >
                          <span
                            className={clsx(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                              active
                                ? 'border-accent-line bg-surface text-accent'
                                : 'border-line bg-paper text-ink-soft'
                            )}
                          >
                            <Icon size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-mono text-xs font-bold text-ink">
                                {item.title}
                              </span>
                              {item.done && <CheckCircle2 size={12} className="shrink-0 text-ok" />}
                            </div>
                            <p className="truncate text-[11px] text-ink-soft">{item.subtitle}</p>
                          </div>
                          <span className="shrink-0 rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-soft">
                            {item.badge}
                          </span>
                          <ArrowRight size={13} className={clsx('shrink-0', active ? 'text-accent' : 'text-ink-faint/40')} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-sunk/55 px-4 py-2 text-[10.5px] text-ink-faint">
              <div className="flex items-center gap-3">
                <span><kbd className="rounded border border-line bg-surface px-1 font-mono">↑</kbd> <kbd className="rounded border border-line bg-surface px-1 font-mono">↓</kbd> navegar</span>
                <span><kbd className="rounded border border-line bg-surface px-1 font-mono">↵</kbd> abrir</span>
              </div>
              <span>16 Fundamentos · 56 Rank 02 · 43 Libft</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
