import test from 'node:test'
import assert from 'node:assert/strict'
import { assembleUnit, buildFullCode, testHarnesses } from './testHarnesses.js'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

/**
 * El valor de los tramos está en los números de línea: si no coinciden con los
 * que dice gcc, enseñan mal. Esto lo comprueba contra el texto real.
 */
test('los tramos reconstruyen la unidad y sus líneas cuadran', () => {
  for (const ej of ejercicios) {
    const codigo = ej.versiones?.[0]?.codigo
    if (!codigo) continue
    const { code, tramos } = assembleUnit(ej.id, ej.tipoEntrega, codigo)

    assert.equal(code, buildFullCode(ej.id, ej.tipoEntrega, codigo), `${ej.id}: buildFullCode debe reusar assembleUnit`)
    assert.equal(tramos.map((t) => t.texto).join(''), code, `${ej.id}: los tramos deben reconstruir el archivo`)

    const lineas = code.split('\n')
    for (const t of tramos) {
      assert.ok(t.desde >= 1 && t.hasta >= t.desde, `${ej.id}/${t.kind}: rango inválido`)
      // La primera línea del tramo debe ser, de verdad, esa línea del archivo.
      assert.equal(lineas[t.desde - 1], t.texto.split('\n')[0], `${ej.id}/${t.kind}: desde=${t.desde} no cuadra`)
    }
    // Sin huecos ni solapes.
    for (let i = 1; i < tramos.length; i++) {
      assert.equal(tramos[i].desde, tramos[i - 1].hasta + 1, `${ej.id}: hueco entre ${tramos[i - 1].kind} y ${tramos[i].kind}`)
    }
    assert.ok(tramos.some((t) => t.kind === 'user'), `${ej.id}: falta el tramo del alumno`)
  }
})

test('un ejercicio de funcion mete cabecera y main alrededor del alumno', () => {
  const id = Object.keys(testHarnesses)[0]
  const { tramos } = assembleUnit(id, 'funcion', 'int f(void)\n{\n\treturn (0);\n}\n')
  const kinds = tramos.map((t) => t.kind)
  assert.ok(kinds.includes('main'), 'debe pegar el main de pruebas')
  assert.ok(kinds.indexOf('user') < kinds.indexOf('main'), 'el main va detrás')
})

test('un programa no lleva nada pegado: el archivo es el del alumno', () => {
  const src = 'int main(void)\n{\n\treturn (0);\n}\n'
  const { tramos, code } = assembleUnit('repeat_alpha', 'programa', src)
  assert.equal(code, src)
  assert.deepEqual(tramos.map((t) => t.kind), ['user'])
  assert.equal(tramos[0].desde, 1)
})
