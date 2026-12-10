import { arc, badge, callout, charRow, nodeRow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["  spaces  "," "]' && recorrido.stdout.trim() === 'spaces'

const S = '  spaces  '

const esc = (modo) => () => {
  const items = []
  if (modo === 'contar') {
    items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (ch) => (ch === ' ' ? 'warn' : 'base') }))
    items.push(badge('hs', 5, 0, 'pasada 1:', 'count=0 · in_word=0', { dy: -64, tone: 'info' }))
    return items
  }
  if (modo === 'bandera') {
    items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (_ch, k) => (k < 2 || k > 7 ? 'ghost' : k === 2 ? 'accent' : 'ok') }))
    items.push(badge('hs', 5, 0, 'in_word 0→1:', 'count = 1 palabra ✓', { dy: -64, tone: 'ok' }))
    return items
  }
  if (modo === 'array') {
    items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (_ch, k) => (k >= 2 && k <= 7 ? 'info' : 'ghost') }))
    items.push(...nodeRow(['?'], { y: 3, prefix: 'tab', toneOf: () => 'warn' }))
    items.push(callout('lt', 3.4, 3, 'char ** (1 + NULL)', { dx: 26, dy: -10, tone: 'warn' }))
    return items
  }
  if (modo === 'saltar') {
    items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (_ch, k) => (k < 2 ? 'err' : k === 2 ? 'accent' : 'base') }))
    items.push(badge('hs', 4, 0, 'salta espacios:', '*i = 2', { dy: -64, tone: 'warn' }))
    return items
  }
  if (modo === 'medir') {
    items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (_ch, k) => (k >= 2 && k <= 7 ? 'accent' : 'ghost') }))
    items.push(badge('hs', 5, 0, 'len = 6:', 'malloc(6 + 1)', { dy: -64, tone: 'accent' }))
    return items
  }
  items.push(...charRow(S, { y: 0, prefix: 'in', toneOf: (_ch, k) => (k >= 2 && k <= 7 ? 'ok' : 'ghost') }))
  items.push(...nodeRow(['"spaces"'], { y: 3, prefix: 'tab', toneOf: () => 'ok' }))
  items.push(arc('cp', { x: 4, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'copia 6 + \\0', { tone: 'ok', lift: 44 }))
  items.push(callout('lt', 3.4, 3, 'result[0] · NULL', { dx: 26, dy: -10, tone: 'ok' }))
  return items
}

export default {
  titulo: 'ft_split',
  idea: 'Partir una cadena por un separador y devolver un array de cadenas terminado en NULL.',
  compases: [
    {
      tag: 'CONTAR',
      titulo: 'Primero cuántas palabras hay',
      cuerpo: 'Hay que saberlo antes de reservar el array de punteros. La bandera in_word es la que evita contar dos veces una palabra con varios separadores delante.',
      lineas: [4, 9, 10, 11],
      en: { linea: 10 },
      escena: esc('contar'),
      pie: 'Los contadores de la primera pasada.',
    },
    {
      tag: 'LA BANDERA',
      titulo: 'Una palabra empieza al salir de un separador',
      cuerpo: 'Se cuenta cuando se ve un carácter normal y la bandera está baja. «  spaces  » tiene cuatro espacios y una sola palabra: la bandera es lo que lo distingue.',
      lineas: [13, 14, 15, 17, 18],
      en: { linea: 17 },
      escena: esc('bandera'),
      pie: 'La única palabra, ya contada.',
    },
    {
      tag: 'EL ARRAY',
      titulo: 'words + 1 punteros, y el +1 es el NULL',
      cuerpo: 'Igual que el \\0 cierra una cadena, un puntero NULL cierra un array de cadenas. Quien lo recorra no recibe el tamaño: lo descubre al llegar al NULL.',
      aviso: 'Y el sizeof(char *) importa: son punteros, de ocho bytes en la mayoría de máquinas, no caracteres de uno.',
      lineas: [57, 59, 60, 61],
      en: { linea: 60 },
      escena: esc('array'),
      pie: 'El array de punteros, recién reservado.',
    },
    {
      tag: 'SALTAR',
      titulo: 'Cada palabra: saltar lo de delante',
      cuerpo: 'extract_word recibe el índice POR PUNTERO, no por valor. Así lo que avance aquí lo ve el bucle de fuera, y la siguiente llamada arranca donde acabó esta.',
      lineas: [25, 31, 32],
      en: { linea: 32, vez: 1 },
      escena: esc('saltar'),
      pie: 'El marco de la extracción.',
    },
    {
      tag: 'MEDIR',
      titulo: 'Después medir, y solo entonces reservar',
      cuerpo: 'El bucle cuenta hasta el separador o el \\0 sin copiar nada. Una palabra se mide antes de reservarla, igual que ft_strdup hacía con la cadena entera.',
      lineas: [34, 35, 36],
      en: { linea: 36 },
      escena: esc('medir'),
      pie: 'La longitud de la palabra, ya contada.',
    },
    {
      tag: 'COPIAR',
      titulo: 'Y copiar los len caracteres',
      cuerpo: 'word[j] = str[*i + j]: el desplazamiento es el índice compartido. Al terminar, *i += len deja el cursor justo detrás de la palabra extraída.',
      lineas: [39, 42, 43, 45, 46],
      en: { linea: 42, vez: 1 },
      escena: esc('copiar'),
      pie: 'El primer carácter de la palabra, copiado.',
    },
  ],
}
