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

import { barRow, pointer } from '../../../components/iso/scenes.js'

const dato = (paso, nombre) => {
  const v = (paso?.variables || []).find((x) => x.name === nombre)
  return v === undefined ? null : Number(v.value)
}

/**
 * @param {(min:number, max:number, i:number) => number} formula
 *        La única línea que distingue los dos ejercicios.
 */
export function escenaRango(formula) {
  return (paso) => {
    const min = dato(paso, 'min')
    const max = dato(paso, 'max')
    if (min === null || max === null || max <= min) return []
    const n = max - min
    const i = dato(paso, 'i')
    const linea = paso?.line ?? 0
    const enMain = (paso?.functionName || 'main') === 'main'

    /* Antes del malloc el array NO existe, y dibujar sus celdas sería inventar
       memoria que el programa todavía no tiene. Lo que hay en ese punto son dos
       números, así que se dibujan los dos números. En main `arr` no aparece en
       el volcado de variables, pero ahí ya está reservado con seguridad. */
    if (!enMain && dato(paso, 'arr') === null) {
      return [
        { key: 'min', x: 0, y: 0, h: 1, label: String(min), sub: 'min', tone: 'base' },
        { key: 'max', x: 2, y: 0, h: 1, label: String(max), sub: 'max', tone: 'base' },
        {
          key: 'cuantos', x: 1, y: 2, h: 1,
          label: `${n}`, sub: `max − min = ${n} celdas`, tone: 'accent', hatch: true,
        },
      ]
    }

    /* Cuántas celdas tienen ya un valor. El trazador guarda el estado DESPUÉS
       de ejecutar la línea, así que en la línea de la asignación (17) la celda
       `i` ya está escrita aunque `i` todavía no haya subido. */
    const escritos = enMain ? n : linea >= 17 && i !== null ? i + 1 : 0

    const celdas = Array.from({ length: n }, (_, k) =>
      k < escritos ? formula(min, max, k) : null
    )
    const cursor = enMain ? i : linea >= 14 ? i : null

    const items = barRow(celdas, {
      peak: max - 1,
      toneOf: (_v, k) => (k === cursor ? 'accent' : 'base'),
      subOf: (_v, k) => `arr[${k}]`,
    })
    if (cursor !== null && cursor >= 0 && cursor < n) {
      items.push(pointer('cur', cursor, 0, enMain ? 'printf' : 'i', { dy: 70 }))
    }
    return items
  }
}

/** El array que debe quedar, para `verificar`. */
export const esperado = (formula, min, max) =>
  Array.from({ length: max - min }, (_, k) => formula(min, max, k))
