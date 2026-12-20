import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Map,
  Search,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react'
import clsx from 'clsx'
import { useUiModalsStore } from '@/store/uiModalsStore'
import {
  buildSpotRect,
  computePopoverLayout,
  MOBILE_BREAKPOINT,
} from './tourPosition'

const WELCOME_FLOW = [
  { icon: GraduationCap, title: 'Entender', desc: 'RAM y 3D' },
  { icon: Brain, title: 'Fijar', desc: 'Palacio + Anki' },
  { icon: Terminal, title: 'Practicar', desc: 'GCC y Norma' },
  { icon: Clock, title: 'Simular', desc: 'Examen real' },
]

const TOUR_STEPS = [
  {
    id: 'welcome',
    target: null,
    needsSidebar: false,
    placement: 'auto',
    icon: Sparkles,
    label: 'Guía rápida · 30 s',
    title: 'Aprende C, entrena y aprueba 42',
    body: 'La plataforma sigue 4 pasos simples, sin relleno:',
    isWelcome: true,
  },
  {
    id: 'learn',
    target: '[data-tour="sidebar-learn"]',
    needsSidebar: true,
    sidebarScroll: 'top',
    placement: 'right',
    icon: GraduationCap,
    label: 'Base',
    title: 'Empieza por tu nivel',
    body: 'Aprende C desde cero en Fundamentos, domina 42 Libft paso a paso o explora el Palacio 3D.',
    chips: [
      { text: 'Fundamentos' },
      { text: '42 Libft' },
      { text: 'Palacio 3D' },
    ],
  },
  {
    id: 'levels',
    target: '[data-tour="sidebar-levels"]',
    needsSidebar: true,
    sidebarScroll: 'element',
    placement: 'right',
    icon: Map,
    label: 'Exam Rank 02',
    title: '4 habitaciones = 4 niveles',
    body: 'Los 56 ejercicios del examen ordenados por dificultad, con tu progreso en tiempo real.',
    chips: [
      { text: 'Cocina · N1', dot: 'bg-purple-500' },
      { text: 'Salón · N2', dot: 'bg-green-500' },
      { text: 'Dormitorio · N3', dot: 'bg-orange-500' },
      { text: 'Garaje · N4', dot: 'bg-red-500' },
    ],
  },
  {
    id: 'practice',
    target: '[data-tour="sidebar-practice"]',
    needsSidebar: true,
    sidebarScroll: 'bottom',
    placement: 'right',
    icon: Terminal,
    label: 'Entrenamiento',
    title: 'Entrena como en el examen',
    body: 'Simulador con reloj, Flashcards Anki, utilidades de C y tus estadísticas en un solo lugar.',
    chips: [
      { text: 'Simulador' },
      { text: 'Flashcards' },
      { text: 'Herramientas' },
    ],
  },
  {
    id: 'search',
    target: '[data-tour="header-search"]',
    needsSidebar: false,
    placement: 'bottom',
    icon: Search,
    label: 'Buscador',
    title: 'Encuentra todo al instante',
    body: 'Salta directo a cualquier ejercicio, función de Libft o sección sin dar rodeos.',
    shortcutDesktop: '⌘K / Ctrl + K',
    shortcutMobile: 'Toca la lupa arriba',
  },
  {
    id: 'tutor',
    target: '[data-tour="tutor-fab"]',
    needsSidebar: false,
    placement: 'top',
    icon: GraduationCap,
    label: 'Profesor 42 IA',
    title: 'Tu tutor siempre a mano',
    body: 'Sabe en qué ejercicio estás y te guía con pistas claras sin regalarte la solución.',
    shortcutDesktop: '⌘J / Ctrl + J',
    shortcutMobile: 'Toca este botón cuando te atasques',
    isFinal: true,
  },
]

const SPRING_TRANSITION = { type: 'spring', stiffness: 360, damping: 34 }

function getViewport() {
  if (typeof window === 'undefined') return { width: 1024, height: 768 }
  return { width: window.innerWidth, height: window.innerHeight }
}

function scrollSidebarForStep(el, mode, isMobile) {
  const nav = el.closest('[data-tour-scroll="sidebar"]')
  if (!nav) return
  if (mode === 'top') {
    nav.scrollTop = 0
  } else if (mode === 'bottom') {
    nav.scrollTop = nav.scrollHeight
  } else if (mode === 'element') {
    if (isMobile) {
      nav.scrollTop = Math.max(0, el.offsetTop - 8)
    } else {
      el.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }
}

export default function ProjectOnboardingTour({
  mobileMenuOpen = false,
  setMobileMenuOpen = () => {},
}) {
  const navigate = useNavigate()
  const open = useUiModalsStore((s) => s.onboardingOpen)
  const closeOnboarding = useUiModalsStore((s) => s.closeOnboarding)

  const [stepIdx, setStepIdx] = useState(0)
  const [viewport, setViewport] = useState(getViewport)
  const [spotRect, setSpotRect] = useState(null)
  const [cardSize, setCardSize] = useState({ width: 340, height: 220 })

  const cardRef = useRef(null)
  const drawerOpenedByTourRef = useRef(false)
  const hadSpotRef = useRef(false)

  const isMobile = viewport.width < MOBILE_BREAKPOINT
  const step = TOUR_STEPS[stepIdx] || TOUR_STEPS[0]
  const Icon = step.icon
  const isFirst = stepIdx === 0
  const isLast = stepIdx === TOUR_STEPS.length - 1

  const handleClose = useCallback(() => {
    if (drawerOpenedByTourRef.current) {
      setMobileMenuOpen(false)
      drawerOpenedByTourRef.current = false
    }
    closeOnboarding()
  }, [closeOnboarding, setMobileMenuOpen])

  const jumpTo = useCallback(
    (path) => {
      handleClose()
      if (path) navigate(path)
    },
    [handleClose, navigate]
  )

  // Reinicia al primer paso al abrir y cierra el drawer móvil al cerrar el tour
  useEffect(() => {
    if (open) {
      setStepIdx(0)
      setSpotRect(null)
      hadSpotRef.current = false
    } else if (drawerOpenedByTourRef.current) {
      setMobileMenuOpen(false)
      drawerOpenedByTourRef.current = false
    }
  }, [open, setMobileMenuOpen])

  // Sincroniza apertura/cierre del drawer en móvil según si el paso señala al sidebar
  useEffect(() => {
    if (!open) return
    if (!isMobile) return

    if (step.needsSidebar) {
      if (!mobileMenuOpen) {
        drawerOpenedByTourRef.current = true
        setMobileMenuOpen(true)
      }
    } else if (mobileMenuOpen) {
      setMobileMenuOpen(false)
      drawerOpenedByTourRef.current = false
    }
  }, [open, isMobile, step.needsSidebar, mobileMenuOpen, setMobileMenuOpen])

  // Mide tamaño real de la tarjeta para calcular la posición exacta sin recortes
  useLayoutEffect(() => {
    if (!open || !cardRef.current) return
    const node = cardRef.current

    const syncSize = () => {
      const rect = node.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setCardSize((prev) =>
          Math.abs(prev.width - rect.width) > 1 || Math.abs(prev.height - rect.height) > 1
            ? { width: Math.round(rect.width), height: Math.round(rect.height) }
            : prev
        )
      }
    }

    syncSize()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(syncSize)
    ro.observe(node)
    return () => ro.disconnect()
  }, [open, stepIdx, isMobile])

  // Mide y sigue el elemento destacado (incluyendo animación del drawer móvil y sidebar)
  useLayoutEffect(() => {
    if (!open) return

    let rafId = null
    let cancelled = false

    const measure = () => {
      const vp = getViewport()
      setViewport((prev) =>
        prev.width !== vp.width || prev.height !== vp.height ? vp : prev
      )

      if (!step.target) {
        setSpotRect(null)
        return true
      }

      const el = document.querySelector(step.target)
      if (!el) return false

      if (step.needsSidebar && step.sidebarScroll) {
        scrollSidebarForStep(el, step.sidebarScroll, vp.width < MOBILE_BREAKPOINT)
      }

      const raw = el.getBoundingClientRect()
      // En móvil, espera a que el drawer haya entrado casi por completo en pantalla
      if (vp.width < MOBILE_BREAKPOINT && step.needsSidebar && raw.left < -16) {
        return false
      }

      const next = buildSpotRect(raw, vp, 6)
      if (!next) return false

      setSpotRect((prev) => {
        if (
          prev &&
          Math.abs(prev.top - next.top) < 1 &&
          Math.abs(prev.left - next.left) < 1 &&
          Math.abs(prev.width - next.width) < 1 &&
          Math.abs(prev.height - next.height) < 1
        ) {
          return prev
        }
        return next
      })
      return true
    }

    // Trackea durante ~450 ms para acompañar la animación del drawer móvil o expansión del sidebar
    const start = performance.now()
    const tick = (now) => {
      if (cancelled) return
      measure()
      if (now - start < 480) {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)

    const onUpdate = () => measure()
    window.addEventListener('resize', onUpdate)
    window.addEventListener('scroll', onUpdate, true)

    return () => {
      cancelled = true
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onUpdate)
      window.removeEventListener('scroll', onUpdate, true)
    }
  }, [open, step.target, step.needsSidebar, step.sidebarScroll, mobileMenuOpen])

  useEffect(() => {
    if (spotRect) hadSpotRef.current = true
    else hadSpotRef.current = false
  }, [spotRect])

  // Atajos de teclado: Esc, ←, →
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        handleClose()
      } else if (e.key === 'ArrowRight') {
        if (isLast) handleClose()
        else setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, isLast, handleClose])

  const layout = computePopoverLayout({
    spotRect,
    cardSize,
    viewport,
    preferred: step.placement,
  })

  const arrowStyle = (() => {
    if (!layout.showArrow) return null
    if (layout.side === 'right') {
      return {
        className: '-left-[6px] border-l border-b',
        style: { top: layout.arrowOffset - 6 },
      }
    }
    if (layout.side === 'left') {
      return {
        className: '-right-[6px] border-r border-t',
        style: { top: layout.arrowOffset - 6 },
      }
    }
    if (layout.side === 'bottom') {
      return {
        className: '-top-[6px] border-l border-t',
        style: { left: layout.arrowOffset - 6 },
      }
    }
    if (layout.side === 'top') {
      return {
        className: '-bottom-[6px] border-r border-b',
        style: { left: layout.arrowOffset - 6 },
      }
    }
    return null
  })()

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
        >
          {/* Capa oscurecida con recorte real (spotlight) para dejar el objetivo 100% nítido */}
          <motion.svg
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 h-full w-full pointer-events-auto"
            aria-hidden="true"
          >
            <defs>
              <mask id="tour-spotlight-mask">
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {spotRect && (
                  <motion.rect
                    initial={
                      hadSpotRef.current
                        ? false
                        : {
                            x: spotRect.left,
                            y: spotRect.top,
                            width: spotRect.width,
                            height: spotRect.height,
                          }
                    }
                    animate={{
                      x: spotRect.left,
                      y: spotRect.top,
                      width: spotRect.width,
                      height: spotRect.height,
                    }}
                    transition={SPRING_TRANSITION}
                    rx="14"
                    ry="14"
                    fill="black"
                  />
                )}
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="rgba(10, 12, 18, 0.58)"
              mask="url(#tour-spotlight-mask)"
              onClick={handleClose}
            />
          </motion.svg>

          {/* Marco luminoso alrededor de la zona señalada */}
          {spotRect && (
            <motion.div
              aria-hidden="true"
              initial={
                hadSpotRef.current
                  ? false
                  : {
                      opacity: 0,
                      top: spotRect.top,
                      left: spotRect.left,
                      width: spotRect.width,
                      height: spotRect.height,
                    }
              }
              animate={{
                opacity: 1,
                top: spotRect.top,
                left: spotRect.left,
                width: spotRect.width,
                height: spotRect.height,
              }}
              exit={{ opacity: 0 }}
              transition={SPRING_TRANSITION}
              className="pointer-events-none fixed z-[61] rounded-[14px] border-2 border-accent shadow-[0_0_0_4px_rgba(37,99,235,0.28)]"
            />
          )}

          {/* Tarjeta flotante anclada al objetivo */}
          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{
              opacity: 1,
              scale: 1,
              top: layout.top,
              left: layout.left,
            }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{
              opacity: { duration: 0.16 },
              scale: { duration: 0.16 },
              top: SPRING_TRANSITION,
              left: SPRING_TRANSITION,
            }}
            className={clsx(
              'pointer-events-auto fixed z-[62] rounded-2xl border border-line bg-surface shadow-pop',
              step.isWelcome
                ? 'w-[min(calc(100vw-24px),430px)]'
                : 'w-[min(calc(100vw-24px),340px)]'
            )}
          >
            {/* Flecha direccional apuntando al elemento señalado */}
            {arrowStyle && (
              <span
                aria-hidden="true"
                style={arrowStyle.style}
                className={clsx(
                  'pointer-events-none absolute h-3 w-3 rotate-45 bg-surface border-line',
                  arrowStyle.className
                )}
              />
            )}

            <div className="p-4 sm:p-5">
              {/* Progreso segmentado + cabecera compacta */}
              <div className="mb-3 flex items-center gap-1">
                {TOUR_STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIdx(i)}
                    aria-label={`Ir al paso ${i + 1} de ${TOUR_STEPS.length}`}
                    className={clsx(
                      'h-1 flex-1 rounded-full transition-colors duration-200',
                      i <= stepIdx ? 'bg-accent' : 'bg-line'
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent border border-accent-line">
                    <Icon size={13} />
                  </span>
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-accent-ink truncate">
                    {step.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums text-ink-faint">
                    {stepIdx + 1}/{TOUR_STEPS.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Cerrar tour"
                    title="Cerrar tour (Esc)"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-ink-faint hover:bg-sunk hover:text-ink transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Contenido del paso */}
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="mt-2.5 space-y-3"
              >
                  <div>
                    <h2
                      id="onboarding-title"
                      className="text-[15px] sm:text-base font-bold tracking-tight text-ink leading-snug"
                    >
                      {step.title}
                    </h2>
                    <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>

                  {/* Paso 1: flujo visual de 4 iconos */}
                  {step.isWelcome && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
                      {WELCOME_FLOW.map(({ icon: StepIcon, title, desc }, idx) => (
                        <div
                          key={title}
                          className="flex flex-col items-center rounded-xl border border-line bg-paper px-2 py-2.5 text-center"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent border border-accent-line">
                            <StepIcon size={15} />
                          </span>
                          <p className="mt-1.5 text-[11.5px] font-bold text-ink leading-tight">
                            {idx + 1}. {title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-ink-faint leading-tight">
                            {desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Etiquetas visuales (chips / habitaciones con punto de color) */}
                  {step.chips?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {step.chips.map((chip) => (
                        <span
                          key={chip.text}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-1 font-mono text-[10.5px] font-semibold text-ink"
                        >
                          {chip.dot && (
                            <span className={clsx('h-1.5 w-1.5 rounded-full shrink-0', chip.dot)} />
                          )}
                          {chip.text}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Atajo de teclado / pista táctil */}
                  {(step.shortcutDesktop || step.shortcutMobile) && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-accent-line bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-accent-ink">
                      {isMobile ? step.shortcutMobile : step.shortcutDesktop}
                    </div>
                  )}

                  {/* Accesos directos prácticos en el último paso */}
                  {step.isFinal && (
                    <div className="space-y-2 pt-0.5">
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => jumpTo('/fundamentos')}
                          className="flex flex-col items-center gap-1 rounded-xl border border-line bg-paper px-2 py-2 text-center transition-colors hover:border-accent-line hover:bg-accent-soft"
                        >
                          <GraduationCap size={14} className="text-accent" />
                          <span className="text-[11px] font-semibold text-ink truncate w-full">
                            Fundamentos
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpTo('/palacio')}
                          className="flex flex-col items-center gap-1 rounded-xl border border-line bg-paper px-2 py-2 text-center transition-colors hover:border-accent-line hover:bg-accent-soft"
                        >
                          <Map size={14} className="text-accent" />
                          <span className="text-[11px] font-semibold text-ink truncate w-full">
                            Palacio 3D
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpTo('/examen')}
                          className="flex flex-col items-center gap-1 rounded-xl border border-line bg-paper px-2 py-2 text-center transition-colors hover:border-accent-line hover:bg-accent-soft"
                        >
                          <Clock size={14} className="text-accent" />
                          <span className="text-[11px] font-semibold text-ink truncate w-full">
                            Simulador
                          </span>
                        </button>
                      </div>
                      <p className="flex items-center gap-1.5 text-[11px] text-ink-faint">
                        <HelpCircle size={12} className="shrink-0 text-ink-faint" />
                        <span>Puedes repetir esta guía cuando quieras en «?» arriba.</span>
                      </p>
                    </div>
                  )}
              </motion.div>

              {/* Controles inferiores */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                {isFirst ? (
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-ink-faint hover:bg-sunk hover:text-ink transition-colors"
                  >
                    Saltar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
                  >
                    <ArrowLeft size={13} />
                    <span>Atrás</span>
                  </button>
                )}

                {isLast ? (
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-card hover:bg-accent-hover transition-colors"
                  >
                    <CheckCircle2 size={14} />
                    <span>¡Empezar!</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-card hover:bg-accent-hover transition-colors"
                  >
                    <span>{isFirst ? 'Ver recorrido' : 'Siguiente'}</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
