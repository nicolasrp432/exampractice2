import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Map, Wrench, Clock, BarChart2, GraduationCap, Brain, Layers,
  ChevronLeft, ChevronRight, X, Heart, MessageSquarePlus,
} from 'lucide-react'
import clsx from 'clsx'
import { useProgressStore } from '@/store/progressStore'
import { useLibftStore } from '@/store/libftStore'
import { useUiModalsStore } from '@/store/uiModalsStore'
import { catalogoPorNivel } from '@/data/catalogo'
import { catalogoLibft } from '@/data/libft/catalogo'
import RoomIcon from '@/components/palace/RoomIcon'
import { prefetchRoute } from '@/utils/prefetchRoutes'

const LEARN_ITEMS = [
  { to: '/',            icon: Home,          label: 'Inicio'      },
  { to: '/fundamentos', icon: GraduationCap, label: 'Fundamentos' },
  { to: '/libft',       icon: Layers,        label: '42 Libft', badgeKey: 'libft' },
  { to: '/palacio',     icon: Map,           label: 'Palacio'     },
]

const PRACTICE_ITEMS = [
  { to: '/examen',      icon: Clock,     label: 'Examen'       },
  { to: '/flashcards',  icon: Brain,     label: 'Flashcards'   },
  { to: '/herramientas',icon: Wrench,    label: 'Herramientas' },
  { to: '/progreso',    icon: BarChart2, label: 'Progreso'     },
]

/* Los totales NO se escriben a mano.
   Estaban puestos a dedo aquí y otra vez en Home.jsx, y los dos se habían
   quedado atrás: decían 12/17/15/3 cuando el catálogo tiene 12/19/15/10. El
   Garaje prometía 3 ejercicios y hay 10, así que la barra de progreso mentía
   sobre cuánto queda y nueve ejercicios no se veían al navegar por niveles.
   Una constante duplicada no se actualiza en los dos sitios: se deriva. */
const totalDe = (nivel) => (catalogoPorNivel[nivel] || []).length

const LEVELS = [
  { nivel: 1, room: 'Cocina', to: '/ejercicios/1', color: 'text-purple-600', activeBg: 'bg-purple-50', activeBar: 'bg-purple-500' },
  { nivel: 2, room: 'Salón', to: '/ejercicios/2', color: 'text-green-600',  activeBg: 'bg-green-50',  activeBar: 'bg-green-500'  },
  { nivel: 3, room: 'Dormitorio', to: '/ejercicios/3', color: 'text-orange-600', activeBg: 'bg-orange-50', activeBar: 'bg-orange-500' },
  { nivel: 4, room: 'Garaje',  to: '/ejercicios/4', color: 'text-red-600',    activeBg: 'bg-red-50',    activeBar: 'bg-red-500'    },
]

export default function Sidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  const [collapsed, setCollapsed] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true))
  const ejercicios = useProgressStore(s => s.ejercicios)
  const libftProg = useLibftStore(s => s.progreso)
  const openSupport = useUiModalsStore(s => s.openSupport)
  const openSuggestions = useUiModalsStore(s => s.openSuggestions)
  const onboardingOpen = useUiModalsStore(s => s.onboardingOpen)
  const effectiveCollapsed = collapsed && !onboardingOpen
  const libftDone = catalogoLibft.filter(fn => libftProg[fn.id]?.estado === 'dominado').length

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)')
    const onChange = (e) => setIsDesktop(e.matches)
    setIsDesktop(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const renderNavLink = (isDrawer) => ({ to, icon: Icon, label, badgeKey }) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      onMouseEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onClick={() => {
        if (isDrawer) onCloseMobile()
      }}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors duration-150',
          isActive
            ? 'bg-accent-soft text-accent-ink font-semibold'
            : 'text-ink-soft hover:text-ink hover:bg-sunk/80'
        )
      }
      title={effectiveCollapsed && !isDrawer ? label : undefined}
    >
      <Icon size={17} className="shrink-0" />
      {(!effectiveCollapsed || isDrawer) && (
        <span className="flex flex-1 items-center justify-between gap-1.5 min-w-0">
          <span className="truncate">{label}</span>
          {badgeKey === 'libft' && (
            <span className="rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-ink-soft">
              {libftDone}/{catalogoLibft.length}
            </span>
          )}
        </span>
      )}
    </NavLink>
  )

  const renderContent = (isDrawer = false) => (
    <div className="flex flex-col h-full bg-surface">
      {/* Logo & Header */}
      <div className="flex items-center justify-between h-14 px-4 border-b border-line">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-ink flex items-center justify-center text-paper font-bold text-sm shrink-0">
            42
          </div>
          {(!effectiveCollapsed || isDrawer) && (
            <span className="font-semibold text-ink whitespace-nowrap overflow-hidden">
              Prep Studio
            </span>
          )}
        </div>
        {isDrawer && (
          <button
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-ink-soft hover:text-ink hover:bg-sunk transition-colors"
            aria-label="Cerrar menú de navegación"
            title="Cerrar menú"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navegación agrupada */}
      <nav data-tour-scroll="sidebar" className="flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto">
        <div data-tour="sidebar-learn" className="flex flex-col gap-0.5">
          {(!effectiveCollapsed || isDrawer) && (
            <p className="px-2.5 pt-1 text-[10.5px] font-semibold text-ink-faint uppercase tracking-wider mb-1">
              Aprender
            </p>
          )}
          {LEARN_ITEMS.map(renderNavLink(isDrawer))}
        </div>

        {/* Separador + Niveles Rank 02 */}
        <div data-tour="sidebar-levels" className="flex flex-col gap-0.5">
          <div className="mt-3 mb-1">
            {(!effectiveCollapsed || isDrawer) ? (
              <p className="px-2.5 text-[10.5px] font-semibold text-ink-faint uppercase tracking-wider mb-1">
                Exam Rank 02
              </p>
            ) : (
              <div className="border-t border-line mx-2 my-2" />
            )}
          </div>

          {LEVELS.map(({ nivel, room, to, color, activeBg, activeBar }) => {
            const total = totalDe(nivel)
            const levelExs = catalogoPorNivel[nivel] ?? []
            const dominados = levelExs.filter(ex => ejercicios[ex.id]?.estado === 'dominado').length
            const pct = Math.round((dominados / (levelExs.length || 1)) * 100)

            return (
              <NavLink
                key={nivel}
                to={to}
                onMouseEnter={() => prefetchRoute(to)}
                onFocus={() => prefetchRoute(to)}
                onClick={() => {
                  if (isDrawer) onCloseMobile()
                }}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-2.5 py-2 rounded-lg transition-colors duration-150 group',
                    isActive ? activeBg : 'hover:bg-sunk/70'
                  )
                }
                title={effectiveCollapsed && !isDrawer ? `Nivel ${nivel} — ${room}` : undefined}
              >
                <RoomIcon nivel={nivel} size={20} />
                {(!effectiveCollapsed || isDrawer) && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={clsx('text-[13px] font-medium', color)}>{room}</span>
                      <span className="font-mono text-[10.5px] tabular-nums text-ink-faint">{dominados}/{total}</span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-sunk overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full transition-all duration-500', activeBar)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </NavLink>
            )
          })}
        </div>

        {/* Separador + Repasar */}
        <div data-tour="sidebar-practice" className="flex flex-col gap-0.5">
          <div className="mt-3 mb-1">
            {(!effectiveCollapsed || isDrawer) ? (
              <p className="px-2.5 text-[10.5px] font-semibold text-ink-faint uppercase tracking-wider mb-1">
                Evaluar y Repasar
              </p>
            ) : (
              <div className="border-t border-line mx-2 my-2" />
            )}
          </div>
          {PRACTICE_ITEMS.map(renderNavLink(isDrawer))}
        </div>
      </nav>

      {/* Comunidad: Sugerencias + Apoyar el proyecto (sutil y no intrusivo) */}
      <div
        data-tour="sidebar-community"
        className="p-2 border-t border-line space-y-0.5"
      >
        <button
          type="button"
          onClick={() => {
            if (isDrawer) onCloseMobile()
            openSuggestions()
          }}
          className={clsx(
            'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:bg-sunk transition-colors duration-150',
            effectiveCollapsed && !isDrawer && 'justify-center px-0'
          )}
          title="Enviar sugerencia o reportar un error"
        >
          <MessageSquarePlus size={15} className="shrink-0 text-ink-faint" />
          {(!effectiveCollapsed || isDrawer) && <span className="truncate">Sugerencias</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            if (isDrawer) onCloseMobile()
            openSupport()
          }}
          className={clsx(
            'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-soft hover:text-accent-ink hover:bg-accent-soft transition-colors duration-150',
            effectiveCollapsed && !isDrawer && 'justify-center px-0'
          )}
          title="Apoyar el mantenimiento gratuito del proyecto (voluntario)"
        >
          <Heart size={15} className="shrink-0 text-accent" />
          {(!effectiveCollapsed || isDrawer) && <span className="truncate">Apoyar el proyecto</span>}
        </button>
      </div>

      {/* Botón colapsar (solo desktop) */}
      {!isDrawer && (
        <div className="p-2 border-t border-line">
          <button
            onClick={() => setCollapsed(c => !c)}
            className="w-full flex items-center justify-center gap-2 py-1.5 px-2 rounded-lg text-ink-faint hover:text-ink hover:bg-sunk transition-colors duration-150 text-sm"
            title={effectiveCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            {effectiveCollapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span className="text-xs">Colapsar</span></>}
          </button>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Sidebar Desktop (Only mounted on desktop screens >= 768px) */}
      {isDesktop && (
        <motion.aside
          animate={{ width: effectiveCollapsed ? 64 : 240 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="relative flex flex-col h-screen bg-surface border-r border-line overflow-hidden shrink-0 z-20"
        >
          {renderContent(false)}
        </motion.aside>
      )}

      {/* Mobile Drawer (Only mounted on mobile screens < 768px when opened) */}
      {!isDesktop && (
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={onCloseMobile}
                className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                drag="x"
                dragConstraints={{ left: -300, right: 0 }}
                dragElastic={0.1}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70 || info.velocity.x < -300) onCloseMobile()
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-line z-50 shadow-2xl overflow-hidden touch-pan-y"
              >
                {renderContent(true)}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}
    </>
  )
}
