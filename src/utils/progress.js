const LEVELS = [1, 2, 3, 4]
const VALID_STATUSES = ['dominado', 'practicando', 'estudiando', 'no_iniciado']

function toDate(value) {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}

function roundPct(value, total) {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

function normalizeStatus(estado) {
  return VALID_STATUSES.includes(estado) ? estado : 'no_iniciado'
}

function buildMiniCalendar(streak, lastSession, now = new Date()) {
  const anchor = toDate(lastSession) ?? toDate(now) ?? new Date()
  const activeCount = Math.min(Math.max(streak, 0), 7)
  const days = []

  // Cronológico: del día más antiguo (hace 6 días) al ancla/hoy (derecha)
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(anchor)
    day.setDate(anchor.getDate() - offset)
    const dayIndex = 6 - offset
    days.push({
      date: day.toISOString(),
      fullDate: day.toLocaleDateString('es-ES', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      }),
      dayNumber: day.getDate(),
      label: day.toLocaleDateString('es-ES', { weekday: 'narrow' }),
      active: dayIndex >= 7 - activeCount,
      isToday: offset === 0,
    })
  }

  return days
}

function countFailures(progress = {}, examFailureTally = {}) {
  if (typeof progress.fallos === 'number') return progress.fallos

  const fromExams = examFailureTally[progress.id]
  if (typeof fromExams === 'number') return fromExams

  const passed = typeof progress.testsPasados === 'number' ? progress.testsPasados : 0
  const total = typeof progress.testsTotal === 'number' ? progress.testsTotal : 0
  return Math.max(total - passed, 0)
}

export function buildProgressModel({
  exercises = [],
  progressById = {},
  exams = [],
  streak = 0,
  totalSessions = 0,
  lastSession = null,
  now = new Date(),
} = {}) {
  const nowDate = toDate(now) ?? new Date()
  const totalExercises = exercises.length

  const statusCounts = {
    dominado: 0,
    practicando: 0,
    estudiando: 0,
    no_iniciado: 0,
  }

  let notesCount = 0

  for (const exercise of exercises) {
    const entry = progressById[exercise.id]
    const status = normalizeStatus(entry?.estado)
    statusCounts[status] += 1
    if (typeof entry?.notas === 'string' && entry.notas.trim().length > 0) {
      notesCount += 1
    }
  }

  const masteredCount = statusCounts.dominado
  const masteredPct = roundPct(masteredCount, totalExercises)

  const examFailureTally = exams.reduce((acc, exam) => {
    for (const id of exam.failedExercises ?? []) {
      acc[id] = (acc[id] ?? 0) + 1
    }
    return acc
  }, {})

  const levelStats = LEVELS.map((level) => {
    const levelExercises = exercises.filter((exercise) => exercise.nivel === level)
    let mastered = 0
    let practicing = 0
    let studying = 0
    let notStarted = 0

    for (const exercise of levelExercises) {
      const status = normalizeStatus(progressById[exercise.id]?.estado)
      if (status === 'dominado') mastered += 1
      else if (status === 'practicando') practicing += 1
      else if (status === 'estudiando') studying += 1
      else notStarted += 1
    }

    return {
      level,
      total: levelExercises.length,
      mastered,
      practicing,
      studying,
      notStarted,
      pct: roundPct(mastered, levelExercises.length),
    }
  })

  const weakSpots = exercises
    .map((exercise) => {
      const progress = { id: exercise.id, ...(progressById[exercise.id] ?? {}) }
      const failedCount = countFailures(progress, examFailureTally)
      const attempts = progress.intentos ?? 0

      return {
        ...exercise,
        progress,
        failedCount,
        attempts,
      }
    })
    .filter((exercise) => exercise.failedCount > 0)
    .sort((a, b) => b.failedCount - a.failedCount || b.attempts - a.attempts || a.nombre.localeCompare(b.nombre))
    .slice(0, 5)

  const dueReviews = exercises
    .map((exercise) => {
      const progress = { id: exercise.id, ...(progressById[exercise.id] ?? {}) }
      const dueDate = toDate(progress.proximaRepasion)
      if (!dueDate || dueDate.getTime() > nowDate.getTime()) return null

      const overdueDays = Math.max(
        0,
        Math.floor((nowDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      )

      return {
        ...exercise,
        progress,
        proximaRepasion: progress.proximaRepasion,
        overdueDays,
      }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a.proximaRepasion) - new Date(b.proximaRepasion))

  const examHistory = [...exams]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10)

  const totalPracticeSeconds = exams.reduce((sum, exam) => sum + (exam.totalSeconds ?? 0), 0)

  const totalExams = exams.length
  const examStats = {
    totalExams,
    avgScore: totalExams
      ? Math.round(exams.reduce((sum, exam) => sum + (exam.scorePct ?? 0), 0) / totalExams)
      : 0,
    bestScore: totalExams
      ? Math.max(...exams.map((exam) => exam.scorePct ?? 0))
      : 0,
    totalPassedTests: exams.reduce((sum, exam) => sum + (exam.testsPassed ?? 0), 0),
  }

  return {
    totalExercises,
    masteredCount,
    masteredPct,
    statusCounts,
    levelStats,
    weakSpots,
    dueReviews,
    examHistory,
    examStats,
    notesCount,
    totalPracticeSeconds,
    totalSessions,
    streak,
    lastSession,
    miniCalendar: buildMiniCalendar(streak, lastSession, nowDate),
  }
}
