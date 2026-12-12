/* La rejilla NO viene de la traza, y no puede venir: el instrumentador guarda
   `zone` y `tab` como dirección (`0xa2`), nunca su contenido. Pero el dato
   existe y está a la vista del alumno —es el literal `char *zone[]` de las
   líneas 76 a 80, en el mismo panel de código, dos dedos a la izquierda del
   dibujo— y la salida real del programa está en `stdout`. Son esas dos cosas
   las que se dibujan aquí, y cada compás dice de dónde sale la suya.

   Sin esto, los seis compases dibujaban un contador `i` de una cifra, porque
   es lo único que `fill` y sus vecinas dejan en la traza. */
import { arc, badge, grid2d, callout } from '../../components/iso/scenes.js'

/* LAS LLAMADAS IBAN HACIA ARRIBA, QUE EN UNA REJILLA ES IR POR ENCIMA DE OTRAS
   CELDAS. Con `dy: -64` la pastilla aterrizaba sobre los dígitos de las filas
   de arriba y se leían los dos textos superpuestos. En isométrico el punto de
   partida {7,4} es justo el vértice de abajo del rombo, así que DEBAJO de él
   no hay nada: ahí van. Lo detectó `legible.mjs` midiendo cajas de texto en
   los 329 compases; a ojo se me había pasado tres veces. */

/** El literal del código, líneas 76-80. */
const ZONA = ['11111111', '10001001', '10010001', '10110001', '11100001']
/** La salida del programa, tal cual: el segundo bloque de `stdout`. */
const RELLENA = ['FFFFFFFF', 'F000F00F', 'F00F000F', 'F0FF000F', 'FFF0000F']
/** `t_point begin = {7, 4}` — línea 74. x es la columna, y la fila. */
const BX = 7
const BY = 4

/** La rejilla, con tonos semánticos: 'F' en ok, '0' en ghost (muro), y `marca` destacada. */
const rejilla = (filas, marca = null, extras = []) => [
  ...grid2d(filas, {
    toneOf: (ch, x, y) => {
      if (marca) {
        const res = marca(ch, x, y)
        if (typeof res === 'string') return res
        if (res) return ch === 'F' ? 'ok' : 'accent'
      }
      if (ch === 'F') return 'ok'
      return ch === '0' ? 'ghost' : 'base'
    },
  }),
  ...extras,
]

/**
 * Que lo dibujado siga siendo lo que hace el programa.
 *
 * Tres cosas, y ninguna es «lo leí y me cuadra»: que `ZONA` sea el literal del
 * código, que `RELLENA` sea la salida de verdad, y que rellenar `ZONA` desde
 * `begin` por el mismo criterio del ejercicio dé exactamente `RELLENA`. Esto
 * último es lo que impide que el dibujo del último compás sea una suposición.
 */
export const verificar = (recorrido) => {
  const literal = String(recorrido.fuente)
    .split('\n')
    .map((l) => (l.match(/"([01]+)"/) || [])[1])
    .filter(Boolean)
  if (literal.join() !== ZONA.join()) return false

  const bloques = String(recorrido.stdout).trim().split(/\n\s*\n/)
  if (bloques.length < 2 || bloques[1].split('\n').join() !== RELLENA.join()) return false

  const tab = ZONA.map((f) => f.split(''))
  const color = tab[BY][BX]
  const rellenar = (x, y) => {
    if (y < 0 || y >= tab.length || x < 0 || x >= tab[0].length || tab[y][x] !== color) return
    tab[y][x] = 'F'
    rellenar(x - 1, y); rellenar(x + 1, y); rellenar(x, y - 1); rellenar(x, y + 1)
  }
  rellenar(BX, BY)
  return tab.map((f) => f.join('')).join() === RELLENA.join()
}

export default {
  titulo: 'flood_fill',
  idea: 'Marcar la celda y llamarse a sí misma en las cuatro vecinas: la marca es lo que hace parar.',
  compases: [
    {
      tag: 'EL MAPA',
      titulo: 'char *zone[] es un array de cadenas',
      cuerpo: 'Cinco filas de ocho caracteres. No es una matriz de verdad: son cinco punteros, cada uno a una cadena. Por eso se indexa en dos pasos, tab[y][x].',
      lineas: [75, 76, 77, 78, 79, 80, 81],
      en: { linea: 81 },
      escena: () => rejilla(ZONA, null, [
        badge('map', 0, 0, 'size', '8 × 5 (0 = muro)', { tone: 'info' }),
      ]),
      pie: 'La rejilla del literal del código, tal cual.',
    },
    {
      tag: 'EL PUNTO',
      titulo: 'Y el color se lee de donde se empieza',
      cuerpo: 'flood_fill no recibe qué color rellenar. Lo saca de la celda de partida, begin = {7, 4}: fila 4, columna 7. Ahí hay un 1, así que to_fill vale 1.',
      aviso: 'Si la celda de partida ya fuera F, la primera comprobación fallaría y no se rellenaría nada. No es un error: es el caso de rellenar algo ya relleno.',
      // Sin la 74: `begin` ya está en el panel de datos, y pedirla obligaba al
      // panel a abarcar 56 líneas para enseñar tres.
      lineas: [19, 20, 21],
      en: { linea: 20 },
      escena: () => rejilla(ZONA, (ch, x, y) => x === BX && y === BY, [
        callout('inicio', BX, BY, "begin {7,4} → to_fill = '1'", { dy: 64, dx: -30 }),
        badge('seed', 0, 0, 'to_fill', "'1' en {7,4}", { tone: 'info' }),
      ]),
      datos: [
        { label: 'begin', valor: '{ x: 7, y: 4 }' },
        { label: 'tab[4][7]', valor: "'1'" },
        { label: 'to_fill', valor: "'1'" },
      ],
      pie: 'La celda de partida, y el color que sale de ella.',
    },
    {
      tag: 'EL FRENO',
      titulo: 'Primero los bordes, después el contenido',
      cuerpo: 'Desde {7,4} una de las cuatro vecinas es la columna 8, que no existe, y otra es la fila 5, que tampoco. El orden de la condición es lo que evita leerlas.',
      aviso: 'Comprobar tab[cur.y][cur.x] antes de saber que la celda existe compila y lee fuera del mapa. El || corta en cuanto algo es verdad, y eso es lo que lo hace seguro.',
      lineas: [9, 10, 11],
      en: { linea: 8, vez: 1 },
      escena: () => rejilla(
        ZONA,
        (ch, x, y) => {
          if (x === BX && y === BY) return 'accent'
          if ((x === BX - 1 && y === BY) || (x === BX && y === BY - 1)) return 'warn'
          return null
        },
        [
          callout('borde', BX, BY, 'a la derecha, x = 8: fuera', { dy: 64, dx: 10 }),
          badge('guard', 0, 0, 'límites', 'x ∈ [0,7] · y ∈ [0,4]', { tone: 'err' }),
        ]
      ),
      datos: [
        { label: 'size', valor: '{ x: 8, y: 5 }' },
        { label: 'vecinas válidas', valor: '{6,4} y {7,3}' },
        { label: 'vecinas fuera', valor: '{8,4} y {7,5}' },
      ],
      pie: 'Encendidas, la celda y las dos vecinas que sí existen.',
    },
    {
      tag: 'MARCAR ANTES',
      titulo: 'La celda se pinta antes de recursar',
      cuerpo: 'Esta línea es la que hace terminar el algoritmo. Una celda ya marcada deja de valer to_fill, así que la siguiente llamada que llegue a ella se da la vuelta en la condición.',
      aviso: 'Marcar después de las cuatro llamadas provoca recursión infinita: dos celdas vecinas se llamarían la una a la otra para siempre.',
      lineas: [12],
      en: { linea: 12, vez: 1 },
      // El resultado de ejecutar esa línea una vez: la celda de partida pasa a
      // 'F'. No es una suposición, es lo que hace la asignación.
      escena: () => rejilla(
        ZONA.map((f, y) => (y === BY ? f.slice(0, BX) + 'F' + f.slice(BX + 1) : f)),
        (ch) => (ch === 'F' ? 'ok' : null),
        [badge('paint', 0, 0, 'pintada', "tab[4][7] = 'F'", { tone: 'ok' })]
      ),
      datos: [
        { label: 'tab[4][7]', valor: "'1' → 'F'" },
        { label: 'to_fill', valor: "'1'  (sin cambiar)" },
      ],
      pie: 'La misma rejilla después de ejecutar esa única línea.',
    },
    {
      tag: 'LAS CUATRO',
      titulo: 'Izquierda, derecha, arriba y abajo',
      cuerpo: 'Cuatro llamadas, una por vecina. Cada una repite todo el proceso, y la que caiga en un 0, en una F o fuera del mapa se da la vuelta sin tocar nada.',
      lineas: [13, 14, 15, 16],
      en: { linea: 13, vez: 1 },
      escena: () => rejilla(
        ZONA.map((f, y) => (y === BY ? f.slice(0, BX) + 'F' + f.slice(BX + 1) : f)),
        (ch, x, y) => {
          if (ch === 'F') return 'ok'
          if ((x === BX - 1 && y === BY) || (x === BX && y === BY - 1)) return 'warn'
          return null
        },
        [
          callout('cuatro', BX - 1, BY, 'las dos que están dentro', { dy: 72, dx: -40 }),
          arc('n_left', { x: BX, y: BY }, { x: BX - 1, y: BY }, '', { tone: 'warn', lift: 34 }),
          arc('n_up', { x: BX, y: BY }, { x: BX, y: BY - 1 }, '', { tone: 'ok', lift: 34 }),
          badge('dirs', 0, 0, '4 vecinas', '← → ↑ ↓ (sin diagonal)', { tone: 'info' }),
        ]
      ),
      pie: 'Desde la celda marcada, a las vecinas que existen.',
    },
    {
      tag: 'EL RESULTADO',
      titulo: 'Toda la zona conexa, y solo ella',
      cuerpo: 'En este mapa todos los unos están conectados entre sí por la fila de arriba, así que todos acaban en F. Los ceros no se tocan: el relleno nunca cruza por una celda distinta de to_fill.',
      aviso: 'El relleno solo se mueve en cuatro direcciones. Dos celdas que únicamente se tocan en diagonal NO están conectadas, aunque en el dibujo parezcan pegadas: por ahí no pasa.',
      lineas: [88, 89],
      en: { linea: 91 },
      escena: () => rejilla(RELLENA, (ch) => (ch === 'F' ? 'ok' : null), [
        badge('done', 0, 0, 'resultado', 'toda la zona conexa = F', { tone: 'ok' }),
      ]),
      pie: 'La salida real del programa, segundo bloque.',
    },
  ],
}
