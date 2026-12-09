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

const dato = (paso, nombre) => {
  const v = (paso?.variables || []).find((x) => x.name === nombre)
  return v === undefined ? null : Number(v.value)
}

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
    const a = dato(paso, 'a')
    const b = dato(paso, 'b')
    const tmp = dato(paso, 'tmp')
    if (a === null || b === null) return []
    const linea = paso?.line ?? 0
    const items = []

    if (linea === resto) {
      /* `b` ya es el resto y `a` sigue siendo la vieja: el par todavía no ha
         girado. Decir aquí «la próxima b es a % b» sería usar una b que ya no
         es la que se dividió. */
      items.push(celda('a', 0, a, 'a (aún la de antes)'))
      items.push(celda('tmp', 2, tmp, 'tmp = la b que se dividió', 'ghost', 1))
      items.push(celda('b', 4, b, `b = ${a} % ${tmp} = ${b}`, 'accent'))
      if (b === 0) items.push(celda('fin', 6, tmp, 'resto 0: el mcd es tmp', 'accent'))
      else items.push(celda('sig', 6, `(${tmp}, ${b})`, 'el par de la próxima vuelta', 'base', 1))
      return items
    }

    if (linea === rescate) {
      items.push(celda('a', 0, a, 'a'))
      items.push(celda('b', 2, b, 'b'))
      items.push(celda('tmp', 4, tmp, 'tmp = b: ya se puede pisar b', 'accent'))
      items.push(celda('sig', 6, a % b, `${a} % ${b}: el resto que viene`, 'base', 1))
      return items
    }

    if (linea === retorno || b === 0) {
      items.push(celda('a', 0, a, 'a', 'accent'))
      items.push(celda('b', 2, b, 'b = 0: el while se corta', 'ghost', 1))
      items.push(celda('fin', 4, a, 'return (a): el mcd', 'accent'))
      return items
    }

    // `a = tmp` hecho (giro), o la condición del while: el par está listo.
    items.push(celda('a', 0, a, 'a'))
    items.push(celda('b', 2, b, 'b'))
    if (tmp !== null && linea === giro) items.push(celda('tmp', 4, tmp, 'tmp (ya copiado en a)', 'ghost', 1))
    items.push(celda('sig', 6, a % b, `${a} % ${b}: el resto que viene`, 'accent', 1))
    return items
  }
}
