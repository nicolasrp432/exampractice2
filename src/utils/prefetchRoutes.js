/**
 * Precarga silenciosa de chunks de rutas al hacer hover/focus en la barra lateral.
 * Cada ruta se precarga como máximo una vez por sesión, acelerando la navegación
 * percibida sin inflar la carga inicial de la portada.
 */
const prefetched = new Set()

const LOADERS = {
  '/fundamentos': () => import('@/pages/Fundamentos'),
  '/libft': () => import('@/pages/LibftHub'),
  '/palacio': () => import('@/pages/MemoryPalace'),
  '/examen': () => import('@/pages/ExamSimulator'),
  '/flashcards': () => import('@/pages/FlashcardsPage'),
  '/herramientas': () => import('@/pages/Tools'),
  '/progreso': () => import('@/pages/ProgressPage'),
  '/ejercicios/1': () => import('@/pages/ExerciseList'),
  '/ejercicios/2': () => import('@/pages/ExerciseList'),
  '/ejercicios/3': () => import('@/pages/ExerciseList'),
  '/ejercicios/4': () => import('@/pages/ExerciseList'),
}

export function prefetchRoute(to) {
  if (!to || prefetched.has(to)) return
  const loader = LOADERS[to]
  if (!loader) return
  prefetched.add(to)
  loader().catch(() => {
    prefetched.delete(to)
  })
}
