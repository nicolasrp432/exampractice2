import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalogo, catalogoPorNivel } from './catalogo.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

test('el catálogo cuenta los ejercicios que hay en disco', () => {
  const enDisco = readdirSync(join(ROOT, 'src/data/exercises'))
    .flatMap((lvl) => readdirSync(join(ROOT, 'src/data/exercises', lvl)))
  assert.equal(catalogo.length, enDisco.length)
})

test('nadie vuelve a escribir los totales por nivel a mano', () => {
  // Estaban a dedo en Sidebar.jsx y Home.jsx: 12/17/15/3 cuando había
  // 12/19/15/10. El Garaje prometía 3 de 10, así que nueve ejercicios no se
  // veían navegando por niveles y la barra de progreso mentía. Una constante
  // duplicada no se actualiza en los dos sitios; por eso aquí se prohíbe.
  const culpables = []
  const sitios = [
    'src/components/layout/Sidebar.jsx',
    'src/components/layout/Header.jsx',
    'src/pages/Home.jsx',
    'src/pages/ExerciseList.jsx',
  ]
  for (const f of sitios) {
    const txt = readFileSync(join(ROOT, f), 'utf8')
    if (/\btotal:\s*\d+/.test(txt)) culpables.push(`${f}: total: <número>`)
    // La cabecera lo tenía como constante: `const TOTAL_EXERCISES = 30`,
    // con 56 en disco. El contador marcaba 187 % y la barra se llenaba en
    // el ejercicio 30.
    const constante = [...txt.matchAll(/\bconst\s+TOTAL\w*\s*=\s*\d+/g)].map((m) => m[0])
    if (constante.length) culpables.push(`${f}: ${constante.join(' ')}`)
    // Un "0/47 ejercicios" escrito en el texto de la interfaz envejece igual.
    // Ojo con `bg-black/50`: en Tailwind esa barra es opacidad, no un conteo,
    // así que solo cuenta la que sale de una expresión JSX o lleva la palabra
    // detrás.
    const suelto = [...txt.matchAll(/\}\s*\/\s*(\d+)|\/(\d+)\s+ejercicio/g)].map((m) => m[0])
    if (suelto.length) culpables.push(`${f}: ${suelto.join(' ')}`)
  }
  assert.deepEqual(culpables, [], 'deriva los totales de catalogoPorNivel')
})

test('cada nivel declarado tiene ejercicios de verdad', () => {
  for (const nivel of [1, 2, 3, 4]) {
    assert.ok((catalogoPorNivel[nivel] || []).length > 0, `el nivel ${nivel} está vacío`)
  }
  const suma = [1, 2, 3, 4].reduce((a, n) => a + (catalogoPorNivel[n] || []).length, 0)
  assert.equal(suma, catalogo.length, 'hay ejercicios en un nivel que no se muestra')
})
