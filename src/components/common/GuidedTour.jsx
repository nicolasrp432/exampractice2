import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Compass,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  X,
  Sparkles,
  Brain,
  Keyboard,
  SlidersHorizontal,
  Box,
  MousePointerClick,
  Layers,
} from 'lucide-react'
import clsx from 'clsx'

const STORAGE_PREFIX = '42prep-tour-done-'

function isTourDone(tourId) {
  if (typeof localStorage === 'undefined' || !tourId) return false
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${tourId}`) === '1'
  } catch {
    return false
  }
}

function markTourDone(tourId) {
  if (typeof localStorage === 'undefined' || !tourId) return
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${tourId}`, '1')
  } catch {
    /* ignore */
  }
}

export const FLASHCARDS_TOUR_STEPS = [
  {
    icon: Brain,
    tag: 'PASO 1 · MÉTODO ANKI',
    title: 'Repetición espaciada para fijar código sin memorizar a lo bruto',
    body: 'Cada tarjeta recuerda tu historial y vuelve a aparecer justo antes de que estés a punto de olvidarla. Cinco minutos al día bastan para retener los 56 ejercicios.',
    shortcuts: ['SM-2 inteligente', 'Repaso diario'],
  },
  {
    icon: Keyboard,
    tag: 'PASO 2 · RECUERDO ACTIVO',
    title: 'Intenta responder antes de girar la tarjeta',
    body: 'Mira el enunciado o la trampa de examen, piensa mentalmente la fórmula o condición de parada durante 3 segundos y luego gira la tarjeta para comprobarlo.',
    shortcuts: ['Espacio · Voltear', 'Clic en tarjeta'],
  },
  {
    icon: Sparkles,
    tag: 'PASO 3 · AUTOEVALUACIÓN',
    title: 'Califica qué tan fácil fue recordarlo (teclas 1 a 4)',
    body: 'Si fallaste pulsa «Otra vez» (1) y volverá pronto; si salió fluido pulsa «Bien» (3) o «Fácil» (4) para espaciarla varios días automáticamente.',
    shortcuts: ['1 Otra vez', '2 Difícil', '3 Bien', '4 Fácil'],
  },
  {
    icon: SlidersHorizontal,
    tag: 'PASO 4 · MAZOS Y ENFOQUE',
    title: 'Filtra por nivel, habitación o ejercicio concreto',
    body: 'Usa los filtros superiores para repasar solo un nivel (Cocina, Salón, Dormitorio o Garaje), enfocarte en las pendientes de hoy o añadir tus propias tarjetas.',
    shortcuts: ['Filtros por nivel', 'Tarjetas propias'],
  },
]

export const PALACE_TOUR_STEPS = [
  {
    icon: Layers,
    tag: 'PASO 1 · MAPA MENTAL',
    title: '4 habitaciones = los 4 niveles del Exam Rank 02',
    body: 'Cocina (Nivel 1), Salón (Nivel 2), Dormitorio (Nivel 3) y Garaje (Nivel 4) agrupan los 56 ejercicios para que tu cerebro recuerde en qué zona vive cada algoritmo.',
    shortcuts: ['Cocina · 12', 'Salón · 19', 'Dormitorio · 15', 'Garaje · 10'],
  },
  {
    icon: Sparkles,
    tag: 'PASO 2 · IMÁGENES LOCAS',
    title: 'Personajes absurdos en 3D (Método Ramón Campayo)',
    body: 'El cerebro olvida código abstracto rápido, pero recuerda escenas surrealistas. Cada tótem 3D muestra su imagen loca asociada a una regla de 3 segundos.',
    shortcuts: ['56 tótems 3D', 'Regla de 3 segundos'],
  },
  {
    icon: Box,
    tag: 'PASO 3 · EXPLORA EN 3D',
    title: 'Orbita la casa completa o vuela dentro de una sala',
    body: 'Arrastra sobre el escenario 3D para girar la cámara, usa la rueda para hacer zoom y pulsa Cocina, Salón, Dormitorio o Garaje para entrar directamente en esa habitación.',
    shortcuts: ['Arrastrar · Orbitar', 'Rueda · Zoom', 'Auto-órbita'],
  },
  {
    icon: MousePointerClick,
    tag: 'PASO 4 · CANVAS INTEGRADO',
    title: 'Haz clic en cualquier imagen loca para abrir su animación',
    body: 'Al tocar un tótem 3D, el panel lateral integrado carga al instante el canvas paso a paso de ese ejercicio y te permite saltar directo a practicar o repasar en Flashcards Anki.',
    shortcuts: ['Clic en tótem', 'Canvas 2D/3D integrado'],
  },
]

export const LIBFT_TOUR_STEPS = [
  {
    icon: Layers,
    tag: 'PASO 1 · TU PRIMERA LIBRERÍA EN C',
    title: 'Parte 1, Parte 2 y Bonus (t_list) organizados por complejidad',
    body: 'Empieza por las funciones de caracteres y memoria (Parte 1), sigue con utilidades de strings y memoria dinámica (Parte 2) y culmina con las listas enlazadas del Bonus.',
    shortcuts: ['Parte 1 · Libc', 'Parte 2 · Adicionales', 'Bonus · t_list'],
  },
  {
    icon: Box,
    tag: 'PASO 2 · VISUALIZACIÓN DE MEMORIA',
    title: 'Entiende solapamientos, bytes y punteros paso a paso',
    body: 'Cada función incluye un diagrama interactivo que muestra por qué memmove copia hacia atrás si hay solapamiento o cómo ft_split reserva y libera memoria sin leaks.',
    shortcuts: ['Diagrama paso a paso', 'Análisis Big-O'],
  },
  {
    icon: CheckCircle2,
    tag: 'PASO 3 · TESTS REALES DE MOULINETTE',
    title: 'Comprueba casos límite antes de entregar',
    body: 'Ejecuta tus soluciones contra harnesses reales con -Wall -Wextra -Werror, comprobando punteros NULL, cadenas vacías y desbordamientos.',
    shortcuts: ['-Wall -Wextra -Werror', 'Casos borde reales'],
  },
]

export const EXAM_TOUR_STEPS = [
  {
    icon: Compass,
    tag: 'PASO 1 · SIMULACRO REAL 42',
    title: '4 niveles secuenciales igual que en el Exam Rank 02',
    body: 'Al iniciar se sortea un ejercicio aleatorio de cada nivel. Tienes que superar el nivel actual para desbloquear el siguiente, exactamente como en la consola de examen.',
    shortcuts: ['4 niveles reales', 'Cronómetro configurable'],
  },
  {
    icon: Keyboard,
    tag: 'PASO 2 · COMPILACIÓN ESTRICTA',
    title: 'Sin ayudas automáticas y con banderas de Moulinette',
    body: 'Tu código se compila con -Wall -Wextra -Werror y se evalúa contra los casos públicos y ocultos. Si fallas un intento, el simulador registra tu error para que aprendas antes del examen real.',
    shortcuts: ['Norma 42', 'Historial de intentos'],
  },
]

/**
 * Tour guiado interactivo no intrusivo para Flashcards y Palacio de Memoria.
 * Se muestra abierto en la primera visita y queda disponible como píldora
 * compacta para volver a abrirlo en cualquier momento.
 */
export default function GuidedTour({
  tourId,
  title = 'Tour guiado',
  steps = [],
  className = '',
  defaultCollapsed = false,
}) {
  const [open, setOpen] = useState(() => !defaultCollapsed && !isTourDone(tourId))
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
    setOpen(!defaultCollapsed && !isTourDone(tourId))
  }, [tourId, defaultCollapsed])

  if (!steps.length) return null
  const step = steps[index] || steps[0]
  const Icon = step.icon || Compass
  const isLast = index === steps.length - 1

  const closeAndRemember = () => {
    markTourDone(tourId)
    setOpen(false)
  }

  const reopen = () => {
    setIndex(0)
    setOpen(true)
  }

  if (!open) {
    return (
      <div className={clsx('flex justify-end', className)}>
        <button
          type="button"
          onClick={reopen}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft shadow-2xs hover:border-accent-line hover:bg-accent-soft hover:text-accent-ink transition-colors"
        >
          <Compass size={14} className="text-accent" />
          <span>¿Cómo funciona? · {title}</span>
        </button>
      </div>
    )
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label={title}
      className={clsx(
        'rounded-2xl border border-accent-line bg-surface shadow-soft overflow-hidden',
        className
      )}
    >
      {/* Cabecera del tour */}
      <div className="flex items-center justify-between gap-3 border-b border-line bg-accent-soft px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Compass size={15} className="text-accent-ink shrink-0" />
          <span className="text-xs font-extrabold text-accent-ink truncate">{title}</span>
          <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10.5px] font-bold text-ink-soft border border-line">
            {index + 1} / {steps.length}
          </span>
        </div>

        <button
          type="button"
          onClick={closeAndRemember}
          aria-label="Cerrar tour guiado"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-soft hover:bg-surface hover:text-ink transition-colors"
        >
          <span>Saltar</span>
          <X size={13} />
        </button>
      </div>

      {/* Cuerpo animado del paso actual */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col sm:flex-row items-start gap-3.5"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent-line bg-accent-soft text-accent-ink">
              <Icon size={20} />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-accent-ink">
                {step.tag}
              </p>
              <h3 className="text-sm sm:text-base font-extrabold text-ink leading-snug">
                {step.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-ink-soft leading-relaxed">
                {step.body}
              </p>

              {step.shortcuts?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {step.shortcuts.map((sc) => (
                    <span
                      key={sc}
                      className="rounded-lg border border-line bg-sunk px-2 py-0.5 font-mono text-[11px] font-semibold text-ink"
                    >
                      {sc}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controles y barra de progreso del tour */}
        <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ir al paso ${i + 1}`}
                className={clsx(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-6 bg-accent' : 'w-2 bg-line-strong hover:bg-ink-faint'
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Anterior</span>
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={closeAndRemember}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity"
              >
                <CheckCircle2 size={14} />
                <span>¡Listo, empezar!</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity"
              >
                <span>Siguiente</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  )
}
