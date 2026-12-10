import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello","l","r"]' && recorrido.stdout.trim() === 'herro'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'hello')
  const search = String((rec?.args || [])[1] ?? 'l')
  const rep = String((rec?.args || [])[2] ?? 'r')
  const out = String(rec?.stdout ?? 'herro').trim()

  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === search ? 'warn' : 'base'),
      hud: { label: 'argc=4:', value: `'${search}' → '${rep}'`, tone: 'info' },
    })
  }
  if (modo === 'validar') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === search ? 'warn' : 'base'),
      hud: { label: '1 char:', value: `search='${search}' ✓`, tone: 'ok' },
    })
  }
  if (modo === 'unchar') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === search ? 'warn' : 'base'),
      hud: { label: 'regla:', value: `'${search}' ⇒ '${rep}'`, tone: 'accent' },
    })
  }
  if (modo === 'sustituir') {
    return escenaEntradaSalida(s, out, {
      inCursor: 2,
      outCursor: 2,
      doneUntil: 3,
      inToneOf: (ch, k) => (k === 2 ? 'accent' : ch === search ? 'warn' : k < 2 ? 'base' : 'ghost'),
      arcText: `${search} → ${rep}`,
      arcTone: 'accent',
    })
  }
  if (modo === 'ono') {
    return escenaEntradaSalida(s, out, {
      inCursor: 4,
      outCursor: 4,
      doneUntil: 5,
      inToneOf: (_ch, k) => (k === 4 ? 'info' : 'base'),
      arcText: 'igual',
      arcTone: 'ok',
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (ch) => (ch === search ? 'warn' : 'ok'),
    hud: { label: 'salida:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'search_and_replace',
  idea: 'Tres argumentos, dos de ellos de un solo carácter, y una sustitución al vuelo sin tocar la cadena.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Tres argumentos, no uno',
      cuerpo: 'La cadena, el carácter a buscar y el de reemplazo. Son tres cosas separadas en la línea de comandos, y el programa tiene que comprobar que están las tres.',
      lineas: [3, 4],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'VALIDAR',
      titulo: 'argv[2][1] != 0: exactamente un carácter',
      cuerpo: 'Esa condición dice «la segunda posición no es el terminador», o sea: hay más de un carácter, y eso es error. Es la comprobación que casi todo el mundo se salta.',
      aviso: 'Si argc no es 4, o si search o replace traen más de un carácter, lo único que se imprime es el salto de línea. Nada más.',
      lineas: [9, 10, 11, 12, 13],
      en: { linea: 15 },
      escena: esc('validar'),
      pie: 'El carácter buscado, ya extraído.',
    },
    {
      tag: 'UN CHAR',
      titulo: 'argv[3][0] es un char, no una cadena',
      cuerpo: 'search y replace se declaran char, no char *. Lo que interesa es el byte, no el puntero: así la comparación de dentro del bucle es un == y no una función.',
      lineas: [5, 6, 16],
      en: { linea: 16 },
      escena: esc('unchar'),
      pie: 'Los dos caracteres de la operación.',
    },
    {
      tag: 'SUSTITUIR',
      titulo: 'Coincide: se escribe el otro',
      cuerpo: 'Cuando argv[1][i] es la l, lo que sale por la salida es replace. La cadena en memoria no se modifica: se decide qué byte mandar, carácter a carácter.',
      lineas: [18, 20, 21],
      en: { linea: 21, vez: 1 },
      escena: esc('sustituir'),
      pie: 'Primera coincidencia, ya sustituida.',
    },
    {
      tag: 'O NO',
      titulo: 'No coincide: se escribe el original',
      cuerpo: 'La otra rama manda el byte tal como estaba. Las dos ramas escriben exactamente un carácter, así que la salida mide lo mismo que la entrada.',
      lineas: [22, 23, 24],
      en: { linea: 23, vez: 3 },
      escena: esc('ono'),
      pie: 'El cursor avanzando por la cadena.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Y el salto de línea al final',
      cuerpo: 'Fuera del bucle, una sola vez. «hello» con l por r sale «herro»: las dos eles sustituidas y el resto intacto.',
      lineas: [26, 27],
      en: { linea: 26 },
      escena: esc('cerrar'),
      pie: 'Estado final.',
    },
  ],
}
