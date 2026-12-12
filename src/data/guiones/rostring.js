/* LOS SEIS COMPASES DIBUJABAN NUMEROS SUELTOS
   -------------------------------------------
   «2 10 5 5 1 6»: `ac`, `i`, `first_start`, `first_len`, `first`, `len`. Son
   los datos del paso, sí, pero este ejercicio es DÓNDE caen esos índices dentro
   de la cadena, y la cadena no salía en ninguno de los seis.

   El defecto no lo vio la medida de «compás flaco» —seis losas no son pocas—
   sino una medida nueva: un compás es MUDO si el ejercicio trabaja sobre una
   cadena y su escena no reproduce ni tres caracteres seguidos de ella.

   Todo lo que se dibuja sale de la traza: la cadena de los argumentos, los
   índices del paso. */

import { arc, badge, charRow, pointer } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

const cadena = (paso, recorrido) => {
  const t = String((recorrido?.args || [])[0] ?? '')
  if (!t) return []
  const i = numDe(paso, 'i')
  const ini = numDe(paso, 'first_start')
  const largo = numDe(paso, 'first_len')
  const len = numDe(paso, 'len')
  const first = numDe(paso, 'first')
  const guardada = (k) => ini !== null && largo !== null && k >= ini && k < ini + largo
  const actual = (k) => i !== null && len !== null && k >= i && k < i + len
  /* La guardada se enciende solo al final, que es cuando por fin se escribe:
     encenderla antes diría que está saliendo, y lo que hace es esperar. */
  const sale = i !== null && i >= t.length
  const items = charRow(t, {
    terminator: true,
    toneOf: (_c, k) => (actual(k) || (sale && guardada(k)) ? 'ok' : guardada(k) ? 'warn' : 'base'),
    pipsOf: (_c, k) => (guardada(k) ? 1 : 0),
    subOf: (_c, k) => (k === ini && largo ? 'la guardada' : k === i && len ? 'la de ahora' : ''),
  })
  if (i !== null) items.push(pointer('i', Math.min(i, t.length), 0, `i = ${i}`, { dy: 66 }))
  if (sale && ini !== null && largo) {
    items.push(arc('rot', { x: ini, y: 0 }, { x: t.length, y: 0 }, 'primera → final', { tone: 'ok', lift: 76 }))
  } else if (i !== null && len && len > 1) {
    items.push(arc('wnow', { x: i, y: 0 }, { x: i + len - 1, y: 0 }, `write(${len})`, { tone: 'ok', lift: 70 }))
  }
  /* Debajo de la fila: en isométrica eso es subir x E y a la vez. */
  if (ini !== null) {
    items.push({
      key: 'fs', x: 6, y: 6, h: 1,
      label: `first_start = ${ini}`, sub: 'dónde empieza la primera', tone: 'warn', pips: 1,
    })
  }
  if (largo !== null) {
    items.push({
      key: 'fl', x: 12, y: 6, h: 1,
      label: `first_len = ${largo}`, sub: 'y cuánto mide: eso es toda la copia', tone: 'warn', pips: 1,
    })
  }
  if (first !== null) {
    items.push({
      key: 'fb', x: 18, y: 6, h: 1,
      label: `first = ${first}`,
      sub: first ? 'aún no ha salido ninguna' : 'ya salió una: toca espacio',
      tone: first ? 'ghost' : 'ok',
    })
    items.push(
      badge('fbh', 0, 0, 'first', first ? '1 · sin espacio' : '0 · espacio antes', {
        tone: first ? 'info' : 'ok',
      })
    )
  }
  if (ini !== null && largo) {
    items.push(badge('sv', 0, 0, 'guardada', `"${t.slice(ini, ini + largo)}"`, { tone: 'warn' }))
  }
  return items
}

/* No congela un caso: comprueba la afirmación del guion —rotar las palabras una
   posición— contra la salida grabada. Si la solución cambiara y dejara de
   rotar, esto rompe aunque el caso siga siendo el mismo. */
export const verificar = (r) => {
  const palabras = String((r.args || [])[0] ?? '').trim().split(/[ \t]+/).filter(Boolean)
  if (palabras.length < 2) return false
  return r.stdout === [...palabras.slice(1), palabras[0]].join(' ') + '\n'
}

export default {
  titulo: 'rostring',
  idea: 'Rotar las palabras una posición: la primera se guarda, se imprimen las demás y se pone al final.',
  compases: [
    {
      tag: 'LA PRIMERA',
      titulo: 'Se localiza y se guarda, no se imprime',
      cuerpo: 'skip salta los espacios de delante y wordlen mide la palabra. Esos dos números —dónde empieza y cuánto mide— son todo lo que hace falta recordar de ella.',
      lineas: [23, 24, 30, 31, 32],
      en: { linea: 31 },
      escena: cadena,
      pie: 'El cursor tras los espacios de delante.',
    },
    {
      tag: 'SIN COPIAR',
      titulo: 'Guardar una posición, no una cadena',
      cuerpo: 'No hace falta malloc ni un buffer: la palabra sigue en av[1] y se escribirá al final leyendo de ahí. Dos enteros sustituyen a una copia.',
      aviso: 'Si first_len es 0 no hay palabras: solo espacios. El enunciado pide imprimir únicamente el salto de línea en ese caso.',
      lineas: [33, 34, 35, 36],
      en: { linea: 36 },
      escena: cadena,
      pie: 'La posición y la longitud, guardadas.',
    },
    {
      tag: 'LAS DEMÁS',
      titulo: 'Y el bucle empieza DESPUÉS de la primera',
      cuerpo: 'i ya está detrás de ella, así que el while recorre solo el resto. Las dos funciones auxiliares se reutilizan tal cual en cada vuelta.',
      lineas: [37, 39, 42],
      en: { linea: 39, vez: 1 },
      escena: cadena,
      pie: 'El cursor en la segunda palabra.',
    },
    {
      tag: 'DE GOLPE',
      titulo: 'write con la longitud: una palabra, una llamada',
      cuerpo: 'No se escribe carácter a carácter. Con la dirección de inicio y la longitud, write manda la palabra entera de una vez, espacios interiores aparte.',
      lineas: [45, 47],
      en: { linea: 45 },
      escena: cadena,
      pie: 'La palabra, enviada completa.',
    },
    {
      tag: 'LA BANDERA',
      titulo: 'first evita el espacio de delante',
      cuerpo: 'El separador va ENTRE palabras. La bandera arranca a uno y se baja tras escribir la primera, así que el espacio solo se escribe desde la segunda.',
      lineas: [43, 44, 46],
      en: { linea: 46 },
      escena: cadena,
      pie: 'La bandera ya baja.',
    },
    {
      tag: 'Y AL FINAL',
      titulo: 'La primera palabra cierra la línea',
      cuerpo: 'Se lee de av[1] con la posición y la longitud guardadas al principio. El if de first vuelve a aparecer, por si esa era la única palabra.',
      lineas: [49, 50, 51, 52],
      en: { linea: 53 },
      escena: cadena,
      pie: 'Estado final, con la primera palabra aún por escribir.',
    },
  ],
}
