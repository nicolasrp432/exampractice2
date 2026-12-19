import test from 'node:test'
import assert from 'node:assert/strict'
import ftStrlenExercise from '../data/exercises/level1/ft_strlen.js'
import ftStrlenGuion from '../data/guiones/ft_strlen.js'
import { buildStepDeepDive, extractActiveCodeLines } from './stepDeepDive.js'

const SAMPLE_CODE = `int\tft_strlen(char *str)
{
\tint\ti;

\ti = 0;
\twhile (str[i])
\t\ti++;
\treturn (i);
}`

test('extractActiveCodeLines extrae las líneas C exactas 1-indexed', () => {
  const lines = extractActiveCodeLines(SAMPLE_CODE, [6, 7])
  assert.deepEqual(lines, [
    { num: 6, text: 'while (str[i])' },
    { num: 7, text: 'i++;' },
  ])
})

test('buildStepDeepDive genera explicación contextual rica para cada paso de ft_strlen', () => {
  const lesson = { titulo: 'ft_strlen', idea: ftStrlenGuion.idea, code: SAMPLE_CODE }
  ftStrlenGuion.compases.forEach((c, idx) => {
    const step = {
      tag: c.tag,
      titulo: c.titulo,
      cuerpo: c.cuerpo,
      aviso: c.aviso,
      lines: c.lineas,
      caption: c.pie,
      datos: idx === 0
        ? [{ label: 'argc', valor: '2', activo: false }, { label: 'argv[1]', valor: '"hello world"', activo: true }]
        : [{ label: 'i', valor: String(idx), activo: true }],
    }
    const dive = buildStepDeepDive({
      step,
      stepIndex: idx,
      totalSteps: ftStrlenGuion.compases.length,
      lesson,
      exercise: ftStrlenExercise,
    })
    assert.ok(dive)
    assert.ok(dive.breakdown.length >= 1, `Paso ${c.tag} debe emparejar explicación del desglose`)
    assert.ok(dive.memory?.detail, `Paso ${c.tag} debe incluir resumen de memoria`)
  })
})
