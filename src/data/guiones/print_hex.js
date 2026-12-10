import { arc, badge, callout, charRow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["256"]' && recorrido.stdout.trim() === '100'

const esc = (modo) => () => {
  const items = []
  if (modo === 'entrada') {
    items.push(...charRow('256', { y: 0, prefix: 'in', toneOf: () => 'info' }))
    items.push({ key: 'num', x: 5, y: 0, h: 2, label: '256', sub: 'int n', tone: 'accent', hatch: true })
    items.push(arc('a1', { x: 1, y: 0, z: 1 }, { x: 5, y: 0, z: 2 }, 'atoi', { tone: 'accent', lift: 44 }))
    return items
  }
  if (modo === 'tabla') {
    items.push(...charRow('0123456789abcdef', {
      y: 0, prefix: 'hx', terminator: false,
      toneOf: (_c, k) => (k === 0 || k === 1 ? 'warn' : k >= 10 ? 'info' : 'base'),
    }))
    items.push(badge('bh', 7, 0, 'tabla hex:', '0..9 = 0..9 · a..f = 10..15', { dy: -66, tone: 'info' }))
    return items
  }
  if (modo === 'bajar') {
    items.push({ key: 'm0', x: 0, y: 0, h: 3, label: '256', sub: '256 % 16 = 0', tone: 'base' })
    items.push({ key: 'm1', x: 2.5, y: 0, h: 2, label: '16', sub: '16 % 16 = 0', tone: 'warn' })
    items.push({ key: 'm2', x: 5, y: 0, h: 1, label: '1', sub: '1 < 16 (base)', tone: 'accent', hatch: true })
    items.push(arc('d1', { x: 0, y: 0, z: 3 }, { x: 2.5, y: 0, z: 2 }, '÷ 16', { tone: 'warn', lift: 38 }))
    items.push(arc('d2', { x: 2.5, y: 0, z: 2 }, { x: 5, y: 0, z: 1 }, '÷ 16', { tone: 'accent', lift: 38 }))
    return items
  }
  if (modo === 'corte') {
    items.push({ key: 'm0', x: 0, y: 0, h: 3, label: '256', sub: 'espera', tone: 'ghost' })
    items.push({ key: 'm1', x: 2.5, y: 0, h: 2, label: '16', sub: 'espera', tone: 'ghost' })
    items.push({ key: 'm2', x: 5, y: 0, h: 1, label: '1', sub: 'write hex[1]', tone: 'ok', hatch: true })
    items.push(...charRow('100', { y: 3, prefix: 'o', terminator: false, toneOf: (_c, k) => (k === 0 ? 'ok' : 'ghost') }))
    items.push(arc('e0', { x: 5, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, "1º → '1'", { tone: 'ok', lift: 44 }))
    return items
  }
  if (modo === 'subir') {
    items.push({ key: 'm0', x: 0, y: 0, h: 3, label: '256', sub: '%16 = 0', tone: 'base' })
    items.push({ key: 'm1', x: 2.5, y: 0, h: 2, label: '16', sub: '%16 = 0', tone: 'accent', hatch: true })
    items.push({ key: 'm2', x: 5, y: 0, h: 1, label: '1', sub: 'hecho', tone: 'ok' })
    items.push(...charRow('100', { y: 3, prefix: 'o', terminator: false, toneOf: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'accent' : 'ghost') }))
    items.push(arc('e1', { x: 2.5, y: 0, z: 2 }, { x: 1, y: 3, z: 1 }, "2º → '0'", { tone: 'accent', lift: 42 }))
    return items
  }
  items.push({ key: 'm0', x: 0, y: 0, h: 3, label: '256', sub: '%16 = 0', tone: 'ok' })
  items.push({ key: 'm1', x: 2.5, y: 0, h: 2, label: '16', sub: '%16 = 0', tone: 'ok' })
  items.push({ key: 'm2', x: 5, y: 0, h: 1, label: '1', sub: '%16 = 1', tone: 'ok' })
  items.push(...charRow('100', { y: 3, prefix: 'o', terminator: false, toneOf: () => 'ok' }))
  items.push(callout('lout', 4.3, 3, '0x100 ✓', { dx: 14, dy: -10, tone: 'ok' }))
  return items
}

export default {
  titulo: 'print_hex',
  idea: 'Pasar un número a hexadecimal dividiendo entre 16, con la recursión poniendo los dígitos en orden.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Base 10 fuera, base 16 dentro',
      cuerpo: 'El argumento llega como texto decimal: «256». Primero se convierte a número con la acumulación de siempre, y luego se escribe en otra base.',
      lineas: [12, 22, 23, 24, 25],
      en: { linea: 25, vez: 1 },
      escena: esc('entrada'),
      pie: 'El número, en construcción.',
    },
    {
      tag: 'LA TABLA',
      titulo: 'Los dígitos, en una cadena',
      cuerpo: 'En base 16 hay dieciséis dígitos y seis son letras. Tenerlos en una cadena convierte «el dígito número 10» en hex[10], sin un solo if.',
      lineas: [3, 5],
      en: { linea: 5, vez: 1 },
      escena: esc('tabla'),
      pie: 'La tabla de dígitos y el número de partida.',
    },
    {
      tag: 'BAJAR',
      titulo: 'La llamada va antes de escribir',
      cuerpo: '256 es ≥ 16, así que se llama con 256 / 16 = 16, que vuelve a llamar con 1. Tres marcos de pila abiertos y todavía no se ha escrito nada.',
      lineas: [7, 8],
      en: { linea: 5, vez: 3 },
      escena: esc('bajar'),
      pie: 'El marco más profundo: el número ya cabe en un dígito.',
    },
    {
      tag: 'EL CORTE',
      titulo: 'n < 16: aquí se escribe y se vuelve',
      cuerpo: 'En el marco más profundo n vale 1, el if no entra y se escribe hex[1]. Ese es el caso base, y el primer carácter que sale es el más significativo.',
      lineas: [7, 9],
      en: { linea: 9, vez: 1 },
      escena: esc('corte'),
      pie: 'El dígito más alto, ya escrito.',
    },
    {
      tag: 'SUBIR',
      titulo: 'Y al volver, cada marco escribe su resto',
      cuerpo: 'De vuelta en el marco de 16: su resto es 0, así que escribe hex[0]. Luego el de 256 escribe el suyo, también 0. Sale «100», en orden.',
      aviso: 'Poner el write ANTES de la llamada imprime el número del revés. Es el error del ejercicio y cuesta verlo, porque la salida parece plausible.',
      lineas: [8, 9],
      en: { linea: 8, vez: 1 },
      escena: esc('subir'),
      pie: 'El marco intermedio, al volver de su llamada.',
    },
    {
      tag: 'SALIDA',
      titulo: 'Tres dígitos sin guardar ninguno',
      cuerpo: '256 son 0x100. La pila ha hecho de almacén: cada marco se acordaba de su resto mientras los de dentro trabajaban.',
      lineas: [26, 27],
      en: { linea: 27 },
      escena: esc('salida'),
      pie: 'Estado final en main.',
    },
  ],
}
