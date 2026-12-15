/* El primer compás pasa en `main`, donde las únicas variables son `argc` y
   `argv`, y el trazador guarda `argv` como dirección. La escena genérica
   dibujaba una losa con la cadena entera escrita dentro, que es exactamente lo
   contrario de lo que dice el compás: «llega un puntero, no una cadena».
   Ver `_lib/cadena.js`. */

import { arc, badge, callout, charRow, pointer } from '../../components/iso/scenes.js'
import { punteroACadena } from './_lib/cadena.js'
import { numDe } from './_lib/paso.js'

const entrada = (_paso, recorrido) => punteroACadena((recorrido?.args || [])[0], { nombre: 'argv[1]' })

const enviando = (paso, recorrido) => {
  const txt = String((recorrido?.args || [])[0] ?? '')
  const i = numDe(paso, 'i') ?? 0
  const linea = paso?.line ?? 0
  const escritos = linea >= 10 ? Math.min(i + (linea === 10 ? 1 : 0), txt.length) : Math.min(i, txt.length)
  const enFin = i >= txt.length

  const items = charRow(txt, {
    y: 0,
    prefix: 'c',
    terminator: true,
    toneOf: (_c, k) => (k < escritos ? 'ok' : k === i ? 'accent' : 'base'),
  })
  items.push(
    ...charRow(txt, {
      y: 3,
      prefix: 'out_',
      terminator: false,
      toneOf: (_c, k) => (k < escritos ? (k === escritos - 1 && !enFin ? 'accent' : 'ok') : 'ghost'),
    })
  )
  items.push(callout('lbl_out', txt.length + 1.2, 3, 'stdout (fd 1)', { dx: 18, dy: -10, tone: 'info' }))
  items.push(pointer('ptr', Math.min(i, txt.length), 0, enFin ? `i = ${i} (\\0)` : `i = ${i}`, {
    dy: -74,
    tone: enFin ? 'ok' : 'accent',
  }))

  if (!enFin && linea >= 10) {
    const idx = Math.max(0, Math.min(escritos - 1, txt.length - 1))
    items.push(
      arc('wr', { x: idx, y: 0, z: 1 }, { x: idx, y: 3, z: 1 }, 'write(1,&s[i],1)', {
        tone: 'accent',
        lift: 44,
      })
    )
  }
  items.push(
    badge('wcnt', 0, 0, 'enviados:', `${escritos}/${txt.length} bytes${enFin ? ' ✓' : ''}`, {
      tone: enFin ? 'ok' : 'accent',
    })
  )
  return items
}

/** ft_putstr escribe la cadena tal cual: la salida ES el argumento. */
export const verificar = (recorrido) =>
  (recorrido.args || []).length === 1 && recorrido.stdout === recorrido.args[0]

export default {
  titulo: 'ft_putstr',
  idea: 'Imprimir sin printf: un byte por vuelta con write, hasta el \\0.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un puntero al primer carácter',
      cuerpo: 'main pasa argv[1]. La función no recibe la cadena entera ni su longitud: recibe la dirección donde empieza y la promesa de que acaba en \\0.',
      lineas: [14, 17],
      en: { linea: 15 },
      escena: entrada,
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'RECORRIDO',
      titulo: 'i en cero, el cursor en la h',
      cuerpo: 'Un solo índice recorre la cadena. No hay que saber cuánto mide: el bucle pregunta por str[i] y se para cuando ese byte valga cero.',
      lineas: [5, 7],
      en: { linea: 7 },
      escena: enviando,
      pie: 'La cadena quieta, el cursor en la primera letra.',
    },
    {
      tag: 'UN BYTE',
      titulo: 'write quiere una dirección, no una letra',
      cuerpo: 'write(1, &str[i], 1): el 1 de delante es la salida estándar, &str[i] es dónde está esa letra y el 1 del final es cuántos bytes mandar. Uno.',
      aviso: 'Escribir str[i] sin & pasa el valor del carácter como si fuera una dirección: segfault o basura. write nunca recibe valores.',
      lineas: [10],
      en: { linea: 10, vez: 1 },
      escena: enviando,
      pie: 'Primera letra enviada a la salida.',
    },
    {
      tag: 'AVANCE',
      titulo: 'Una vuelta, una letra',
      cuerpo: 'i++ y vuelta a empezar. Seis vueltas para «hello\\n»: cinco letras y el salto de línea que venía dentro del argumento, no añadido por la función.',
      lineas: [8, 11],
      en: { linea: 11, vez: 4 },
      escena: enviando,
      pie: 'El cursor a mitad de camino.',
    },
    {
      tag: 'PARADA',
      titulo: 'El \\0 corta, y no se imprime',
      cuerpo: 'Al llegar al byte nulo, str[i] vale 0, el while es falso y la función vuelve sin escribir nada más. El terminador marca el final; no forma parte del texto.',
      aviso: 'No añadas un write del \\n al final: ft_putstr no es puts. Y printf está prohibido en este ejercicio, solo write.',
      lineas: [12, 13],
      en: { linea: 11, vez: 6 },
      escena: enviando,
      pie: 'El cursor sobre la última posición escrita.',
    },
  ],
}
