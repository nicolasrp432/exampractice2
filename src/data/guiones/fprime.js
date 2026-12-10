import { arc, badge, callout, charRow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["12"]' && recorrido.stdout.trim() === '2*2*3'

const esc = (modo) => () => {
  const items = []
  if (modo === 'entrada') {
    items.push({ key: 'n', x: 0, y: 0, h: 3, label: '12', sub: 'n', tone: 'info', hatch: true })
    items.push(badge('hf', 2, 0, 'meta:', '12 = 2 * 2 * 3', { dy: -82, tone: 'info' }))
    return items
  }
  if (modo === 'desde2') {
    items.push({ key: 'n', x: 0, y: 0, h: 3, label: '12', sub: 'n', tone: 'base' })
    items.push({ key: 'd', x: 3, y: 0, h: 1, label: '2', sub: 'divisor d', tone: 'accent', hatch: true })
    items.push(arc('t1', { x: 0, y: 0, z: 3 }, { x: 3, y: 0, z: 1 }, '12 % 2 == 0 ✓', { tone: 'ok', lift: 42 }))
    return items
  }
  if (modo === 'vaciar') {
    items.push({ key: 'n', x: 0, y: 0, h: 2, label: '6', sub: '12 / 2 = 6', tone: 'warn', hatch: true })
    items.push({ key: 'd', x: 3, y: 0, h: 1, label: '2', sub: 'repite d=2', tone: 'accent' })
    items.push(...charRow('2*2*3', { y: 3, prefix: 'o', terminator: false, toneOf: (_c, k) => (k === 0 ? 'ok' : 'ghost') }))
    items.push(arc('e1', { x: 3, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'imprime 2', { tone: 'ok', lift: 42 }))
    return items
  }
  if (modo === 'bandera') {
    items.push({ key: 'n', x: 0, y: 0, h: 2, label: '6', sub: '6 / 2 = 3', tone: 'warn' })
    items.push({ key: 'd', x: 3, y: 0, h: 1, label: '2', sub: 'd = 2', tone: 'accent', hatch: true })
    items.push(...charRow('2*2*3', { y: 3, prefix: 'o', terminator: false, toneOf: (_c, k) => (k <= 2 ? (k === 1 ? 'warn' : 'ok') : 'ghost') }))
    items.push(badge('hf', 4.5, 0, 'first = 0 →', "escribe '*'", { dy: -66, tone: 'warn' }))
    items.push(arc('e2', { x: 3, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, '*2', { tone: 'accent', lift: 42 }))
    return items
  }
  if (modo === 'raiz') {
    items.push({ key: 'n', x: 0, y: 0, h: 1, label: '3', sub: 'sobra n=3', tone: 'accent', hatch: true })
    items.push({ key: 'd', x: 3, y: 0, h: 1, label: '3', sub: '3² > 3 → fin while', tone: 'ghost' })
    items.push(...charRow('2*2*3', { y: 3, prefix: 'o', terminator: false, toneOf: (_c, k) => (k <= 2 ? 'ok' : 'ghost') }))
    items.push(badge('hf', 2.5, 0, 'd*d > n:', 'sale del bucle', { dy: -66, tone: 'warn' }))
    return items
  }
  items.push({ key: 'n', x: 0, y: 0, h: 1, label: '3', sub: 'n > 1 (primo!)', tone: 'ok', hatch: true })
  items.push(...charRow('2*2*3', { y: 3, prefix: 'o', terminator: false, toneOf: () => 'ok' }))
  items.push(arc('e3', { x: 0, y: 0, z: 1 }, { x: 4, y: 3, z: 1 }, '*3 (último)', { tone: 'ok', lift: 44 }))
  items.push(callout('lo', 6.5, 3, '2*2*3 ✓', { dx: 14, dy: -10, tone: 'ok' }))
  return items
}

export default {
  titulo: 'fprime',
  idea: 'Descomponer en factores primos dividiendo desde el 2, y separar con asteriscos sin dejar uno colgando.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Validar, y dos casos aparte',
      cuerpo: 'Se convierte el argumento a mano y se comprueba que no sobró nada. El 1 tiene su propia salida porque no tiene factores: se imprime «1» y se termina.',
      aviso: 'Sin el if de n == 1, el bucle no entra nunca y el programa imprime solo el salto de línea. El enunciado pide «1».',
      lineas: [27, 28, 29, 34, 35, 36],
      en: { linea: 28, vez: 1 },
      escena: esc('entrada'),
      pie: 'El número, en construcción.',
    },
    {
      tag: 'DESDE EL 2',
      titulo: 'El divisor arranca en 2 y sube',
      cuerpo: 'No hay que comprobar si d es primo: al llegar a él, todos los factores menores ya se han extraído, así que si divide es porque es primo.',
      lineas: [39, 40, 41],
      en: { linea: 39 },
      escena: esc('desde2'),
      pie: 'El divisor y el número de partida.',
    },
    {
      tag: 'VACIAR',
      titulo: 'El while de dentro repite el mismo divisor',
      cuerpo: '12 entre 2 da 6, y 6 entre 2 da 3: el 2 aparece dos veces. Hay dos bucles anidados porque un factor puede repetirse.',
      lineas: [43, 47, 48],
      en: { linea: 48, vez: 1 },
      escena: esc('vaciar'),
      pie: 'El número, tras sacarle el primer 2.',
    },
    {
      tag: 'LA BANDERA',
      titulo: 'first evita el asterisco de delante',
      cuerpo: 'La salida es «2*2*3»: el asterisco va ENTRE factores, no antes del primero. La bandera arranca a uno y se baja tras escribir el primero.',
      lineas: [45, 46, 49],
      en: { linea: 46 },
      escena: esc('bandera'),
      pie: 'Estado al escribir el segundo factor.',
    },
    {
      tag: 'LA RAÍZ',
      titulo: 'd * d <= n, igual que en los primos',
      cuerpo: 'El bucle de fuera solo llega a la raíz. Para 12, con d = 2 el número baja a 3, y 2 * 2 ya pasa de 3: el bucle termina con un 3 sin imprimir.',
      lineas: [41, 51, 52],
      en: { linea: 51 },
      escena: esc('raiz'),
      pie: 'El divisor a punto de pasarse de la raíz.',
    },
    {
      tag: 'EL ÚLTIMO',
      titulo: 'Y lo que queda, si es mayor que 1, es primo',
      cuerpo: 'Ese if final es imprescindible: el 3 que sobra no lo saca ningún bucle. Sin él la salida sería «2*2» y le faltaría un factor.',
      lineas: [53, 55, 56, 57],
      en: { linea: 57 },
      escena: esc('ultimo'),
      pie: 'El resto final, ya imprimiéndose.',
    },
  ],
}
