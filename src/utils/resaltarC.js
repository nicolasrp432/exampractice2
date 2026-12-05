/**
 * Un resaltador de C minúsculo, para enseñar código que no se edita.
 *
 * POR QUÉ EXISTE
 * --------------
 * `CodeViewer` mostraba las soluciones con Monaco en modo solo-lectura: 2,2 MB
 * de editor para pintar de colores veinte líneas que nadie puede tocar. Medido
 * sobre el build, abrir un ejercicio costaba 4 MB, también en móvil, y Monaco
 * era más de la mitad. El editor sigue donde hace falta —en /practicar y en el
 * simulador, donde SÍ se escribe—; aquí no hacía falta nunca.
 *
 * QUÉ NO HACE
 * -----------
 * No es un analizador de C: no sabe de tipos, ni de macros, ni distingue una
 * llamada a función de una declaración. Reconoce las cinco cosas que cambian
 * de color en cualquier editor —comentario, cadena, preprocesador, palabra
 * reservada, número— y deja el resto en el color del texto. Prefiere no
 * colorear a colorear mal: en material de estudio, un `while` pintado como
 * identificador solo es feo, pero un identificador pintado como palabra
 * reservada enseña C que no existe.
 */

// Las de C89/C99 que aparecen en el examen. `NULL` no es palabra reservada
// —es una macro— pero el alumno la lee como constante y así se pinta.
const RESERVADAS = new Set([
  'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if', 'inline',
  'int', 'long', 'register', 'restrict', 'return', 'short', 'signed',
  'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'unsigned',
  'void', 'volatile', 'while', '_Bool',
])
const CONSTANTES = new Set(['NULL', 'EOF', 'true', 'false'])

const esLetra = (c) => /[A-Za-z_]/.test(c)
const esAlfanum = (c) => /[A-Za-z0-9_]/.test(c)
const esDigito = (c) => c >= '0' && c <= '9'

/**
 * Parte UNA línea en trozos con su clase.
 *
 * `dentroDeBloque` entra y sale porque un `/* ... *&#47;` cruza líneas y cada
 * línea se pinta por separado: sin ese acarreo, la segunda línea de un
 * comentario largo se pintaría como si fuera código.
 *
 * @param {string} linea
 * @param {boolean} dentroDeBloque ¿venimos de un comentario sin cerrar?
 * @returns {{trozos: Array<{t: string, clase: string}>, dentroDeBloque: boolean}}
 */
export function resaltarLinea(linea, dentroDeBloque = false) {
  const src = String(linea ?? '')
  const trozos = []
  let i = 0
  let bloque = dentroDeBloque
  // Se acumula el texto sin clase y se vuelca de golpe: así no sale un <span>
  // por carácter, que para 56 soluciones en pantalla sí se nota.
  let llano = ''
  const volcar = () => { if (llano) { trozos.push({ t: llano, clase: 'llano' }); llano = '' } }
  const emitir = (t, clase) => { volcar(); trozos.push({ t, clase }) }

  if (bloque) {
    const fin = src.indexOf('*/')
    if (fin === -1) return { trozos: [{ t: src, clase: 'comentario' }], dentroDeBloque: true }
    emitir(src.slice(0, fin + 2), 'comentario')
    i = fin + 2
    bloque = false
  }

  // El preprocesador se pinta entero: `#include <unistd.h>` no lleva una
  // cadena dentro, lleva un nombre de cabecera, y pintarlo como cadena sería
  // decir algo falso sobre lo que hace esa línea.
  if (!trozos.length && /^\s*#/.test(src)) {
    return { trozos: [{ t: src, clase: 'preproc' }], dentroDeBloque: false }
  }

  while (i < src.length) {
    const c = src[i]
    const d = src[i + 1]

    if (c === '/' && d === '/') { emitir(src.slice(i), 'comentario'); i = src.length; break }
    if (c === '/' && d === '*') {
      const fin = src.indexOf('*/', i + 2)
      if (fin === -1) { emitir(src.slice(i), 'comentario'); bloque = true; i = src.length; break }
      emitir(src.slice(i, fin + 2), 'comentario')
      i = fin + 2
      continue
    }
    if (c === '"' || c === "'") {
      // Una cadena sin cerrar no se traga el resto del fichero: se corta al
      // final de la línea, que es lo que haría el compilador al quejarse.
      let j = i + 1
      while (j < src.length && src[j] !== c) j += src[j] === '\\' ? 2 : 1
      emitir(src.slice(i, Math.min(j + 1, src.length)), 'cadena')
      i = j + 1
      continue
    }
    if (esDigito(c) || (c === '.' && esDigito(d))) {
      let j = i
      while (j < src.length && /[0-9a-fA-FxXuUlL.]/.test(src[j])) j++
      emitir(src.slice(i, j), 'numero')
      i = j
      continue
    }
    if (esLetra(c)) {
      let j = i
      while (j < src.length && esAlfanum(src[j])) j++
      const palabra = src.slice(i, j)
      if (RESERVADAS.has(palabra)) emitir(palabra, 'reservada')
      else if (CONSTANTES.has(palabra)) emitir(palabra, 'constante')
      else llano += palabra
      i = j
      continue
    }
    llano += c
    i++
  }
  volcar()
  return { trozos, dentroDeBloque: bloque }
}

/** Las líneas de un fichero, ya partidas, arrastrando los comentarios largos. */
export function resaltarC(codigo) {
  let bloque = false
  return String(codigo ?? '').split('\n').map((linea) => {
    const r = resaltarLinea(linea, bloque)
    bloque = r.dentroDeBloque
    return r.trozos
  })
}
