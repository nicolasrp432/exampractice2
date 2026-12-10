import { escenaBarras } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["3","2","1"]' && recorrido.stdout.trim() === '1\n2\n3'

const esc = (modo) => () => {
  if (modo === 'entrada') {
    return escenaBarras([3, 2, 1], { peak: 3, label: 'tab', hud: { label: 'size =', value: 3, tone: 'info' } })
  }
  if (modo === 'size') {
    return escenaBarras([3, 2, 1], { peak: 3, label: 'tab', hud: { label: 'guarda:', value: 'if (size < 2) return', tone: 'warn' } })
  }
  if (modo === 'comparar') {
    return escenaBarras([3, 2, 1], {
      peak: 3,
      label: 'tab',
      toneOf: (_v, k) => (k === 0 || k === 1 ? 'warn' : 'base'),
      swapArc: { from: 0, to: 1, text: '3 > 2!', tone: 'warn' },
      cursor: { x: 0, text: 'i = 0', tone: 'accent' },
    })
  }
  if (modo === 'intercambiar') {
    return escenaBarras([2, 3, 1], {
      peak: 3,
      label: 'tab',
      toneOf: (_v, k) => (k === 0 || k === 1 ? 'accent' : 'base'),
      swapArc: { from: 0, to: 1, text: 'swap ↔', tone: 'accent' },
    })
  }
  if (modo === 'volver') {
    return escenaBarras([2, 3, 1], {
      peak: 3,
      label: 'tab',
      toneOf: (_v, k) => (k === 0 ? 'warn' : 'base'),
      cursor: { x: 0, text: 'i = 0 (reinicia)', tone: 'warn' },
      hud: { label: 'truco:', value: 'vuelve al inicio', tone: 'warn' },
    })
  }
  return escenaBarras([1, 2, 3], {
    peak: 3,
    label: 'tab',
    toneOf: () => 'ok',
    hud: { label: 'ordenado:', value: '[1, 2, 3] ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'sort_int_tab',
  idea: 'Ordenar comparando vecinos: en cuanto hay un intercambio, volver al principio.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'El array y su tamaño',
      cuerpo: 'main mete los argumentos convertidos en tab. La función recibe la dirección y el número de elementos: un array no sabe cuánto mide.',
      lineas: [24, 32, 33, 34],
      en: { linea: 33, vez: 3 },
      escena: esc('entrada'),
      pie: 'Los tres valores, sin ordenar.',
    },
    {
      tag: 'SIZE < 2',
      titulo: 'Con 0 o 1 elementos no hay nada que hacer',
      cuerpo: 'Y además size es unsigned: size - 1 con size igual a 0 no da -1, da el número más grande que cabe. Ese return evita un bucle de cuatro mil millones de vueltas.',
      aviso: 'Es el error silencioso del ejercicio. Con un array vacío y sin ese if, el programa recorre memoria ajena hasta que el sistema lo mata.',
      lineas: [1, 6, 7],
      en: { linea: 2 },
      escena: esc('size'),
      pie: 'El marco de la función: dirección y tamaño.',
    },
    {
      tag: 'COMPARAR',
      titulo: 'Cada elemento contra el siguiente',
      cuerpo: 'tab[i] > tab[i + 1] mira solo vecinos. Y por eso la condición del while es size - 1: en la última posición no hay siguiente con el que comparar.',
      lineas: [8, 9, 11],
      en: { linea: 8 },
      escena: esc('comparar'),
      pie: 'El cursor en la primera pareja.',
    },
    {
      tag: 'INTERCAMBIAR',
      titulo: 'temp, pisar, devolver',
      cuerpo: 'El mismo trío de ft_swap, aquí entre dos posiciones del array. 3 y 2 están desordenados, así que se cruzan.',
      lineas: [13, 14, 15],
      en: { linea: 14, vez: 1 },
      escena: esc('intercambiar'),
      pie: 'La pareja a medio cruzar.',
    },
    {
      tag: 'VOLVER',
      titulo: 'Y el cursor vuelve a 0',
      cuerpo: 'Ahí está la particularidad de esta versión: tras un intercambio se empieza de nuevo. Es más lento que la burbuja clásica y mucho más corto de escribir.',
      lineas: [16, 17],
      en: { linea: 16, vez: 1 },
      escena: esc('volver'),
      pie: 'El cursor reiniciado tras el cruce.',
    },
    {
      tag: 'TERMINAR',
      titulo: 'Y acaba cuando llega al final sin cruzar nada',
      cuerpo: 'El else sube el cursor solo cuando la pareja ya está en orden. Llegar a size - 1 sin haber vuelto a cero significa que el array está ordenado.',
      lineas: [18, 19, 20],
      en: { linea: 19, vez: 3 },
      escena: esc('terminar'),
      pie: 'El array ordenado y el cursor al final.',
    },
  ],
}
