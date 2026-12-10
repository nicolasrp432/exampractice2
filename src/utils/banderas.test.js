import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { recorrer, REGLAS } from './banderas.js'

const de = (id) => REGLAS.find((r) => r.id === id)
const leccion = (id) =>
  JSON.parse(readFileSync(new URL(`../data/lecciones/${id}.json`, import.meta.url), 'utf8'))

/* La prueba que de verdad importa: la simulación del pilar 8 tiene que dar lo
   MISMO que el programa compilado. Las salidas no las escribo yo, salen de
   ejecutar las soluciones oficiales y están guardadas en src/data/lecciones. */

test('capitalizar reproduce la salida real de str_capitalizer', () => {
  const { args, stdout } = leccion('str_capitalizer')
  assert.equal(recorrer(args[0], de('capitalizar')).salida, stdout.replace(/\n$/, ''))
})

test('epur reproduce la salida real de epur_str', () => {
  const { args, stdout } = leccion('epur_str')
  assert.equal(recorrer(args[0], de('epur')).salida, stdout.replace(/\n$/, ''))
})

test('seen reproduce la salida real de union', () => {
  // `union` recorre sus dos argumentos seguidos con las mismas 256 banderas.
  const { args, stdout } = leccion('union')
  assert.equal(recorrer(args.join(''), de('seen')).salida, stdout.replace(/\n$/, ''))
})

test('epur_str no deja espacios al principio ni al final', () => {
  for (const entrada of ['   hola', 'hola   ', '   hola   mundo   ', '   ', '']) {
    const { salida } = recorrer(entrada, de('epur'))
    assert.equal(salida, salida.trim(), JSON.stringify(entrada))
    assert.ok(!/ {2}/.test(salida), JSON.stringify(entrada))
  }
})

test('capitalizar: la bandera arranca encendida, así que la primera letra sube', () => {
  assert.equal(recorrer('abc def', de('capitalizar')).salida, 'Abc Def')
  assert.equal(recorrer('ABC', de('capitalizar')).salida, 'Abc')
  // El tabulador también es separador en 42.
  assert.equal(recorrer('a\tb', de('capitalizar')).salida, 'A\tB')
})

test('la altura de la losa es el valor de la bandera ANTES de decidir', () => {
  // Es lo que dibuja la escena; si `antes` fuera el valor posterior, el perfil
  // enseñaría la decisión ya tomada y no la que la causa.
  const { pasos } = recorrer('ab c', de('capitalizar'))
  assert.deepEqual(pasos.map((p) => p.antes), [1, 0, 0, 1])
})
