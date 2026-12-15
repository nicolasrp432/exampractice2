/* LAS SEIS ESCENAS ERAN LA GENÉRICA
   ---------------------------------
   Es decir: seis veces las variables crudas del paso —`ac`, `av`, `i`, `end`,
   `printed`— en un ejercicio cuyo contenido entero es DÓNDE están los dos
   cursores dentro de la cadena. El dato estaba y no se dibujaba.

   La cadena se saca de los argumentos de la traza; `i` y `end`, del paso. No se
   copia nada: si el caso cambia, el dibujo cambia con él. */

import { arc, badge, charRow, pointer, rangeWindow } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

const esSep = (c) => c === ' ' || c === '\t'

/** Los tramos de palabra de la cadena, en orden de aparición. */
const palabras = (t) => {
  const salen = []
  let k = 0
  while (k < t.length) {
    while (k < t.length && esSep(t[k])) k++
    const ini = k
    while (k < t.length && !esSep(t[k])) k++
    if (k > ini) salen.push({ ini, fin: k })
  }
  return salen
}

const entradaDe = (recorrido) => String((recorrido?.args || [])[0] ?? '')

/* LA IDEA DEL EJERCICIO, DIBUJADA
   Dos filas: lo que entra arriba y lo que sale abajo, con cada palabra del
   mismo tono en las dos. Así se ve de un golpe lo que la prosa dice —los
   bloques cambian de orden, las letras de dentro no—.

   EL PRIMER INTENTO FUE CARÁCTER A CARÁCTER, Y ERA ILEGIBLE
   En la proyección isométrica dos filas van en paralelo y desplazadas en
   diagonal; con dieciocho casillas cada una, la de abajo cruzaba por encima de
   la de arriba. Se vio en la captura, no razonándolo. Una losa por PALABRA, que
   es además la unidad de la que habla el compás, cabe y se lee. */
const entradaYSalida = (_paso, recorrido) => {
  const t = entradaDe(recorrido)
  if (!t) return []
  const pals = palabras(t).map((p) => t.slice(p.ini, p.fin))
  if (!pals.length) return []
  const tono = (n) => (n % 2 === 0 ? 'info' : 'ok')
  const losa = (clave, x, y, texto, n, sub) => ({
    key: clave, x, y, h: 1, label: texto, sub,
    tone: tono(n), hatch: tono(n) === 'ok',
  })
  const items = pals.map((w, n) => losa(`e${n}`, n * 3, 0, w, n, `entra: palabra ${n + 1}`))
  pals.forEach((_w, k) => {
    const n = pals.length - 1 - k
    items.push(losa(`s${k}`, k * 3, 3, pals[n], n, `sale: la ${n + 1}.ª, entera`))
  })
  if (pals.length >= 2) {
    items.push(arc('flip', { x: (pals.length - 1) * 3, y: 0 }, { x: 0, y: 3 }, 'última → primera', { tone: 'ok' }))
  }
  items.push(badge('out', 0, 0, 'salida', pals.slice().reverse().join(' '), { tone: 'ok' }))
  /* Sin rótulos colgados: la callout de la fila de arriba se dibujaba encima de
     su propia losa y tapaba la palabra. Lo que identifica cada fila cabe en el
     subtítulo de cada losa, que no pisa nada. */
  return items
}

/* LOS DOS CURSORES
   `i` y `end` son índices «una más allá»: el bucle mira `av[1][i - 1]`, nunca
   `av[1][i]`. Por eso las etiquetas se dibujan entre losas y el tramo marcado
   es [i, end), que es exactamente lo que `write(1, &av[1][i], end - i)` manda. */
const cursores = (paso, recorrido) => {
  const t = entradaDe(recorrido)
  if (!t) return []
  const i = numDe(paso, 'i')
  const end = numDe(paso, 'end')
  const printed = numDe(paso, 'printed')
  const enTramo = (k) => i !== null && end !== null && k >= i && k < end
  const items = charRow(t, {
    terminator: true,
    toneOf: (_c, k) => (enTramo(k) ? 'ok' : 'base'),
    /* Nada de subtítulo en la losa que lleva el rótulo de `i`: los dos se
       dibujan debajo de la misma casilla y se pisan. */
    subOf: (c, k) => (esSep(c) && k === i ? 'separador' : ''),
  })
  /* Cuando i y end coinciden —justo después de `end = i`— mantenemos la misma
     clave `'i'` para que el puntero deslice suavemente entre pasos sin saltar. */
  if (i !== null && end === i) items.push(pointer('i', i, 0, `i = end = ${i}`, { dy: 66 }))
  else {
    if (i !== null) items.push(pointer('i', i, 0, `i = ${i}`, { dy: 66 }))
    if (end !== null) items.push(pointer('end', end, 0, `end = ${end}`, { dy: 66, tone: 'info' }))
  }
  if (i !== null && end !== null && end > i) {
    items.push(rangeWindow('rw_tramo', i, end - 1, 0, '', { tone: 'ok' }))
    items.push(arc('tramo', { x: i, y: 0, z: 1 }, { x: end - 1, y: 0, z: 1 }, `write(${end - i})`, { tone: 'ok', lift: 72 }))
  }
  if (printed !== null) {
    items.push({
      key: 'pr', x: t.length + 2, y: 0, h: 1,
      label: `printed = ${printed}`,
      sub: printed ? 'ya salió una: toca espacio' : 'aún no ha salido ninguna',
      tone: printed ? 'warn' : 'ghost',
    })
    items.push(
      badge('prb', 0, 0, 'printed', printed ? '1 · espacio antes' : '0 · primera palabra', {
        tone: printed ? 'warn' : 'info',
      })
    )
  }
  return items
}

/* El caso va congelado: el texto cita «Wingardium Leviosa» y su salida. */
export const verificar = (r) =>
  (r.args || [])[0] === 'Wingardium Leviosa' && r.stdout === 'Leviosa Wingardium\n'

export default {
  titulo: 'rev_wstr',
  idea: 'Invertir el orden de las palabras —no de las letras— recorriendo la cadena de atrás hacia delante.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Las palabras del revés, las letras no',
      cuerpo: '«Wingardium Leviosa» sale «Leviosa Wingardium». Cada palabra se conserva tal cual; lo que se invierte es el orden en que salen.',
      lineas: [8, 14, 15],
      en: { linea: 9 },
      escena: entradaYSalida,
      pie: 'Las mismas dos losas, en otro orden. Dentro de cada una no se mueve nada.',
    },
    {
      tag: 'AL FINAL',
      titulo: 'Primero llegar al \\0',
      cuerpo: 'Para empezar por la última palabra hay que estar al final. i sube hasta el terminador, y desde ahí todo el recorrido va hacia atrás.',
      lineas: [16, 17, 18, 19],
      en: { linea: 18, vez: 3 },
      escena: cursores,
      pie: 'Ya en el \\0: i = 18, que es la longitud de la cadena.',
    },
    {
      tag: 'MARCAR',
      titulo: 'end = i fija el final de la palabra',
      cuerpo: 'i va «una más allá» del carácter que mira, porque la condición lee av[1][i - 1]. Guardar esa posición en end es lo que permitirá, tras retroceder, saber dónde acababa la palabra.',
      lineas: [22, 24],
      en: { linea: 24, vez: 1 },
      escena: cursores,
      pie: 'Sin espacios al final, i no se movió: end queda en el \\0.',
    },
    {
      tag: 'RETROCEDER',
      titulo: 'Y bajar hasta su primera letra',
      cuerpo: 'Mientras lo de delante no sea separador, i baja. Al salir, i está sobre la primera letra y end una más allá de la última: la palabra es el tramo entre los dos.',
      lineas: [25, 26, 27],
      en: { linea: 26, vez: 1 },
      escena: cursores,
      pie: 'El cursor bajando por la palabra, y el tramo creciendo.',
    },
    {
      tag: 'DE GOLPE',
      titulo: 'write con end - i: la palabra entera',
      cuerpo: 'Con la dirección de inicio y la longitud, una sola llamada manda la palabra completa. Ningún bucle escribe carácter a carácter.',
      aviso: 'La bandera printed pone el espacio ENTRE palabras y no delante de la primera: el mismo truco que rostring y fprime.',
      lineas: [29, 30, 31, 32],
      en: { linea: 31 },
      escena: cursores,
      pie: 'El tramo marcado es, letra por letra, lo que write manda.',
    },
    {
      tag: 'SALTAR',
      titulo: 'Y entre palabras, salir de los espacios',
      cuerpo: 'La segunda vuelta del bucle empieza por aquí: bajar mientras lo de delante sea separador. is_sep es una función de una línea, sacada fuera porque se usa tres veces.',
      lineas: [3, 5, 20, 22, 23],
      en: { linea: 23 },
      escena: cursores,
      pie: 'Se acaba de saltar el espacio, y printed ya vale 1.',
    },
  ],
}
