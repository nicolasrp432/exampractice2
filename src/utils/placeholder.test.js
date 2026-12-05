import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, statSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getPlaceholder, includesPara } from './placeholder.js'

test('sin funciones autorizadas no se inventa write ni se cuela unistd.h', () => {
  // Regresión: `[].join(', ') || 'write'` anunciaba write a 19 de 56
  // ejercicios y arrancaba con una cabecera que sobra.
  const c = getPlaceholder({ tipoEntrega: 'funcion', funcionesPermitidas: [] })
  assert.doesNotMatch(c, /write/)
  assert.doesNotMatch(c, /#include/)
  assert.match(c, /solo C puro/)
})

test('las funciones autorizadas traen su cabecera y solo la suya', () => {
  const c = getPlaceholder({ tipoEntrega: 'programa', funcionesPermitidas: ['write'] })
  assert.match(c, /#include <unistd\.h>/)
  assert.doesNotMatch(c, /stdlib\.h/)
  assert.match(c, /Permitido: write/)
  assert.match(c, /int main\(int ac, char \*\*av\)/)
})

test('malloc y free comparten stdlib.h sin repetirla', () => {
  assert.deepEqual(includesPara(['malloc', 'free']), ['stdlib.h'])
  assert.deepEqual(includesPara(['write', 'malloc']), ['unistd.h', 'stdlib.h'])
  assert.deepEqual(includesPara(['no_existe']), [])
})

test('el esqueleto no repite el nombre del ejercicio', () => {
  // Ya está en la cabecera de la página y en la pestaña del editor.
  const c = getPlaceholder({ nombre: 'ft_strlen', tipoEntrega: 'funcion', funcionesPermitidas: [] })
  assert.doesNotMatch(c, /ft_strlen/)
})

test('ningún ejercicio real anuncia una función que no tiene autorizada', () => {
  const base = 'src/data/exercises'
  let revisados = 0
  for (const d of readdirSync(base)) {
    const dir = join(base, d)
    if (!statSync(dir).isDirectory()) continue
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.js') || f === 'index.js') continue
      const txt = readFileSync(join(dir, f), 'utf8')
      const m = txt.match(/funcionesPermitidas:\s*\[([^\]]*)\]/)
      if (!m) continue
      const fns = m[1].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
      const c = getPlaceholder({ tipoEntrega: 'funcion', funcionesPermitidas: fns })
      for (const prohibida of ['write', 'malloc', 'printf']) {
        if (!fns.includes(prohibida)) {
          assert.doesNotMatch(c, new RegExp(`Permitido:.*\\b${prohibida}\\b`), `${f} no autoriza ${prohibida}`)
        }
      }
      revisados++
    }
  }
  assert.ok(revisados >= 50, `solo se revisaron ${revisados} ejercicios`)
})

test('un ejercicio de tipo función NUNCA arranca con un main', () => {
  // Regresión: el simulador de examen tenía su propia copia de esta función
  // que ignoraba el ejercicio y siempre plantaba un `int main(...)`. Como la
  // plataforma añade su main de pruebas al compilar, los 28 ejercicios de tipo
  // `funcion` fallaban con `redefinition of 'main'` aunque estuvieran bien.
  for (const ex of [
    { tipoEntrega: 'funcion', funcionesPermitidas: [] },
    { tipoEntrega: 'funcion', funcionesPermitidas: ['write'] },
    { tipoEntrega: undefined, funcionesPermitidas: ['malloc'] },
  ]) {
    assert.doesNotMatch(getPlaceholder(ex), /\bint\s+main\b/)
  }
  assert.match(getPlaceholder({ tipoEntrega: 'programa' }), /\bint\s+main\b/)
})
