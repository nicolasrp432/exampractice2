import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { catalogo, catalogoPorNivel, fichaDe } from './catalogo.js'
import { allExercises } from './index.js'

test('el catálogo está al día con los 56 ejercicios', () => {
  // Es un archivo generado: si alguien toca un ejercicio y no lo regenera,
  // la portada enseñaría un nombre o un nivel que ya no es el de verdad.
  execFileSync('node', ['scripts/gen-catalogo.mjs', '--check'], { stdio: 'pipe' })
})

test('tiene exactamente los mismos ejercicios, en el mismo orden', () => {
  assert.deepEqual(
    catalogo.map((e) => e.id),
    allExercises.map((e) => e.id)
  )
})

test('cada ficha dice lo que dice su ejercicio', () => {
  for (const ex of allExercises) {
    const f = fichaDe(ex.id)
    assert.ok(f, `falta la ficha de ${ex.id}`)
    assert.equal(f.nombre, ex.nombre)
    assert.equal(f.nivel, ex.nivel)
    assert.equal(f.emoji, ex.palacio?.emoji ?? null)
    assert.equal(f.tieneSubject, Boolean(ex.subject?.length))
  }
})

test('no arrastra los campos pesados: por eso existe', () => {
  const pesados = ['campayoMetodo', 'trampas', 'gdbSteps', 'desglose', 'versiones', 'tests', 'subject']
  for (const f of catalogo) {
    for (const campo of pesados) {
      assert.ok(!(campo in f), `la ficha de ${f.id} arrastra ${campo}`)
    }
  }
})

test('agrupa por nivel igual que el índice completo', () => {
  for (const nivel of [1, 2, 3, 4]) {
    assert.equal(
      catalogoPorNivel[nivel].length,
      allExercises.filter((e) => e.nivel === nivel).length
    )
  }
})
