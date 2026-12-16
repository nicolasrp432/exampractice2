import { arc, badge, callout, charRow, pointer, rangeWindow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["FOR THE KNIFE   "]' && recorrido.stdout.trim() === 'KNIFE'

// Recortamos el prefijo para mostrar la parte clave legible ("…THE KNIFE   ")
const VIS = '…THE KNIFE   '
// En VIS: 0:'…', 1-3:'THE', 4:' ', 5-9:'KNIFE', 10-12:'   '

const rimLw = (_c, k) => (k === 0 ? '…' : String(k + 3))

const esc = (modo) => () => {
  const items = []
  if (modo === 'entrada') {
    items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k >= 10 ? 'err' : 'base') }))
    items.push(rangeWindow('rw_tail', 10, 12, 0, '', { tone: 'err' }))
    items.push(badge('h', 6, 0, 'cola:', '3 espacios al final', { dy: -62, tone: 'err' }))
    return items
  }
  if (modo === 'final') {
    items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k === 12 ? 'accent' : 'base') }))
    items.push(pointer('pend', 12, 0, 'end = 15', { dy: 64, tone: 'accent' }))
    return items
  }
  if (modo === 'cola') {
    items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k >= 10 ? 'err' : k === 9 ? 'accent' : 'base') }))
    items.push(arc('back', { x: 12, y: 0, z: 1 }, { x: 9, y: 0, z: 1 }, 'end-- salta cola', { tone: 'warn', lift: 48 }))
    items.push(pointer('pend', 9, 0, 'end = 12', { dy: 64, tone: 'accent' }))
    return items
  }
  if (modo === 'principio') {
    items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k >= 10 ? 'ghost' : k === 9 ? 'accent' : 'base') }))
    items.push(pointer('pend', 9, 0, 'start = end', { dy: 64, tone: 'warn' }))
    return items
  }
  if (modo === 'atras') {
    items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k >= 5 && k <= 9 ? 'ok' : k >= 10 ? 'ghost' : 'base') }))
    items.push(rangeWindow('rw_word', 5, 9, 0, '', { tone: 'ok' }))
    items.push(arc('span', { x: 9, y: 0, z: 1 }, { x: 5, y: 0, z: 1 }, 'start--', { tone: 'ok', lift: 46 }))
    items.push(pointer('ps', 5, 0, 'start', { dy: 64, tone: 'ok' }))
    items.push(pointer('pend', 9, 0, 'end', { dy: 64, tone: 'accent' }))
    return items
  }
  items.push(...charRow(VIS, { y: 0, prefix: 'lw', rimOf: rimLw, toneOf: (_c, k) => (k >= 5 && k <= 9 ? 'ok' : 'ghost') }))
  items.push(rangeWindow('rw_word', 5, 9, 0, '', { tone: 'ok' }))
  items.push(...charRow('KNIFE', { y: 3, prefix: 'out', terminator: false, toneOf: () => 'ok' }))
  items.push(arc('emit', { x: 7, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, 'start..end', { tone: 'ok', lift: 42 }))
  items.push(callout('lo', 6.5, 3, 'sale "KNIFE"', { dx: 16, dy: -10, tone: 'ok' }))
  return items
}

export default {
  titulo: 'last_word',
  idea: 'Encontrar la última palabra yendo desde el final: primero los espacios de la cola, después el principio de la palabra.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Tres espacios al final',
      cuerpo: 'El argumento acaba en basura. La última palabra no termina donde termina la cadena, así que hay que buscar los dos extremos de la palabra, no uno.',
      lineas: [3, 8],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal, espacios incluidos.',
    },
    {
      tag: 'AL FINAL',
      titulo: 'Primero llegar al \\0',
      cuerpo: 'end avanza hasta el terminador y luego retrocede uno para pisar el último carácter de verdad. El mismo i-- de rev_print, y por la misma razón.',
      lineas: [10, 11, 12, 13],
      en: { linea: 13 },
      escena: esc('final'),
      pie: 'El cursor sobre el último carácter real.',
    },
    {
      tag: 'LA COLA',
      titulo: 'Y tirar los espacios de atrás',
      cuerpo: 'Tres vueltas hacia atrás hasta salir de los espacios. El end >= 0 de la condición protege el caso de una cadena que sea solo espacios.',
      aviso: 'Sin ese end >= 0, una entrada de puros espacios hace que end baje a -1 y siga: se leen bytes de antes de la cadena.',
      lineas: [14, 15],
      en: { linea: 15, vez: 3 },
      escena: esc('cola'),
      pie: 'El cursor al final de la palabra.',
    },
    {
      tag: 'EL PRINCIPIO',
      titulo: 'start arranca donde está end',
      cuerpo: 'Ahora se conoce el final de la palabra y hay que buscar su principio. start parte del mismo sitio y retrocede mientras lo de delante no sea un espacio.',
      lineas: [16, 18, 19],
      en: { linea: 18 },
      escena: esc('principio'),
      pie: 'Los dos cursores, juntos de momento.',
    },
    {
      tag: 'HACIA ATRÁS',
      titulo: 'start - 1, no start',
      cuerpo: 'Se mira la posición anterior para que start se quede ENCIMA de la primera letra y no una antes. Y el start > 0 corta cuando la palabra empieza la cadena.',
      lineas: [19, 20],
      en: { linea: 20, vez: 4 },
      escena: esc('atras'),
      pie: 'Los dos extremos de la palabra, localizados.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'Y del principio al final, inclusive',
      cuerpo: 'start <= end, con el igual: end apunta a la última letra y hay que escribirla. Con un < estricto saldría «KNIF» en vez de «KNIFE».',
      lineas: [21, 23, 24],
      en: { linea: 23, vez: 1 },
      escena: esc('imprimir'),
      pie: 'Primera letra de la palabra enviada.',
    },
  ],
}
