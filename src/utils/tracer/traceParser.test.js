import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTraceStream } from './traceParser.js'

test('el resaltado de cambio compara cada función consigo misma', () => {
  // `main` tiene `n = 9`; llama a `ayuda(81)`, cuyo parámetro también se llama
  // `n`. Comparando contra el paso anterior a secas, esa `n` salía resaltada
  // como recién cambiada —y otra vez al volver a `main`—, señalando un cambio
  // que nunca ocurrió. Son dos variables distintas con el mismo nombre.
  const probe = (line, fn, vars) =>
    `__TR__${JSON.stringify({ line, fn, vars })}__/TR__`
  const stderr = [
    probe(10, 'main', { n: 9 }),
    probe(3, 'ayuda', { n: 81 }),
    probe(11, 'main', { n: 9 }),
  ].join('\n')

  const { steps } = parseTraceStream(stderr)
  const cambia = (i) => steps[i].variables.find((v) => v.name === 'n').changed

  assert.equal(cambia(0), true, 'la primera vez que se ve, sí cuenta como nueva')
  assert.equal(cambia(1), true, 'y la primera vez que se entra en `ayuda`, también')
  assert.equal(cambia(2), false, 'al volver a main, `n` sigue valiendo 9: no ha cambiado')
})
