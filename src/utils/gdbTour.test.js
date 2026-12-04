import test from 'node:test'
import assert from 'node:assert/strict'
import { progresoTour, MISIONES } from './gdbTour.js'
import { createSession, runCommand } from './gdbEngine.js'

const steps = [
  { id: 1, lineNumber: 15, functionName: 'main', variables: [{ name: 'i', value: '0' }] },
  { id: 2, lineNumber: 18, functionName: 'main', variables: [{ name: 'i', value: '0' }, { name: 's', value: 'ab' }] },
  { id: 3, lineNumber: 19, functionName: 'main', variables: [{ name: 'i', value: '1' }] },
]

test('una sesión recién abierta no tiene ninguna misión hecha', () => {
  const p = progresoTour(createSession(steps))
  assert.equal(p.hechas, 0)
  assert.equal(p.total, MISIONES.length)
  assert.equal(p.actual.id, 'break')
})

test('las seis misiones se completan con el uso normal del depurador', () => {
  let s = createSession(steps)
  for (const c of ['break 18', 'run', 'info locals', 'print i', 'next', 'watch i']) s = runCommand(s, c)
  const p = progresoTour(s)
  assert.equal(p.hechas, 6, p.misiones.filter((m) => !m.hecha).map((m) => m.id).join(', '))
  assert.equal(p.actual, null)
})

test('los botones cuentan igual que escribir: el objetivo no es teclear', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'run')    // lo mismo que pulsar «Ejecutar»
  s = runCommand(s, 'next')   // lo mismo que pulsar «Siguiente»
  const ids = progresoTour(s).misiones.filter((m) => m.hecha).map((m) => m.id)
  assert.deepEqual(ids, ['break', 'run', 'next'])
})

test('los alias cortos valen igual que el comando entero', () => {
  let s = createSession(steps)
  for (const c of ['b 18', 'r', 'p i', 'n', 'wa i']) s = runCommand(s, c)
  const ids = progresoTour(s).misiones.filter((m) => m.hecha).map((m) => m.id)
  assert.deepEqual(ids, ['break', 'run', 'print', 'next', 'watch'])
})

test('un comando que falla no completa su misión', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break noexiste')   // no hay tal función
  assert.equal(progresoTour(s).hechas, 0)
  s = runCommand(s, 'break 18')
  assert.equal(progresoTour(s).hechas, 1)
})

test('`print` sin argumento no pregunta por nada y no cuenta', () => {
  let s = createSession(steps)
  s = runCommand(s, 'break 18'); s = runCommand(s, 'run')
  s = runCommand(s, 'print')
  assert.ok(!progresoTour(s).misiones.find((m) => m.id === 'print').hecha)
  s = runCommand(s, 'print i')
  assert.ok(progresoTour(s).misiones.find((m) => m.id === 'print').hecha)
})

test('lo hecho queda hecho aunque `delete` borre los breakpoints', () => {
  // Se mira el log, que solo crece, y no el estado, que va y viene: si no,
  // el alumno perdería la misión por limpiar la sesión.
  let s = createSession(steps)
  s = runCommand(s, 'break 18')
  s = runCommand(s, 'delete')
  assert.equal(s.breakpoints.length, 0)
  assert.ok(progresoTour(s).misiones.find((m) => m.id === 'break').hecha)
})

test('cada misión enseña un comando distinto y dice para qué sirve', () => {
  const cmds = new Set()
  for (const m of MISIONES) {
    assert.ok(m.titulo && m.porque && m.comando, `${m.id} incompleta`)
    assert.ok(!cmds.has(m.comando), `${m.comando} repetido`)
    cmds.add(m.comando)
  }
})
