/**
 * Leer una variable del paso de la traza.
 *
 * POR QUÉ ESTÁ AQUÍ
 * -----------------
 * Había seis copias de estas cuatro líneas repartidas entre los guiones y la
 * propia `_lib`, y no todas iguales: unas devolvían el texto y otras el número,
 * con el mismo nombre `dato`. Dos funciones con el mismo nombre y distinto tipo
 * de retorno en ficheros vecinos es una trampa para quien lea el siguiente.
 *
 * Aquí van las dos, con nombres que dicen cuál es cuál.
 */

/**
 * El valor tal cual lo grabó la traza, o null si esa variable no está.
 *
 * Admite varios nombres y devuelve el primero que exista: en `fizzbuzz` el
 * número en curso se llama `i` en `main` y `n` dentro de `ft_putnbr`, y es el
 * mismo número.
 */
export const varDe = (paso, ...nombres) => {
  const vs = paso?.variables || []
  for (const nombre of nombres) {
    const v = vs.find((x) => x.name === nombre)
    if (v !== undefined) return v.value
  }
  return null
}

/**
 * El valor como número, o null si la variable no está.
 *
 * Ojo: `null` significa «no está», no «vale cero». La diferencia importa
 * —antes de un malloc el array NO existe, y dibujar ceros ahí enseña una
 * memoria que no es la que hay—, así que nunca se usa `|| 0`.
 */
export const numDe = (paso, ...nombres) => {
  const v = varDe(paso, ...nombres)
  return v === null ? null : Number(v)
}

/**
 * El índice del elemento cuya suerte ACABA de decidirse.
 *
 * El trazador graba el estado DESPUÉS de ejecutar la línea, así que en un `i++`
 * la `i` ya apunta al siguiente, que el programa todavía no ha mirado. Poner el
 * foco ahí es señalar con el dedo algo que aún no ha pasado. La regla es del
 * trazador, no de un ejercicio concreto: aparecía copiada en `inter` y en
 * `union`, y volvería a aparecer en el siguiente que recorra una cadena.
 *
 * `lineasQueIncrementan` son los números de línea donde está el `i++`.
 */
export const cursorTras = (paso, lineasQueIncrementan, nombre = 'i') => {
  const i = numDe(paso, nombre)
  if (i === null) return -1
  return i - (lineasQueIncrementan.includes(paso?.line) ? 1 : 0)
}
