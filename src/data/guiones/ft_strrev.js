import { arc, badge, callout, charRow, pointer } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello"]' && recorrido.stdout.trim() === 'olleh'

const rimIdx = (_c, k) => String(k)

const esc = (modo) => () => {
  const items = []
  if (modo === 'entrada') {
    items.push(...charRow('hello', { y: 0, prefix: 'r', rimOf: rimIdx }))
    items.push(pointer('p_cur', 0, 0, 'str[0]', { dy: 64, tone: 'info' }))
    items.push(badge('h', 2, 0, 'in-place:', 'sin malloc', { dy: -62, tone: 'info' }))
    return items
  }
  if (modo === 'medir') {
    items.push(...charRow('hello', { y: 0, prefix: 'r', rimOf: rimIdx, toneOf: () => 'base' }))
    items.push(pointer('p_cur', 5, 0, 'len = 5', { dy: 64, tone: 'warn' }))
    items.push(badge('h', 2, 0, 'longitud:', '5 chars + \\0', { dy: -62, tone: 'warn' }))
    return items
  }
  if (modo === 'mitad') {
    items.push(...charRow('hello', { y: 0, prefix: 'r', rimOf: rimIdx, toneOf: (_c, k) => (k === 0 || k === 4 ? 'accent' : 'base') }))
    items.push(arc('sw0', { x: 0, y: 0, z: 1 }, { x: 4, y: 0, z: 1 }, 'len/2 = 2 vueltas', { tone: 'accent', lift: 52, bidi: true }))
    items.push(pointer('p_cur', 0, 0, 'i = 0', { dy: 64, tone: 'accent' }))
    items.push(pointer('p_end', 4, 0, 'len-1 = 4', { dy: 64, tone: 'accent' }))
    return items
  }
  if (modo === 'trio') {
    items.push(...charRow('hello', { y: 0, prefix: 'r', rimOf: rimIdx, toneOf: (_c, k) => (k === 0 ? 'warn' : k === 4 ? 'accent' : 'base') }))
    items.push({ key: 'tmp', x: 2, y: 3, h: 1, label: 'h', sub: 'tmp', tone: 'warn', hatch: true })
    items.push(arc('atmp', { x: 0, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, 'tmp = h', { tone: 'warn', lift: 40 }))
    items.push(pointer('p_cur', 0, 0, 'i = 0', { dy: 64, tone: 'warn' }))
    return items
  }
  if (modo === 'pareja') {
    items.push(...charRow('oellh', { y: 0, prefix: 'r', rimOf: rimIdx, toneOf: (_c, k) => (k === 0 || k === 4 ? 'ok' : k === 1 || k === 3 ? 'accent' : 'base') }))
    items.push(arc('sw1', { x: 1, y: 0, z: 1 }, { x: 3, y: 0, z: 1 }, 'e ↔ l', { tone: 'accent', lift: 48, bidi: true }))
    items.push(pointer('p_cur', 1, 0, 'i = 1', { dy: 64, tone: 'accent' }))
    items.push(pointer('p_end', 3, 0, '3', { dy: 64, tone: 'accent' }))
    return items
  }
  items.push(...charRow('olleh', { y: 0, prefix: 'r', rimOf: rimIdx, toneOf: (_c, k) => (k === 2 ? 'warn' : 'ok') }))
  items.push(callout('mid', 2, 0, 'centro quieto', { dx: 0, dy: -56, tone: 'warn' }))
  items.push(pointer('p_cur', 2, 0, '"olleh" ✓', { dy: 64, tone: 'ok' }))
  return items
}

export default {
  titulo: 'ft_strrev',
  idea: 'Dar la vuelta a la cadena en su sitio, intercambiando parejas desde los extremos hacia el centro.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'En su sitio, sin copia',
      cuerpo: 'No se construye otra cadena: se reorganiza la que hay. Por eso la función puede devolver el mismo puntero que recibió y no necesita malloc.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: esc('entrada'),
      pie: 'La cadena antes de invertirse.',
    },
    {
      tag: 'MEDIR',
      titulo: 'Primero la longitud',
      cuerpo: 'Para intercambiar extremos hay que saber dónde está el otro extremo. len llega a 5, que es la posición del \\0 y el número de caracteres.',
      lineas: [3, 7, 8, 9],
      en: { linea: 9, vez: 5 },
      escena: esc('medir'),
      pie: 'El contador llegando al final.',
    },
    {
      tag: 'LA MITAD',
      titulo: 'len / 2 vueltas, no len',
      cuerpo: 'Cada vuelta coloca DOS caracteres, así que con cinco letras bastan dos vueltas. Recorrerla entera desharía el trabajo y devolvería la cadena original.',
      aviso: 'Ese es el error silencioso del ejercicio: con while (i < len) el programa compila, no falla y la salida es idéntica a la entrada.',
      lineas: [10, 11],
      en: { linea: 10 },
      escena: esc('mitad'),
      pie: 'El cursor en el primer extremo.',
    },
    {
      tag: 'EL TRÍO',
      titulo: 'tmp, pisar, devolver',
      cuerpo: 'El mismo intercambio de ft_swap, pero dentro de la cadena. tmp guarda la h antes de que la o la sobrescriba, porque si no se perdería.',
      lineas: [13, 14, 15],
      en: { linea: 13, vez: 1 },
      escena: esc('trio'),
      pie: 'La letra rescatada antes del cruce.',
    },
    {
      tag: 'LA PAREJA',
      titulo: 'str[i] y str[len - 1 - i]',
      cuerpo: 'El menos uno es porque len es la posición del \\0: la última letra está una antes. Con i = 0 la pareja es la 0 y la 4; con i = 1, la 1 y la 3.',
      lineas: [14, 15],
      en: { linea: 15, vez: 1 },
      escena: esc('pareja'),
      pie: 'El primer cruce, ya hecho.',
    },
    {
      tag: 'EL CENTRO',
      titulo: 'La letra del medio no se mueve',
      cuerpo: 'Con longitud impar, la del centro ya está donde tiene que estar: la segunda l de «hello» se queda. La división entera la deja fuera del bucle sola.',
      lineas: [16, 17, 18],
      en: { linea: 16, vez: 2 },
      escena: esc('centro'),
      pie: 'La cadena ya invertida.',
    },
  ],
}
