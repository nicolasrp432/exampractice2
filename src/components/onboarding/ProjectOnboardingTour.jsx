import { useEffect, useLayoutEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Compass,
  GraduationCap,
  Map,
  Terminal,
  Sparkles,
  Heart,
  ArrowLeft,
  ArrowRight,
  X,
  CheckCircle2,
  Layers,
  Clock,
  Brain,
  MessageSquarePlus,
} from 'lucide-react'
import clsx from 'clsx'
import { useUiModalsStore } from '@/store/uiModalsStore'

const TOUR_STEPS = [
  {
    id: 'welcome',
    target: null,
    icon: Compass,
    badge: 'PASO 1 · BIENVENIDA',
    title: 'Bienvenido a 42 Prep Studio',
    why: 'Por qué existe',
    whyText:
      'En los exámenes de 42 no basta con memorizar código de memoria: si te bloqueas en un puntero o un borde, Moulinette devuelve KO. Aquí entiendes visualmente qué ocurre en la RAM antes de picar una sola línea.',
    body: 'La plataforma sigue un ciclo de 4 fases: Entender (visualizaciones y videos) → Memorizar (Palacio 3D + Anki) → Practicar (GCC estricto + Norminette) → Examinarte (simulador real).',
    highlights: ['56 ejercicios Rank 02', '43 funciones Libft', 'Capítulo 00 de C', '100 % gratuito'],
  },
  {
    id: 'learn',
    target: '[data-tour="sidebar-learn"]',
    icon: GraduationCap,
    badge: 'PASO 2 · APRENDER DESDE LA BASE',
    title: 'Empieza según tu nivel: Fundamentos o 42 Libft',
    why: 'Por qué empezar aquí',
    whyText:
      'Dominar cómo funcionan los bytes, punteros y listas enlazadas hace que los ejercicios del examen dejen de parecer magia y se vuelvan mecánicos.',
    body: 'Si estás empezando en C, abre Fundamentos (Cap. 00) con laboratorios 3D interactivos. Si estás cursando el proyecto Libft, el Laboratorio Visual explica cada función parte por parte con tests reales.',
    highlights: ['Fundamentos Cap. 00', '42 Libft visual', 'Palacio completo'],
  },
  {
    id: 'palace',
    target: '[data-tour="sidebar-levels"]',
    icon: Map,
    badge: 'PASO 3 · EXAM RANK 02 Y PALACIO 3D',
    title: '4 habitaciones = los 4 niveles del Exam Rank 02',
    why: 'Por qué usamos un Palacio de la Memoria',
    whyText:
      'El cerebro olvida sintaxis abstracta bajo presión, pero recuerda lugares y escenas absurdas en segundos (Método Ramón Campayo).',
    body: 'Cocina (Nivel 1), Salón (Nivel 2), Dormitorio (Nivel 3) y Garaje (Nivel 4) organizan los 56 ejercicios. Cada uno tiene su tótem 3D animado, su historia y su regla mental de 3 segundos.',
    highlights: ['Cocina · 12', 'Salón · 19', 'Dormitorio · 15', 'Garaje · 10'],
  },
  {
    id: 'practice',
    target: '[data-tour="sidebar-practice"]',
    icon: Terminal,
    badge: 'PASO 4 · PRACTICAR, ANKI Y EXAMEN',
    title: 'Entrena en condiciones reales antes del examen',
    why: 'Por qué combinar práctica + Anki + simulador',
    whyText:
      'Escribir código bajo reloj con -Wall -Wextra -Werror y repasar con repetición espaciada (SM-2) elimina los fallos tontos del día del examen.',
    body: 'Usa el Modo Práctica con compilación C y Norminette integrada, repasa 5 minutos diarios en Flashcards Anki, apoya tus dudas en Herramientas (ASCII, bits, argv) y ponte a prueba en el Simulador de Examen.',
    highlights: ['GCC -Wall -Wextra -Werror', 'Anki SM-2', 'Simulador con reloj', 'Estadísticas'],
  },
  {
    id: 'superpowers',
    target: '[data-tour="tutor-fab"]',
    icon: Sparkles,
    badge: 'PASO 5 · ATAJOS Y PROFESOR 42 IA',
    title: 'Tus ayudas siempre a mano en cualquier pantalla',
    why: 'Por qué un tutor socrático',
    whyText:
      'Darte la solución directa no te enseña a depurar en el examen. El Profesor 42 IA lee en qué ejercicio estás y te guía con pistas visuales y preguntas clave.',
    body: 'Pulsa ⌘J / Ctrl+J (o el botón Profesor 42 abajo a la derecha) para preguntar sobre tu código. Usa ⌘K / Ctrl+K arriba para saltar al instante a cualquier ejercicio, y conecta la Nube opcional si quieres sincronizar tu progreso entre dispositivos.',
    highlights: ['⌘J · Profesor 42 IA', '⌘K · Buscador rápido', 'Funciona también offline'],
  },
  {
    id: 'community',
    target: '[data-tour="sidebar-community"]',
    icon: Heart,
    badge: 'PASO 6 · COMUNIDAD Y PRIMER PASO',
    title: 'Proyecto gratuito · Tu opinión lo hace mejor',
    why: 'Cómo colaborar (si te apetece)',
    whyText:
      'El proyecto es gratuito para todos los estudiantes de 42. Las sugerencias guían las próximas mejoras y las donaciones voluntarias cubren hosting, compiladores e IA.',
    body: 'En la parte inferior de la barra lateral encontrarás «Sugerencias» para proponer ideas o reportar cualquier fallo, y un botón discreto de «Apoyar el proyecto» vía Stripe. Puedes volver a abrir esta guía cuando quieras desde el icono «?» arriba.',
    highlights: ['Sugerencias contextuales', 'Apoyo voluntario Stripe', 'Guía siempre en «?»'],
    isFinal: true,
  },
]

function measureTarget(selector) {
  if (!selector || typeof document === 'undefined' || typeof window === 'undefined') return null
  // En pantallas estrechas el sidebar puede estar oculto: mejor tarjeta centrada limpia
  if (window.innerWidth < 768) return null
  const el = document.querySelector(selector)
  if (!el) return null
  const rect = el.getBoundingClientRect()
  if (rect.width < 8 || rect.height < 8) return null
  return {
    top: Math.max(6, rect.top - 6),
    left: Math.max(6, rect.left - 6),
    width: Math.min(window.innerWidth - 12, rect.width + 12),
    height: Math.min(window.innerHeight - 12, rect.height + 12),
  }
}

export default function ProjectOnboardingTour() {
  const navigate = useNavigate()
  const open = useUiModalsStore((s) => s.onboardingOpen)
  const closeOnboarding = useUiModalsStore((s) => s.closeOnboarding)
  const openSuggestions = useUiModalsStore((s) => s.openSuggestions)

  const [stepIdx, setStepIdx] = useState(0)
  const [spotRect, setSpotRect] = useState(null)

  useEffect(() => {
    if (open) setStepIdx(0)
  }, [open])

  const step = TOUR_STEPS[stepIdx] || TOUR_STEPS[0]
  const Icon = step.icon
  const isFirst = stepIdx === 0
  const isLast = stepIdx === TOUR_STEPS.length - 1

  useLayoutEffect(() => {
    if (!open) return
    const update = () => setSpotRect(measureTarget(step.target))
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, step.target])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeOnboarding()
      } else if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeOnboarding])

  const jumpTo = (path) => {
    closeOnboarding()
    if (path) navigate(path)
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
        >
          {/* Fondo atenuado + foco visual (spotlight) en escritorio cuando aplica */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeOnboarding}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          {spotRect && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                top: spotRect.top,
                left: spotRect.left,
                width: spotRect.width,
                height: spotRect.height,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="pointer-events-none fixed z-[61] rounded-xl border-2 border-accent bg-accent/10 shadow-[0_0_0_4px_rgba(37,99,235,0.22)]"
            />
          )}

          {/* Tarjeta principal del tutorial */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-[62] w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-pop"
          >
            {/* Barra superior de progreso */}
            <div className="h-1 w-full bg-sunk">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${((stepIdx + 1) / TOUR_STEPS.length) * 100}%` }}
              />
            </div>

            {/* Cabecera */}
            <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-5 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent text-white font-bold text-[11px] shrink-0">
                  42
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent-ink truncate">
                  {step.badge}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink-soft">
                  {stepIdx + 1} / {TOUR_STEPS.length}
                </span>
                <button
                  type="button"
                  onClick={closeOnboarding}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft hover:bg-sunk hover:text-ink transition-colors"
                  aria-label="Saltar tutorial inicial"
                >
                  <span>Saltar</span>
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Contenido del paso */}
            <div className="p-5 sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent-line bg-accent-soft text-accent">
                      <Icon size={22} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2
                        id="onboarding-title"
                        className="text-base sm:text-lg font-bold tracking-tight text-ink leading-snug"
                      >
                        {step.title}
                      </h2>
                      <p className="mt-1.5 text-xs sm:text-[13.5px] leading-relaxed text-ink-soft">
                        {step.body}
                      </p>
                    </div>
                  </div>

                  {/* Caja pedagógica: "Por qué está diseñado así" */}
                  <div className="rounded-xl border border-accent-line bg-accent-soft/60 px-4 py-3">
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-accent-ink">
                      {step.why}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink">
                      {step.whyText}
                    </p>
                  </div>

                  {/* Etiquetas clave */}
                  {step.highlights?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {step.highlights.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-lg border border-line bg-sunk px-2.5 py-1 font-mono text-[11px] font-semibold text-ink"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Accesos directos de cierre en el último paso */}
                  {step.isFinal && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => jumpTo('/fundamentos')}
                        className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:border-accent-line hover:bg-accent-soft"
                      >
                        <GraduationCap size={16} className="text-accent shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">Fundamentos</p>
                          <p className="text-[10.5px] text-ink-faint truncate">Empezar desde cero</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo('/palacio')}
                        className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:border-accent-line hover:bg-accent-soft"
                      >
                        <Map size={16} className="text-accent shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">Palacio 3D</p>
                          <p className="text-[10.5px] text-ink-faint truncate">56 escenas vivas</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo('/examen')}
                        className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:border-accent-line hover:bg-accent-soft"
                      >
                        <Clock size={16} className="text-accent shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">Simulador</p>
                          <p className="text-[10.5px] text-ink-faint truncate">Examen cronometrado</p>
                        </div>
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navegación inferior */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-1.5">
                  {TOUR_STEPS.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStepIdx(i)}
                      aria-label={`Ir al paso ${i + 1}`}
                      className={clsx(
                        'h-2 rounded-full transition-all',
                        i === stepIdx ? 'w-6 bg-accent' : 'w-2 bg-line-strong hover:bg-ink-faint'
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {!isFirst && (
                    <button
                      type="button"
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
                    >
                      <ArrowLeft size={13} />
                      <span>Anterior</span>
                    </button>
                  )}

                  {isLast ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          closeOnboarding()
                          openSuggestions()
                        }}
                        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
                      >
                        <MessageSquarePlus size={13} />
                        <span>Sugerir algo</span>
                      </button>
                      <button
                        type="button"
                        onClick={closeOnboarding}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-card hover:bg-accent-hover transition-colors"
                      >
                        <CheckCircle2 size={14} />
                        <span>¡Entendido, empezar!</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-card hover:bg-accent-hover transition-colors"
                    >
                      <span>Siguiente</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
