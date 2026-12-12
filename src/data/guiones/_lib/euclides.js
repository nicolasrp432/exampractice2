import { arc, badge } from '../../../components/iso/scenes.js'
import { numDe } from './paso.js'

/* ─────────────────────────────────────────────────────────────────────────────
   El algoritmo de Euclides, compartido por `pgcd` y por `lcm`.

   Los dos ejercicios tienen el MISMO bucle: tmp rescata b, b pasa a ser el
   resto, a recibe el b de antes. En `pgcd` es la función entera; en `lcm` es la
   auxiliar de la que sale el divisor de la identidad. El guion de `lcm` ya lo
   dice —«el mismo Euclides de pgcd»—, así que la escena también es la misma.

   Lo único que cambia son los números de línea, porque el cuerpo está a otra
   altura en cada fuente. De ahí los cuatro parámetros.

   Por qué hace falta la línea y no bastan los valores: el trazador guarda el
   estado DESPUÉS de ejecutar, así que en mitad de una vuelta el trío (a, b, tmp)
   es inconsistente a propósito —b ya es el resto y a todavía es la a vieja— y
   solo la línea dice en qué momento del baile está.
   ──────────────────────────────────────────────────────────────────────────── */


const celda = (key, x, label, sub, tone = 'base', h = 2) => ({
  key, x, y: 0, h, label: String(label), sub, tone, hatch: tone === 'accent',
})

/**
 * @param {object} lineas números de línea del cuerpo del while
 * @param {number} lineas.rescate  `tmp = b`
 * @param {number} lineas.resto    `b = a % b`
 * @param {number} lineas.giro     `a = tmp`
 * @param {number} lineas.retorno  `return (a)`
 */
export function escenaEuclides({ rescate, resto, giro, retorno }) {
  return (paso) => {
    const a = numDe(paso, 'a')
    const b = numDe(paso, 'b')
    const tmp = numDe(paso, 'tmp')
    if (a === null || b === null) return []
    const linea = paso?.line ?? 0
    const items = []

    if (linea === resto) {
      items.push(celda('a', 0, a, 'a (aún la de antes)', 'base'))
      items.push(celda('tmp', 2, tmp, 'tmp = b anterior', 'warn', 1))
      items.push(celda('b', 4, b, `b = ${a} % ${tmp}`, 'accent'))
      items.push(arc('e_rem', { x: 0, y: 0, z: 2.2 }, { x: 4, y: 0, z: 2.2 }, `${a} % ${tmp} = ${b}`, { tone: 'accent', lift: 56 }))
      if (b === 0) items.push(celda('fin', 6, tmp, 'resto 0 → mcd', 'ok'))
      else items.push(celda('sig', 6, `(${tmp}, ${b})`, 'próximo par', 'info', 1))
      items.push(badge('he', 0, 0, 'Euclides:', b === 0 ? `resto 0 → mcd = ${tmp} ✓` : `nuevo resto b = ${b}`, { tone: b === 0 ? 'ok' : 'accent' }))
      return items
    }

    if (linea === rescate) {
      items.push(celda('a', 0, a, 'a', 'base'))
      items.push(celda('b', 2, b, 'b', 'info'))
      items.push(celda('tmp', 4, tmp, 'tmp = b', 'warn'))
      items.push(arc('e_sav', { x: 2, y: 0, z: 2.2 }, { x: 4, y: 0, z: 2.2 }, 'rescata b', { tone: 'warn', lift: 54 }))
      items.push(badge('he', 0, 0, 'paso 1:', `tmp guarda ${b} antes de pisar b`, { tone: 'warn' }))
      return items
    }

    if (linea === retorno || b === 0) {
      items.push(celda('a', 0, a, 'a = mcd', 'ok'))
      items.push(celda('b', 2, b, 'b = 0 (fin)', 'ghost', 1))
      items.push(celda('fin', 4, a, 'return a', 'ok'))
      items.push(arc('e_ok', { x: 0, y: 0, z: 2.2 }, { x: 4, y: 0, z: 2.2 }, `mcd = ${a} ✓`, { tone: 'ok', lift: 54 }))
      items.push(badge('he', 0, 0, 'resultado:', `pgcd = ${a} ✓`, { tone: 'ok' }))
      return items
    }

    items.push(celda('a', 0, a, 'a', linea === giro ? 'ok' : 'base'))
    items.push(celda('b', 2, b, 'b', 'info'))
    if (tmp !== null && linea === giro) {
      items.push(celda('tmp', 4, tmp, 'tmp → a', 'ghost', 1))
      items.push(arc('e_rot', { x: 4, y: 0, z: 1.5 }, { x: 0, y: 0, z: 2.2 }, `a = ${tmp}`, { tone: 'ok', lift: 56 }))
    }
    items.push(celda('sig', 6, a % b, `${a} % ${b}`, 'accent', 1))
    items.push(badge('he', 0, 0, 'par activo:', `(a=${a}, b=${b}) → resto ${a % b}`, { tone: 'info' }))
    return items
  }
}
