export const EXAM_DURATIONS = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 h' },
  { value: 180, label: '3 h' },
]

export const EXAM_PRESETS = [
  {
    id: 'oficial',
    label: 'Simulacro Oficial 42',
    subtitle: '3h · Niveles 1–4 · Sin pistas',
    badge: 'Oficial',
    levels: [1, 2, 3, 4],
    durationMinutes: 180,
    showHints: false,
    strictMoulinette: true,
  },
  {
    id: 'sprint',
    label: 'Sprint Rápido',
    subtitle: '30 min · Niveles 1–2 · Sin pistas',
    badge: 'Rápido',
    levels: [1, 2],
    durationMinutes: 30,
    showHints: false,
    strictMoulinette: true,
  },
  {
    id: 'guiado',
    label: 'Entrenamiento Guiado',
    subtitle: '1h · Niveles 1–4 · Con pistas',
    badge: 'Estudio',
    levels: [1, 2, 3, 4],
    durationMinutes: 60,
    showHints: true,
    strictMoulinette: true,
  },
  {
    id: 'alto',
    label: 'Repaso Nivel Alto',
    subtitle: '1h · Niveles 3–4 · Sin pistas',
    badge: 'Avanzado',
    levels: [3, 4],
    durationMinutes: 60,
    showHints: false,
    strictMoulinette: true,
  },
]

export function buildExamPlan(exercises, selectedLevels, rng = Math.random, durationMinutes = 30) {
  const byLevel = new Map()

  for (const exercise of exercises) {
    if (!byLevel.has(exercise.nivel)) byLevel.set(exercise.nivel, [])
    byLevel.get(exercise.nivel).push(exercise)
  }

  const levels = [...selectedLevels]
  const pickedExercises = levels
    .map((level) => {
      const pool = byLevel.get(level) ?? []
      if (pool.length === 0) return null
      const index = Math.floor(rng() * pool.length)
      return pool[index]
    })
    .filter(Boolean)

  return {
    levels,
    exercises: pickedExercises,
    totalExercises: pickedExercises.length,
    durationMinutes,
  }
}

export function getExamNavigationItems() {
  return [
    { to: '/', label: 'Inicio' },
    { to: '/palacio', label: 'Palacio' },
    { to: '/herramientas', label: 'Herramientas' },
    { to: '/progreso', label: 'Progreso' },
  ]
}

export function calculateExamGrade(results = [], totalExercises = null) {
  const totalCount =
    typeof totalExercises === 'number' && totalExercises > 0
      ? totalExercises
      : results.length
  const passedCount = results.filter((result) => Boolean(result?.passed)).length

  if (totalCount === 0) {
    return {
      score: 0,
      maxScore: 100,
      passedCount: 0,
      totalCount: 0,
      pointsPerExercise: 0,
    }
  }

  const pointsPerExercise = Math.round(100 / totalCount)
  const score = Math.min(100, Math.round((passedCount / totalCount) * 100))

  return {
    score,
    maxScore: 100,
    passedCount,
    totalCount,
    pointsPerExercise,
  }
}

export function summarizeExamResults(results = []) {
  const totalExercises = results.length
  const completedExercises = results.filter((result) => result.status !== 'skipped').length
  const passedExercises = results.filter((result) => Boolean(result.passed)).length
  const testsPassed = results.reduce((sum, result) => sum + (result.passedTests ?? 0), 0)
  const testsTotal = results.reduce((sum, result) => sum + (result.totalTests ?? 0), 0)
  const grade = calculateExamGrade(results, totalExercises)

  return {
    totalExercises,
    completedExercises,
    passedExercises,
    grade42: grade.score,
    testsPassed,
    testsTotal,
    scorePct: testsTotal === 0 ? 0 : Math.round((testsPassed / testsTotal) * 100),
    failedExercises: results.filter((result) => !result.passed).map((result) => result.id),
    timeByExercise: Object.fromEntries(results.map((result) => [result.id, result.elapsedSeconds ?? 0])),
  }
}

function normalizeCodeForDiff(source) {
  return String(source || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Comprueba si el usuario ha escrito código real distinto de la plantilla inicial.
 * Se usa como salvaguarda en modo offline (sin compilador real) para impedir
 * que una plantilla vacía o sin cambios cuente como aprobada.
 */
export function isCodeModifiedFromPlaceholder(code = '', placeholder = '') {
  const normalizedCode = normalizeCodeForDiff(code)
  if (!normalizedCode) return false
  const normalizedPlaceholder = normalizeCodeForDiff(placeholder)
  return normalizedCode !== normalizedPlaceholder
}

export function formatExamTime(seconds = 0) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0))
  const hours = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Completa los resultados faltantes como saltados cuando el usuario termina
 * el examen antes de completar todos los ejercicios del plan.
 */
export function buildRemainingResults(exercises = [], recordedResults = []) {
  const recordedIds = new Set(recordedResults.map((r) => r.id))
  const pending = exercises
    .filter((ex) => ex && !recordedIds.has(ex.id))
    .map((ex) => ({
      id: ex.id,
      nombre: ex.nombre,
      nivel: ex.nivel,
      emoji: ex.emoji || ex.palacio?.emoji || '✨',
      passedTests: 0,
      totalTests: ex.tests?.length ?? 0,
      elapsedSeconds: 0,
      attempts: 0,
      passed: false,
      status: 'skipped',
      code: '',
    }))

  return [...recordedResults, ...pending]
}
