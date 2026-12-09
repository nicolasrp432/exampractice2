import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { catalogo } from './catalogo.js'
import { anteriorDe, siguienteDe } from './vecinos.js'

/* Los vecinos salen del catálogo y no del barril: el detalle de un ejercicio
   solo necesita el `id` del anterior y del siguiente para pintar dos flechas. */

test('los vecinos encadenan el catálogo entero', () => {
  assert.equal(anteriorDe(catalogo[0].id), null, 'el primero no tiene anterior')
  assert.equal(siguienteDe(catalogo.at(-1).id), null, 'el último no tiene siguiente')
  for (let i = 1; i < catalogo.length; i++) {
    assert.equal(anteriorDe(catalogo[i].id).id, catalogo[i - 1].id)
    assert.equal(siguienteDe(catalogo[i - 1].id).id, catalogo[i].id)
  }
})

test('un id que no existe no revienta ni inventa vecinos', () => {
  assert.equal(anteriorDe('no_existe'), null)
  assert.equal(siguienteDe('no_existe'), null)
  assert.equal(anteriorDe(undefined), null)
})

test('el catálogo tiene un id por ejercicio y ninguno repetido', () => {
  const carpetas = readdirSync(join(import.meta.dirname, 'exercises'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
  const ficheros = carpetas.flatMap((d) =>
    readdirSync(join(import.meta.dirname, 'exercises', d.name))
      .filter((f) => f.endsWith('.js'))
      .map((f) => f.slice(0, -3)))
  assert.equal(new Set(catalogo.map((e) => e.id)).size, catalogo.length, 'ids repetidos')
  assert.deepEqual(
    [...catalogo.map((e) => e.id)].sort(),
    [...ficheros].sort(),
    'el catálogo y los ficheros de ejercicio no coinciden: regenera con scripts/gen-catalogo.mjs')
})

/* ── El barril fuera del navegador ──────────────────────────────────────────
   `src/data/index.js` importa los 56 ejercicios de forma estática: 504 KB.
   Mientras una vista lo importe, Rollup no puede partir ese peso por
   ejercicio y se descarga entero en la primera página que lo toque. Vale
   para scripts y para `validateData`, que corre en Node. No para una vista. */

test('ninguna vista del navegador importa el barril de datos', () => {
  const raiz = join(import.meta.dirname, '..')
  const pendientes = ['pages', 'components', 'hooks', 'store']
  const culpables = []
  while (pendientes.length) {
    const rel = pendientes.pop()
    for (const d of readdirSync(join(raiz, rel), { withFileTypes: true })) {
      const hijo = `${rel}/${d.name}`
      if (d.isDirectory()) { pendientes.push(hijo); continue }
      if (!/\.(jsx?|tsx?)$/.test(d.name) || d.name.includes('.test.')) continue
      const src = readFileSync(join(raiz, hijo), 'utf8')
      if (/^\s*import[^\n]*from\s+['"](@\/data\/index|.*\.\.\/data\/index)/m.test(src)) culpables.push(hijo)
    }
  }
  assert.deepEqual(culpables, [], 'usa @/data/catalogo y @/hooks/useEjercicio')
})
