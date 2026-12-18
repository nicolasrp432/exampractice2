import test from 'node:test'
import assert from 'node:assert/strict'
import { allExercises } from '../data/index.js'
import {
  EXAM_DURATIONS,
  EXAM_PRESETS,
  buildExamPlan,
  buildRemainingResults,
  calculateExamGrade,
  formatExamTime,
  getExamNavigationItems,
  isCodeModifiedFromPlaceholder,
  summarizeExamResults,
} from './exam.js'

test('buildExamPlan picks one exercise per selected level in level order', () => {
  const plan = buildExamPlan(allExercises, [2, 1], () => 0)

  assert.deepEqual(plan.exercises.map((exercise) => exercise.nivel), [2, 1])
  assert.equal(plan.totalExercises, 2)
  assert.equal(plan.durationMinutes, 30)
})

test('summarizeExamResults aggregates score and failed exercises', () => {
  const summary = summarizeExamResults([
    {
      id: 'ft_strlen',
      nombre: 'ft_strlen',
      nivel: 1,
      passedTests: 3,
      totalTests: 3,
      elapsedSeconds: 12,
      passed: true,
    },
    {
      id: 'ft_swap',
      nombre: 'ft_swap',
      nivel: 1,
      passedTests: 1,
      totalTests: 3,
      elapsedSeconds: 18,
      passed: false,
    },
  ])

  assert.equal(summary.totalExercises, 2)
  assert.equal(summary.completedExercises, 2)
  assert.equal(summary.passedExercises, 1)
  assert.equal(summary.grade42, 50)
  assert.equal(summary.testsPassed, 4)
  assert.equal(summary.testsTotal, 6)
  assert.equal(summary.scorePct, 67)
  assert.deepEqual(summary.failedExercises, ['ft_swap'])
  assert.deepEqual(summary.timeByExercise.ft_swap, 18)
})

test('getExamNavigationItems exposes the exam navbar targets', () => {
  const items = getExamNavigationItems()

  assert.deepEqual(items.map((item) => item.to), ['/', '/palacio', '/herramientas', '/progreso'])
  assert.deepEqual(items.map((item) => item.label), ['Inicio', 'Palacio', 'Herramientas', 'Progreso'])
})

test('EXAM_PRESETS and EXAM_DURATIONS define valid 42 exam configurations', () => {
  assert.equal(EXAM_PRESETS.length, 4)
  assert.deepEqual(EXAM_DURATIONS.map((d) => d.value), [15, 30, 60, 180])

  const oficial = EXAM_PRESETS.find((p) => p.id === 'oficial')
  assert.ok(oficial)
  assert.deepEqual(oficial.levels, [1, 2, 3, 4])
  assert.equal(oficial.durationMinutes, 180)
  assert.equal(oficial.showHints, false)

  const guiado = EXAM_PRESETS.find((p) => p.id === 'guiado')
  assert.ok(guiado)
  assert.equal(guiado.showHints, true)
})

test('calculateExamGrade computes 42-style 0-100 exam score', () => {
  assert.deepEqual(calculateExamGrade([], 4), {
    score: 0,
    maxScore: 100,
    passedCount: 0,
    totalCount: 4,
    pointsPerExercise: 25,
  })

  assert.equal(calculateExamGrade([{ passed: true }], 4).score, 25)
  assert.equal(calculateExamGrade([{ passed: true }, { passed: false }, { passed: true }], 4).score, 50)
  assert.equal(
    calculateExamGrade([{ passed: true }, { passed: true }, { passed: true }, { passed: true }], 4).score,
    100
  )
  assert.equal(calculateExamGrade([], 0).score, 0)
})

test('isCodeModifiedFromPlaceholder rejects empty or comment-only placeholder edits', () => {
  const placeholder = `/* Permitido: write */\n\nint main(int ac, char **av)\n{\n\t// Tu código aquí\n\t(void)ac;\n\t(void)av;\n\treturn (0);\n}\n`

  assert.equal(isCodeModifiedFromPlaceholder('', placeholder), false)
  assert.equal(isCodeModifiedFromPlaceholder('   // solo comentario\n', placeholder), false)
  assert.equal(isCodeModifiedFromPlaceholder(placeholder, placeholder), false)
  assert.equal(isCodeModifiedFromPlaceholder(`${placeholder}\n// otro comentario`, placeholder), false)

  const solved = `/* Permitido: write */\n#include <unistd.h>\nint main(void) { write(1, "a\\n", 2); return (0); }\n`
  assert.equal(isCodeModifiedFromPlaceholder(solved, placeholder), true)
})

test('formatExamTime formats mm:ss and hh:mm:ss cleanly', () => {
  assert.equal(formatExamTime(0), '00:00')
  assert.equal(formatExamTime(-10), '00:00')
  assert.equal(formatExamTime(65), '01:05')
  assert.equal(formatExamTime(1800), '30:00')
  assert.equal(formatExamTime(3600), '01:00:00')
  assert.equal(formatExamTime(10800), '03:00:00')
})

test('buildRemainingResults appends unattempted exercises as skipped', () => {
  const planExercises = [
    { id: 'ft_strlen', nombre: 'ft_strlen', nivel: 1, tests: [{ id: 't1' }, { id: 't2' }] },
    { id: 'ft_atoi', nombre: 'ft_atoi', nivel: 2, tests: [{ id: 't1' }] },
    { id: 'pgcd', nombre: 'pgcd', nivel: 3, tests: [{ id: 't1' }, { id: 't2' }, { id: 't3' }] },
  ]
  const recorded = [
    {
      id: 'ft_strlen',
      nombre: 'ft_strlen',
      nivel: 1,
      passedTests: 2,
      totalTests: 2,
      elapsedSeconds: 45,
      attempts: 1,
      passed: true,
      status: 'completed',
      code: 'int ft_strlen(char *s) { ... }',
    },
  ]

  const merged = buildRemainingResults(planExercises, recorded)
  assert.equal(merged.length, 3)
  assert.equal(merged[0].passed, true)
  assert.equal(merged[1].id, 'ft_atoi')
  assert.equal(merged[1].status, 'skipped')
  assert.equal(merged[1].totalTests, 1)
  assert.equal(merged[2].id, 'pgcd')
  assert.equal(merged[2].totalTests, 3)
})
