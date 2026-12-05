/**
 * Cuántos argumentos espera un ejercicio de tipo `programa`.
 *
 * La ficha «Las 5 preguntas clave» respondía `argc = 2 (programa + 1 arg)`
 * para TODOS los programas, escrito a mano. Es falso en 11 de los 28:
 * `do_op` y `search_and_replace` reciben tres, `inter`, `union`, `wdmatch` y
 * `hidenp` reciben dos, `fizzbuzz` ninguno y `paramsum` los que le eches.
 *
 * No es un detalle cosmético: es exactamente el fallo de «compilo el
 * ejercicio, está bien hecho y no funciona». Si la ficha dice un argumento y
 * el programa espera tres, el alumno escribe la guarda `if (argc != 2)` y
 * falla sin entender por qué.
 *
 * Se deduce de los casos de prueba, que son los que de verdad se ejecutan:
 * los de cero argumentos son la prueba de la guarda, no el uso normal.
 */
export function argumentosDe(exercise) {
  const largos = (exercise?.tests || [])
    .map((t) => (t.entrada || []).length)
    .filter((n) => n > 0)
  if (!largos.length) return { min: 0, max: 0, texto: 'argc = 1 (sin argumentos)' }

  const min = Math.min(...largos)
  const max = Math.max(...largos)
  if (min === max) {
    return { min, max, texto: `argc = ${max + 1} (programa + ${max} ${max === 1 ? 'arg' : 'args'})` }
  }
  // `paramsum` suma los que reciba: decir un número fijo sería inventarlo.
  return { min, max, texto: `argc variable (de ${min} a ${max} args)` }
}
