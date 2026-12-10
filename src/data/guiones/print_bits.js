import { arc, badge, bitRow, callout, charRow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["2"]' && recorrido.stdout.trim() === '00000010'

const esc = (modo) => (_paso, rec) => {
  const n = Number((rec?.args || ['2'])[0]) || 2
  const out = String(rec?.stdout ?? '00000010').trim()
  const items = []

  const bitIdx = modo === 'del7' || modo === 'desplazar' || modo === 'mascara' ? 7 : modo === 'acaracter' ? 1 : -1
  const outCol = bitIdx >= 0 ? 7 - bitIdx : -1
  const written = modo === 'entrada' || modo === 'del7' || modo === 'desplazar' ? 0 : modo === 'mascara' ? 1 : modo === 'acaracter' ? 7 : 8

  items.push(
    ...bitRow(n, {
      y: 0,
      prefix: 'oct_',
      toneOf: (bit, i) => (i === bitIdx ? 'accent' : bit ? 'warn' : 'base'),
      subOf: () => '',
    })
  )
  items.push(callout('loct', 9.2, 0, `octet = ${n}`, { dx: 18, dy: -10, tone: 'base' }))

  items.push(
    ...charRow(out, {
      y: 3.6,
      prefix: 'out_',
      terminator: false,
      toneOf: (_c, k) => (k === outCol ? 'accent' : k < written ? 'ok' : 'ghost'),
      subOf: (_c, k) => `b${7 - k}`,
    })
  )
  items.push(callout('lout', 9.2, 3.6, 'stdout', { dx: 18, dy: -10, tone: 'info' }))

  if (modo === 'entrada') {
    items.push(badge('hb', 3.5, 0, '8 bits:', 'i = 7 → 0', { dy: -66, tone: 'info' }))
  } else if (modo === 'del7') {
    items.push(badge('hb', 0, 0, 'arranca:', 'i = 7 (MSB)', { dy: -66, tone: 'accent' }))
  } else if (modo === 'desplazar') {
    items.push(arc('sh', { x: 0, y: 0, z: 1 }, { x: 0, y: 3.6, z: 1 }, 'octet >> 7', { tone: 'accent', lift: 44 }))
  } else if (modo === 'mascara') {
    items.push(arc('mk', { x: 0, y: 0, z: 1 }, { x: 0, y: 3.6, z: 1 }, '& 1 → 0', { tone: 'ok', lift: 44 }))
  } else if (modo === 'acaracter') {
    items.push(arc('ch', { x: 6, y: 0, z: 1 }, { x: 6, y: 3.6, z: 1 }, "1 + '0' = '1'", { tone: 'ok', lift: 46 }))
  } else {
    items.push(badge('hb', 3.5, 0, 'salida:', `"${out}" ✓`, { dy: -66, tone: 'ok' }))
  }

  return items
}

export default {
  titulo: 'print_bits',
  idea: 'Imprimir los ocho bits de un byte, del más significativo al menos, siempre ocho.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'unsigned char: exactamente 8 bits',
      cuerpo: 'El tipo no es casual. Un unsigned char ocupa un byte y nada más, así que la respuesta siempre tiene ocho caracteres: no hay que calcular cuántos.',
      lineas: [3, 4, 20, 22],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Los ocho bits del número recibido.',
    },
    {
      tag: 'DEL 7 AL 0',
      titulo: 'El bucle va hacia atrás',
      cuerpo: 'Se imprime de izquierda a derecha, y la izquierda es el bit más significativo: el 7. De ahí que i empiece en 7 y baje, al contrario que casi todos los bucles.',
      lineas: [5, 8, 9],
      en: { linea: 8 },
      escena: esc('del7'),
      pie: 'El cursor en el bit más significativo.',
    },
    {
      tag: 'DESPLAZAR',
      titulo: 'octet >> i baja el bit que interesa',
      cuerpo: 'Desplazar i posiciones a la derecha deja el bit número i en la posición cero. Es la forma de traer cualquier bit al sitio donde se puede leer.',
      lineas: [11],
      en: { linea: 11, vez: 1 },
      escena: esc('desplazar'),
      pie: 'El byte, antes de desplazarlo.',
    },
    {
      tag: 'LA MÁSCARA',
      titulo: 'Y el & 1 borra todo lo demás',
      cuerpo: 'Tras el desplazamiento quedan bits por encima que no interesan. El and con 1 los apaga todos y deja solo el de abajo: un 0 o un 1 limpio.',
      lineas: [11],
      en: { linea: 12, vez: 1 },
      escena: esc('mascara'),
      pie: 'El carácter que se va a escribir.',
    },
    {
      tag: 'A CARÁCTER',
      titulo: "'0' + bit, no el bit a secas",
      cuerpo: 'El bit vale 0 o 1, que son caracteres de control invisibles. Sumarles «0» los convierte en los dígitos 48 y 49, que es lo que hay que mandar a la salida.',
      aviso: 'Escribir el bit sin sumar «0» manda bytes 0 y 1 a la terminal: no se ve nada y la Moulinette falla sin que parezca que falte código.',
      lineas: [11, 12],
      en: { linea: 11, vez: 7 },
      escena: esc('acaracter'),
      pie: 'El séptimo bit, ya convertido.',
    },
    {
      tag: 'SIEMPRE OCHO',
      titulo: 'Los ceros de delante también se imprimen',
      cuerpo: 'El 2 sale «00000010». El bucle no busca el primer bit encendido: recorre los ocho sin excepción, y eso es justo lo que pide el enunciado.',
      lineas: [13, 14],
      en: { linea: 13, vez: 8 },
      escena: esc('ocho'),
      pie: 'El último bit, ya escrito.',
    },
  ],
}
