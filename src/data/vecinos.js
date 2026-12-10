/* ─────────────────────────────────────────────────────────────────────────────
   Vecinos: el anterior y el siguiente del recorrido.

   Salen del CATÁLOGO, no de los ejercicios: para pintar dos flechas con un
   `id` dentro no hace falta bajarse las soluciones alternativas de los 56.
   El orden es el mismo que el de `allExercises` —nivel 1, 2, 3, 4— porque
   `scripts/gen-catalogo.mjs` lo genera de ahí y `catalogo.test.js` lo compara.

   Viven aparte de `cargarEjercicio.js` porque ese módulo usa
   `import.meta.glob`, que solo existe dentro de Vite: importarlo desde
   `node:test` revienta. Esto es aritmética sobre un array y se prueba.
   ──────────────────────────────────────────────────────────────────────────── */
import { catalogo } from './catalogo.js'

const indiceDe = (id) => catalogo.findIndex((ex) => ex.id === String(id))

export function anteriorDe(id) {
  const i = indiceDe(id)
  return i <= 0 ? null : catalogo[i - 1]
}

export function siguienteDe(id) {
  const i = indiceDe(id)
  return i === -1 || i === catalogo.length - 1 ? null : catalogo[i + 1]
}
