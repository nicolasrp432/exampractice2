import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/* ─────────────────────────────────────────────────────────────────────────────
   Ninguna ruta sin puerta.

   `/leccion/:id` estuvo registrada en `App.jsx` con su página entera escrita
   y sin un solo enlace ni una sola llamada a `navigate` que llevara a ella:
   inalcanzable salvo escribiendo la dirección a mano. Nadie lo nota, porque
   una ruta huérfana no da error: simplemente no se visita nunca.

   Esta prueba lee las rutas de `App.jsx` y busca, en el resto de `src/`, las
   direcciones que de verdad aparecen en el código.

   Y busca en el CÓDIGO, no en el texto. La primera versión de esta prueba
   hacía `fuentes.includes(prefijo)` sobre el fichero entero y daba por buena
   la ruta huérfana porque un comentario mío la nombraba al explicar por qué
   se había quitado. Un comentario no es una puerta.
   ──────────────────────────────────────────────────────────────────────────── */

const RAIZ = import.meta.dirname

function* ficheros(dir) {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, d.name)
    if (d.isDirectory()) yield* ficheros(ruta)
    else if (/\.(jsx?|tsx?)$/.test(d.name) && !d.name.includes('.test.')) yield ruta
  }
}

/** Quita comentarios. El `(?<!:)` evita cortar por el `//` de una URL. */
const sinComentarios = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(?<!:)\/\/[^\n]*/g, '')

export function direccionesDe(src) {
  // Cualquier literal —comilla simple, doble o plantilla— que empiece por
  // una barra y siga con una letra. Cubre `to="/examen"`,
  // `` navigate(`/practicar/${id}`) `` y `to={cond ? `/x/${y}` : '#'}`.
  return [...sinComentarios(src).matchAll(/['"`](\/[a-z][^'"`\n]*)/gi)].map((m) => m[1])
}

test('toda ruta registrada tiene al menos un enlace que lleve a ella', () => {
  const app = readFileSync(join(RAIZ, 'App.jsx'), 'utf8')
  const rutas = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1])
  assert.ok(rutas.length >= 10, `solo se leyeron ${rutas.length} rutas de App.jsx`)

  const destinos = [...ficheros(RAIZ)]
    .filter((f) => !f.endsWith('App.jsx'))
    .flatMap((f) => direccionesDe(readFileSync(f, 'utf8')))

  const huerfanas = []
  for (const ruta of rutas) {
    if (ruta === '*' || ruta === '/') continue // el catch-all y la portada
    // El prefijo estático: `/ejercicio/:id` → `/ejercicio/`, que es con lo que
    // empiezan tanto `"/ejercicio/x"` como `` `/ejercicio/${id}` ``.
    const prefijo = ruta.split('/:')[0].replace(/\/\*$/, '')
    const buscado = ruta.includes('/:') ? prefijo + '/' : prefijo
    if (!destinos.some((d) => d === buscado || d.startsWith(buscado))) huerfanas.push(ruta)
  }

  assert.deepEqual(
    huerfanas,
    [],
    'rutas sin un solo enlace en toda la aplicación: o se enlazan, o se borran'
  )
})

test('la prueba de arriba no se deja engañar por un comentario', () => {
  // La trampa exacta en la que cayó: la dirección solo dentro de un comentario.
  assert.deepEqual(direccionesDe('// antes vivía en /leccion/:id\nconst x = 1'), [])
  assert.deepEqual(direccionesDe('/* ruta vieja: "/leccion/foo" */'), [])
  // Y lo que sí tiene que ver.
  assert.deepEqual(direccionesDe('<Link to="/examen" />'), ['/examen'])
  assert.deepEqual(direccionesDe('navigate(`/practicar/${id}`)'), ['/practicar/${id}'])
  assert.deepEqual(direccionesDe("to={p ? `/ejercicio/${p.id}` : '#'}"), ['/ejercicio/${p.id}'])
})
