/**
 * Las opciones del compilador que el alumno escribe, filtradas.
 *
 * POR QUÉ EXISTE
 * --------------
 * La casilla de opciones del compilador llega del cuerpo de la petición y se
 * metía entera en una cadena que acababa en `/bin/sh -c`. Escribir ahí
 * `-O2 $(cualquier-cosa)` ejecutaba esa cosa en la máquina que sirve la
 * aplicación. La llamada a gcc ya no pasa por un shell —va por `execFile` con
 * un array—, así que el shell no puede expandir nada; pero gcc sigue teniendo
 * opciones que no son para esto:
 *
 *   -o /ruta        escribiría el binario donde dijera quien llama
 *   @fichero        hace que gcc lea sus opciones de ese fichero
 *   /ruta/otro.c    añadiría otro fichero fuente a la compilación
 *
 * De ahí la regla: tiene que empezar por guion, no puede ser `-o`, y solo
 * lleva los caracteres que llevan los flags de verdad.
 *
 * Lo que se descarta se DEVUELVE, no se tira en silencio. Un `-fsanitize` que
 * desaparece sin avisar es otro «está bien hecho y no funciona»: el alumno
 * pidió una comprobación, no la tuvo, y nada se lo dijo.
 */

const FLAG_VALIDO = /^-[A-Za-z0-9][A-Za-z0-9_=+,.:/-]*$/
const ES_SALIDA = /^--?o(utput)?(=|$)/
// Bloquea flags de gcc capaces de leer archivos arbitrarios del host o cargar plugins
const FLAG_PELIGROSO = /^(?:-specs(?:=|$)|-B|--sysroot(?:=|$)|-isysroot|-include|-imacros|-iquote|-isystem|-I|-L|-fplugin(?:=|$)|-wrapper|--param(?:=|$))/

/**
 * @param {unknown} raw lo que el alumno escribió, separado por espacios o saltos
 * @param {string[]} [yaPuestos] flags que ya están en la línea, para no repetir
 * @returns {{flags: string[], ignorados: string[]}}
 */
export function filtrarFlagsGcc(raw, yaPuestos = []) {
  const flags = []
  const ignorados = []
  if (!raw || typeof raw !== 'string') return { flags, ignorados }
  for (const ef of raw.split(/[\n\s]+/).map((f) => f.trim()).filter(Boolean)) {
    if (!FLAG_VALIDO.test(ef) || ES_SALIDA.test(ef) || FLAG_PELIGROSO.test(ef) || ef.includes('..')) {
      ignorados.push(ef)
      continue
    }
    if (!yaPuestos.includes(ef) && !flags.includes(ef)) flags.push(ef)
  }
  return { flags, ignorados }
}
