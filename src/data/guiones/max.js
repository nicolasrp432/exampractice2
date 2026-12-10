import { escenaBarras } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["3","7","2"]' && recorrido.stdout.trim() === '7'

const nums = (rec) => (rec?.args || ['3', '7', '2']).map(Number)

const esc = (modo) => (_paso, rec) => {
  const tab = nums(rec)
  const peak = Math.max(...tab)
  if (modo === 'entrada') {
    return escenaBarras(tab, { peak, label: 'tab', hud: { label: 'len =', value: tab.length, tone: 'info' } })
  }
  if (modo === 'len') {
    return escenaBarras(tab, { peak, label: 'tab', hud: { label: 'if (len==0)', value: 'return 0', tone: 'warn' } })
  }
  if (modo === 'candidato') {
    return escenaBarras(tab, {
      peak,
      label: 'tab',
      toneOf: (_v, k) => (k === 0 ? 'accent' : 'base'),
      cursor: { x: 0, text: 'res = tab[0]', tone: 'accent' },
      hud: { label: 'res =', value: tab[0], tone: 'accent' },
    })
  }
  if (modo === 'desde1') {
    return escenaBarras(tab, {
      peak,
      label: 'tab',
      toneOf: (_v, k) => (k === 0 ? 'warn' : k === 1 ? 'accent' : 'base'),
      cursor: { x: 1, text: 'i = 1', tone: 'accent' },
      hud: { label: 'res =', value: tab[0], tone: 'warn' },
    })
  }
  if (modo === 'comparar') {
    return escenaBarras(tab, {
      peak,
      label: 'tab',
      toneOf: (_v, k) => (k === 1 ? 'ok' : 'base'),
      swapArc: { from: 0, to: 1, text: '7 > 3 ✓', tone: 'ok', bidi: false },
      hud: { label: 'nuevo res =', value: 7, tone: 'ok' },
    })
  }
  return escenaBarras(tab, {
    peak,
    label: 'tab',
    toneOf: (_v, k) => (k === 1 ? 'ok' : 'ghost'),
    hud: { label: 'return', value: '7 ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'max',
  idea: 'El mayor de un array: empezar por el primero y quedarse con el que supere al guardado.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Los argumentos, metidos en un array',
      cuerpo: 'main convierte «3», «7» y «2» y los va dejando en tab. La función no verá el terminal: verá tres enteros seguidos en memoria.',
      lineas: [20, 29, 30],
      en: { linea: 30, vez: 3 },
      escena: esc('entrada'),
      pie: 'Los tres valores ya en el array.',
    },
    {
      tag: 'LA LONGITUD',
      titulo: 'Un array no sabe cuánto mide',
      cuerpo: 'Por eso la firma pide dos cosas: tab, que es una dirección, y len, que es un número. Sin len la función no tiene forma de saber dónde parar.',
      aviso: 'len es unsigned int: no puede ser negativo, pero sí cero. De ahí el if de la primera línea, que el enunciado pide explícitamente.',
      lineas: [1, 6, 7],
      en: { linea: 2 },
      escena: esc('len'),
      pie: 'El marco de la función: una dirección y una cuenta.',
    },
    {
      tag: 'EL CANDIDATO',
      titulo: 'res empieza en tab[0], no en 0',
      cuerpo: 'Arrancar en cero parece inofensivo y es el error mortal del ejercicio: con un array entero de negativos devolvería 0, que no está en el array.',
      aviso: 'Ese es el caso con el que la Moulinette tumba la mayoría de los intentos. El primer elemento siempre es un candidato válido; el cero no.',
      lineas: [4, 8],
      en: { linea: 8 },
      escena: esc('candidato'),
      pie: 'El primer valor, tomado como candidato.',
    },
    {
      tag: 'DESDE EL UNO',
      titulo: 'Y el recorrido empieza en 1',
      cuerpo: 'tab[0] ya está dentro de res, así que compararlo consigo mismo no aporta nada. El bucle arranca en la segunda posición.',
      lineas: [9, 10],
      en: { linea: 9 },
      escena: esc('desde1'),
      pie: 'El cursor en el segundo elemento.',
    },
    {
      tag: 'COMPARAR',
      titulo: '7 supera a 3: cambio de candidato',
      cuerpo: 'Una comparación y una asignación. El 2 que viene después no entrará en el if, así que res se queda con el 7 hasta el final.',
      lineas: [12, 13, 14],
      en: { linea: 13 },
      escena: esc('comparar'),
      pie: 'El nuevo máximo, recién guardado.',
    },
    {
      tag: 'DEVOLVER',
      titulo: 'Un solo recorrido basta',
      cuerpo: 'Al salir del bucle res tiene el mayor. No hace falta ordenar ni recorrer dos veces: una pasada comparando contra el mejor hasta ahora es suficiente.',
      lineas: [16],
      en: { linea: 16 },
      escena: esc('devolver'),
      pie: 'El array y el máximo encontrado.',
    },
  ],
}
