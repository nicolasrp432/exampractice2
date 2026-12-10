import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

/* `repartir` vive en un .jsx y aquí no hay nada que compile JSX, así que se
   lee la función del fichero y se evalúa sola. Es fea, pero prueba la de
   verdad: si alguien cambia el TOPE o el criterio de la ventana, falla. */
const fuente = readFileSync(new URL('./ParsonsBlock.jsx', import.meta.url), 'utf8')
const trozo = fuente.slice(fuente.indexOf('const TOPE'), fuente.indexOf('function Contexto'))
const repartir = new Function(`${trozo}; return repartir`.replace('export function', 'function'))()

const lineasDe = (codigo) =>
  codigo.split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim())

const sinLlaves = (l) => l.filter((x) => !/^[{}]$/.test(x.trim()))

test('con pocas líneas se baraja todo, menos las llaves sueltas', () => {
  const l = lineasDe('int main(void)\n{\n\treturn (0);\n}')
  const r = repartir(l)
  assert.equal(r.ventana.length, sinLlaves(l).length)
  assert.equal(r.total, sinLlaves(l).length)
  assert.deepEqual(r.antes, [])
  assert.deepEqual(r.despues, [])
})

test('ninguna ficha es una llave suelta', () => {
  const l = lineasDe('int main(void)\n{\n\tint a;\n\tif (a)\n\t{\n\t\ta = 1;\n\t}\n\treturn (0);\n}')
  const r = repartir(l)
  assert.ok(r.ventana.every((x) => !/^[{}]$/.test(x.trim())), 'ninguna ficha es solo una llave')
  // int main, int a, if (a), a = 1, return (0) — las tres llaves se van.
  assert.equal(r.ventana.length, 5)
})

test('con muchas líneas la ventana empieza dentro de la función y no pasa de 12', () => {
  const l = lineasDe(
    '#include <unistd.h>\nint main(void)\n{\n' +
    Array.from({ length: 30 }, (_, i) => `\tint x${i};`).join('\n') +
    '\n}'
  )
  const r = repartir(l)
  assert.equal(r.ventana.length, 12)
  assert.ok(r.ventana.every((x) => /^\s/.test(x)), 'la ventana entra en el cuerpo')
  assert.equal(r.antes.length + r.ventana.length + r.despues.length, sinLlaves(l).length)
  assert.equal(r.total, sinLlaves(l).length)
})

test('ningún ejercicio se queda con menos de dos fichas que mover', async () => {
  const flojos = []
  for (const nivel of readdirSync('src/data/exercises')) {
    for (const f of readdirSync(`src/data/exercises/${nivel}`)) {
      if (!f.endsWith('.js') || f.includes('index')) continue
      const m = await import(`../../data/exercises/${nivel}/${f}`)
      const e = m.default ?? Object.values(m)[0]
      const codigo = (e.versiones?.find((v) => v.recomendada) ?? e.versiones?.[0])?.codigo ?? ''
      const { ventana } = repartir(lineasDe(codigo))
      if (ventana.length < 2) flojos.push(e.id)
    }
  }
  assert.deepEqual(flojos, [])
})
