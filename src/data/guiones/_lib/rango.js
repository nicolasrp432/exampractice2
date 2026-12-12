/* ─────────────────────────────────────────────────────────────────────────────
   Escena compartida por ft_range y ft_rrange.

   Las dos fuentes son idénticas salvo UNA línea: la fórmula que calcula el
   valor de cada posición (`min + i` contra `max - 1 - i`). El guion de
   ft_rrange lo dice con palabras; esto lo dice con código: la escena es la
   misma función, parametrizada por esa única fórmula. Si hubiera dos copias de
   veinte líneas, la lección y el código se contradirían.

   Vive en `_lib/` y no en `guiones/` porque `guiones/index.js` glob-ea
   `./*.js` y trataría cualquier archivo suelto de ahí como un ejercicio.
   ──────────────────────────────────────────────────────────────────────────── */

import { arc, badge, barRow, pointer } from '../../../components/iso/scenes.js'
import { numDe } from './paso.js'


/**
 * @param {(min:number, max:number, i:number) => number} formula
 *        La única línea que distingue los dos ejercicios.
 */
export function escenaRango(formula) {
  return (paso) => {
    const min = numDe(paso, 'min')
    const max = numDe(paso, 'max')
    if (min === null || max === null || max <= min) return []
    const n = max - min
    const i = numDe(paso, 'i')
    const linea = paso?.line ?? 0
    const enMain = (paso?.functionName || 'main') === 'main'

    /* Antes del malloc el array NO existe, y dibujar sus celdas sería inventar
       memoria que el programa todavía no tiene. Lo que hay en ese punto son dos
       números, así que se dibujan los dos números. En main `arr` no aparece en
       el volcado de variables, pero ahí ya está reservado con seguridad. */
    if (!enMain && numDe(paso, 'arr') === null) {
      return [
        { key: 'min', x: 0, y: 0, h: 1, label: String(min), sub: 'min', tone: 'info' },
        { key: 'max', x: 2, y: 0, h: 1, label: String(max), sub: 'max', tone: 'warn' },
        {
          key: 'cuantos', x: 2, y: 2, h: 1,
          label: `${n}`, sub: `max − min = ${n}`, tone: 'accent', hatch: true,
        },
        badge('hr', 0, 0, 'malloc:', `${n} × sizeof(int)`, { tone: 'accent' }),
      ]
    }

    const escritos = enMain ? n : linea >= 17 && i !== null ? i + 1 : 0

    const celdas = Array.from({ length: n }, (_, k) =>
      k < escritos ? formula(min, max, k) : null
    )
    const cursor = enMain ? i : linea >= 14 ? i : null

    const items = barRow(celdas, {
      peak: max - 1,
      toneOf: (_v, k) => (k === cursor ? 'accent' : k < escritos ? 'ok' : 'base'),
      subOf: (_v, k) => `arr[${k}]`,
    })
    if (cursor !== null && cursor >= 0 && cursor < n) {
      items.push(pointer('cur', cursor, 0, enMain ? 'printf' : `i = ${cursor}`, { dy: 92 }))
    }
    if (escritos > 0 && escritos < n && cursor !== null && cursor > 0 && cursor < n) {
      items.push(arc('r_step', { x: cursor - 1, y: 0, z: 5.2 }, { x: cursor, y: 0, z: 5.2 }, `arr[${cursor}]=${celdas[cursor]}`, { tone: 'accent', lift: 52 }))
    }
    items.push(badge('hr', 0, 0, enMain ? 'listo:' : 'relleno:', enMain ? `[${celdas.join(', ')}] ✓` : `${escritos} / ${n} celdas`, { tone: escritos === n ? 'ok' : 'info' }))
    return items
  }
}

/** El array que debe quedar, para `verificar`. */
export const esperado = (formula, min, max) =>
  Array.from({ length: max - min }, (_, k) => formula(min, max, k))
