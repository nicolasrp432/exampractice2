import test from 'node:test'
import assert from 'node:assert/strict'
import { buildProgressModel } from './progress.js'

test('buildProgressModel computes global summary, weak spots, and history', () => {
  const model = buildProgressModel({
    exercises: [
      { id: 'a', nombre: 'A', nivel: 1, palacio: { emoji: '🟣' } },
      { id: 'b', nombre: 'B', nivel: 1, palacio: { emoji: '🟢' } },
      { id: 'c', nombre: 'C', nivel: 2, palacio: { emoji: '🟠' } },
    ],
    progressById: {
      a: { estado: 'dominado', intentos: 3, fallos: 0, notas: 'ok' },
      b: { estado: 'practicando', intentos: 5, fallos: 4, notas: '' },
      c: { estado: 'no_iniciado', intentos: 0, fallos: 0, notas: '' },
    },
    exams: [
      { timestamp: '2024-05-01T10:00:00.000Z', levels: [1], scorePct: 75, totalSeconds: 400, testsPassed: 6, failedExercises: ['b'] },
      { timestamp: '2024-05-03T10:00:00.000Z', levels: [1, 2], scorePct: 50, totalSeconds: 1200, testsPassed: 4, failedExercises: ['c'] },
    ],
    streak: 4,
    totalSessions: 2,
    lastSession: '2024-05-03T10:00:00.000Z',
  })

  assert.equal(model.masteredCount, 1)
  assert.equal(model.totalExercises, 3)
  assert.equal(model.masteredPct, 33)
  assert.deepEqual(model.levelStats.map((level) => level.pct), [50, 0, 0, 0])
  assert.deepEqual(model.weakSpots.map((spot) => spot.id), ['b'])
  assert.equal(model.totalPracticeSeconds, 1600)
  assert.deepEqual(model.examHistory.map((row) => row.timestamp), [
    '2024-05-03T10:00:00.000Z',
    '2024-05-01T10:00:00.000Z',
  ])
  assert.equal(model.miniCalendar.length, 7)
  assert.equal(model.miniCalendar.filter((day) => day.active).length, 4)
})

test('buildProgressModel builds miniCalendar in chronological order with dates and active tail', () => {
  const anchor = '2024-05-10T12:00:00.000Z'
  const model = buildProgressModel({
    exercises: [],
    streak: 3,
    lastSession: anchor,
    now: new Date(anchor),
  })

  assert.equal(model.miniCalendar.length, 7)

  // Strictly ascending chronological order (oldest left -> anchor right)
  for (let i = 1; i < model.miniCalendar.length; i += 1) {
    const prev = new Date(model.miniCalendar[i - 1].date).getTime()
    const curr = new Date(model.miniCalendar[i].date).getTime()
    assert.ok(prev < curr, `Expected day ${i - 1} to be before day ${i}`)
  }

  // Last 3 days active (indices 4, 5, 6), first 4 inactive
  assert.deepEqual(
    model.miniCalendar.map((d) => d.active),
    [false, false, false, false, true, true, true]
  )

  // Real day numbers and formatted fullDate
  assert.equal(model.miniCalendar[0].dayNumber, 4)
  assert.equal(model.miniCalendar[6].dayNumber, 10)
  assert.equal(model.miniCalendar[6].isToday, true)
  assert.equal(model.miniCalendar[0].isToday, false)
  assert.equal(typeof model.miniCalendar[6].fullDate, 'string')
  assert.ok(model.miniCalendar[6].fullDate.length > 0)
})

test('buildProgressModel computes statusCounts, dueReviews, examStats, notesCount, and stacked levelStats', () => {
  const now = new Date('2024-05-10T12:00:00.000Z')
  const model = buildProgressModel({
    exercises: [
      { id: 'ex1', nombre: 'ex1', nivel: 1 },
      { id: 'ex2', nombre: 'ex2', nivel: 1 },
      { id: 'ex3', nombre: 'ex3', nivel: 1 },
      { id: 'ex4', nombre: 'ex4', nivel: 2 },
      { id: 'ex5', nombre: 'ex5', nivel: 4 },
    ],
    progressById: {
      ex1: { estado: 'dominado', notas: 'Recordar null terminator', proximaRepasion: '2024-05-08T10:00:00.000Z' },
      ex2: { estado: 'practicando', notas: '   ', proximaRepasion: '2024-05-10T09:00:00.000Z' },
      ex3: { estado: 'estudiando', notas: 'Revisar caso borde', proximaRepasion: '2024-05-15T10:00:00.000Z' },
      ex4: { estado: 'no_iniciado', notas: '' },
      // ex5 intentionally missing to verify fallback to no_iniciado
    },
    exams: [
      { timestamp: '2024-05-01T10:00:00.000Z', levels: [1], scorePct: 60, testsPassed: 6, totalSeconds: 300, failedExercises: [] },
      { timestamp: '2024-05-05T10:00:00.000Z', levels: [1, 2], scorePct: 90, testsPassed: 9, totalSeconds: 500, failedExercises: [] },
    ],
    now,
  })

  assert.deepEqual(model.statusCounts, {
    dominado: 1,
    practicando: 1,
    estudiando: 1,
    no_iniciado: 2,
  })

  assert.equal(model.notesCount, 2)

  // Only ex1 (2 days overdue) and ex2 (due today) are due; ex3 is in the future
  assert.deepEqual(model.dueReviews.map((r) => r.id), ['ex1', 'ex2'])
  assert.equal(model.dueReviews[0].overdueDays, 2)
  assert.equal(model.dueReviews[1].overdueDays, 0)

  assert.deepEqual(model.examStats, {
    totalExams: 2,
    avgScore: 75,
    bestScore: 90,
    totalPassedTests: 15,
  })

  // Level 1 stacked counts
  assert.deepEqual(model.levelStats[0], {
    level: 1,
    total: 3,
    mastered: 1,
    practicing: 1,
    studying: 1,
    notStarted: 0,
    pct: 33,
  })
})
