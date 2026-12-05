import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = join(dirname(fileURLToPath(import.meta.url)), 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

// Lo que GDB imprime a la izquierda del tabulador es el número de línea, y es
// la parte que el alumno usa para seguir la sesión en su propio fichero. Los
// comentarios y las flechas que la sesión añade a la derecha no son código.
const normal = (t) =>
  String(t).replace(/\/\/.*$/, '').replace(/[→←].*$/, '').replace(/\s+/g, '').replace(/;$/, '')

test('la sesión de GDB cita la línea que la solución tiene de verdad', () => {
  // 22 de 35 citas apuntaban a otra línea: estaban escritas contra una versión
  // anterior del fichero. Un número equivocado es peor que ninguno, porque el
  // alumno abre GDB, ve otra cosa en la línea 6 y no sabe cuál de los dos
  // miente. Las citas no se inventaron: el texto ya estaba en la solución, con
  // el número de otro sitio, así que se recalcularon.
  const malas = []
  for (const ex of ejercicios) {
    const sol = (ex.versiones || []).find((v) => v.codigo)?.codigo
    if (!sol) continue
    const lineas = sol.split('\n')
    for (const paso of ex.gdbSteps || []) {
      for (const m of String(paso.codigo || '').matchAll(/^(\d+)\t+(.+)$/gm)) {
        const citado = normal(m[2])
        if (!citado) continue
        if (normal(lineas[Number(m[1]) - 1] || '') !== citado)
          malas.push(`${ex.id}:${m[1]} cita "${m[2].trim()}" · la solución tiene "${(lineas[Number(m[1]) - 1] || '(no existe)').trim()}"`)
      }
    }
  }
  assert.deepEqual(malas, [], 'estas citas apuntan a otra línea')
})

test('el breakpoint se para donde empieza la sesión', () => {
  // `Breakpoint 1, f (…) at f.c:3` y la primera línea citada tienen que decir
  // lo mismo: si no, la sesión se contradice en su primera pantalla.
  const malas = []
  for (const ex of ejercicios) {
    for (const paso of ex.gdbSteps || []) {
      const brk = /\.c:(\d+)/.exec(paso.codigo || '')
      const primera = /^(\d+)\t/m.exec(paso.codigo || '')
      if (brk && primera && brk[1] !== primera[1])
        malas.push(`${ex.id}: para en la ${brk[1]} y enseña la ${primera[1]}`)
    }
  }
  assert.deepEqual(malas, [], 'el breakpoint y la primera línea no concuerdan')
})
