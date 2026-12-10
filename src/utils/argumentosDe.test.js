import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { argumentosDe } from './argumentosDe.js'

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

const de = (id) => argumentosDe(ejercicios.find((e) => e.id === id))

test('el número de argumentos sale de los casos de prueba', () => {
  // Los que la ficha daba por buenos con «programa + 1 arg».
  assert.equal(de('do_op').max, 3, 'do_op recibe tres: 3 + 5')
  assert.equal(de('inter').max, 2, 'inter recibe dos cadenas')
  assert.equal(de('wdmatch').max, 2)
  assert.equal(de('search_and_replace').max, 3)
  assert.equal(de('ft_strlen').max, 1, 'una función de un parámetro')
})

test('cero argumentos no es lo mismo que uno', () => {
  // `fizzbuzz` no recibe nada. Decir `argc = 2` le hacía escribir una guarda
  // que rechaza la única forma correcta de llamarlo.
  assert.deepEqual(de('fizzbuzz'), { min: 0, max: 0, texto: 'argc = 1 (sin argumentos)' })
})

test('lo variable se dice variable, no se inventa un número', () => {
  // `paramsum` suma los argumentos que le eches: no hay un número correcto.
  const p = de('paramsum')
  assert.ok(p.min < p.max, 'paramsum acepta un número variable')
  assert.match(p.texto, /variable/)
})

test('los casos de cero argumentos son la guarda, no el uso', () => {
  // Casi todos los programas traen un test sin argumentos para comprobar que
  // la guarda imprime solo el salto de línea. Contarlo como uso normal daría
  // «de 0 a 1» en catorce ejercicios que reciben exactamente uno.
  const conGuarda = ejercicios.filter(
    (e) => e.tipoEntrega === 'programa' && (e.tests || []).some((t) => !(t.entrada || []).length)
  )
  assert.ok(conGuarda.length > 10, 'hay muchos con test de guarda')
  const mal = conGuarda.filter((e) => argumentosDe(e).min === 0 && argumentosDe(e).max > 0)
  assert.deepEqual(mal, [], 'ninguno debería salir con mínimo cero')
})
