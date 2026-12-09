/* El ejercicio evita buscar múltiplos: usa la identidad a / mcd(a,b) * b. Por
   eso la escena por defecto es la identidad, pieza a pieza, y no una escalera
   de múltiplos: dibujar la búsqueda que el código NO hace sería enseñar el
   algoritmo equivocado.

   La escalera aparece una sola vez, en el último compás, que es donde el texto
   afirma que 12 es el primer número que contiene al 4 y al 6. Ahí sí hace
   falta: es la única forma de ver que la identidad y la búsqueda dan lo mismo.

   Dentro de gcd la escena cambia: lo que importa ahí es el paso de Euclides. */

import { escenaEuclides } from './_lib/euclides.js'

const A = 4
const B = 6

const dato = (paso, nombre) => {
  const v = (paso?.variables || []).find((x) => x.name === nombre)
  return v === undefined ? null : Number(v.value)
}

const mcd = (x, y) => {
  while (y) {
    const t = y
    y = x % y
    x = t
  }
  return x
}

/* Dentro de gcd: el mismo Euclides de pgcd, misma escena (ver `_lib/`). */
const euclides = escenaEuclides({ rescate: 7, resto: 8, giro: 9, retorno: 11 })

/** La identidad, pieza a pieza. Antes de la llamada el mcd todavía no existe. */
const identidad = (paso) => {
  const a = dato(paso, 'a') ?? A
  const b = dato(paso, 'b') ?? B
  const linea = paso?.line ?? 0
  const sabido = (paso?.functionName || 'main') === 'main' || linea >= 18
  const items = [
    { key: 'a', x: 0, y: 0, h: 2, label: String(a), sub: 'a', tone: 'base' },
    { key: 'b', x: 2, y: 0, h: 2, label: String(b), sub: 'b', tone: 'base' },
  ]
  if (!sabido || a === 0 || b === 0) {
    items.push({ key: 'inc', x: 4, y: 0, h: 1, label: '?', sub: 'gcd(a, b) por calcular', tone: 'ghost' })
    items.push({ key: 'mcm', x: 6, y: 0, h: 1, label: '?', sub: 'mcm', tone: 'ghost' })
    return items
  }
  const g = mcd(a, b)
  items.push({ key: 'g', x: 4, y: 0, h: 1, label: String(g), sub: 'gcd(a, b)', tone: 'base' })
  items.push({ key: 'q', x: 6, y: 0, h: 1, label: String(a / g), sub: `a / gcd`, tone: 'base' })
  items.push({
    key: 'mcm', x: 8, y: 0, h: 2, label: String((a / g) * b),
    sub: '× b = mcm', tone: 'accent', hatch: true,
  })
  return items
}

/** La escalera: por qué el resultado es el PRIMER múltiplo común. */
const escalera = (paso) => {
  const a = dato(paso, 'a') ?? A
  const b = dato(paso, 'b') ?? B
  if (a === 0 || b === 0) return identidad(paso)
  const fin = (a / mcd(a, b)) * b
  const items = []
  for (let n = 1; n <= fin; n++) {
    const da = n % a === 0
    const db = n % b === 0
    items.push({
      key: `n${n}`, x: n - 1, y: 0, h: da && db ? 2 : 1,
      label: String(n),
      sub: da && db ? 'los dos' : da ? `×${a}` : db ? `×${b}` : '',
      tone: da && db ? 'accent' : da || db ? 'base' : 'ghost',
      hatch: da && db,
    })
  }
  return items
}

/* El caso que el `if` evita no ocurre en la traza —no se puede trazar un
   programa que muere—, así que este compás dibuja la hipótesis y la marca como
   tal. Es la única escena del proyecto que no sale de los datos: vale la pena
   porque el compás habla precisamente de lo que NO pasa. */
const elCero = () => [
  { key: 'a', x: 0, y: 0, h: 2, label: '0', sub: 'si a fuera 0', tone: 'ghost' },
  { key: 'b', x: 2, y: 0, h: 2, label: '0', sub: 'b', tone: 'ghost' },
  { key: 'g', x: 4, y: 0, h: 1, label: '0', sub: 'gcd(0, 0) = 0', tone: 'base' },
  { key: 'boom', x: 6, y: 0, h: 2, label: 'a / 0', sub: 'el programa muere aquí', tone: 'accent', hatch: true },
]

const escena = (paso) => {
  const fn = paso?.functionName || 'main'
  if (fn === 'gcd') return euclides(paso)
  if (fn === 'main') return escalera(paso)
  return identidad(paso)
}

export const verificar = (recorrido) => {
  if (JSON.stringify(recorrido.args) !== JSON.stringify([String(A), String(B)])) return false
  return recorrido.stdout.trim() === String((A / mcd(A, B)) * B)
}

export default {
  titulo: 'lcm',
  idea: 'El mínimo común múltiplo sale del máximo común divisor: a / gcd * b.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'No hace falta buscar múltiplos',
      cuerpo: 'Ir probando 6, 12, 18... funcionaría, pero hay una identidad: el producto de los dos dividido por su máximo común divisor. Así que el problema es el otro.',
      lineas: [14, 15],
      en: { linea: 15 },
      escena,
      pie: 'Los dos números de partida.',
    },
    {
      tag: 'EL CERO',
      titulo: 'Con un cero no hay múltiplo común',
      cuerpo: 'El if de arriba no es solo corrección matemática: sin él, gcd(0,0) devuelve 0 y la división de abajo revienta el programa con una excepción.',
      lineas: [16, 17],
      en: { linea: 18 },
      escena: elCero,
      pie: 'Estado antes de llamar al divisor.',
    },
    {
      tag: 'EL ORDEN',
      titulo: 'a / gcd * b, no a * b / gcd',
      cuerpo: 'Dividir primero da el mismo resultado y evita que el producto se desborde. Con unsigned int, a * b puede pasarse del límite antes de dividir.',
      aviso: 'Ese cambio de orden es gratis y es la diferencia entre una función correcta y una que falla con números grandes.',
      lineas: [18],
      en: { linea: 18 },
      escena,
      pie: 'Los dos operandos, antes de llamar al divisor.',
    },
    {
      tag: 'EUCLIDES',
      titulo: 'Y el divisor sale de tres vueltas',
      cuerpo: 'La función auxiliar es el mismo Euclides de pgcd: tmp rescata b, b pasa a ser el resto y a recibe el b anterior. Para 4 y 6 el resultado es 2.',
      lineas: [1, 5, 7, 8, 9],
      en: { linea: 7, vez: 1 },
      escena,
      pie: 'El marco de Euclides, primera vuelta.',
    },
    {
      tag: 'BAJANDO',
      titulo: 'Hasta que el resto es cero',
      cuerpo: '(4,6) pasa a (6,4), luego a (4,2) y por último 4 % 2 da 0. El while se corta y a vale 2: el máximo común divisor.',
      lineas: [5, 8, 10],
      en: { linea: 8, vez: 3 },
      escena,
      pie: 'La última vuelta de Euclides.',
    },
    {
      tag: 'RESULTADO',
      titulo: '4 / 2 * 6 = 12',
      cuerpo: 'Y 12 es el primer número que contiene al 4 y al 6. Una identidad de dos líneas sustituye a una búsqueda que podría no terminar nunca.',
      lineas: [29],
      en: { linea: 29 },
      escena,
      pie: 'El resultado, de vuelta en main.',
    },
  ],
}
