import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello"]' && recorrido.stdout.trim() === 'hellO'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'hello')
  const out = String(rec?.stdout ?? 'hellO').trim()

  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (_c, k) => (k === 4 ? 'warn' : 'base'),
      hud: { label: 'truco:', value: 'mira str[j + 1]', tone: 'info' },
    })
  }
  if (modo === 'sinbandera') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: "sig='e' → minús",
      arcTone: 'info',
    })
  }
  if (modo === 'mirar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 3,
      outCursor: 3,
      doneUntil: 4,
      inToneOf: (_c, k) => (k === 3 ? 'accent' : k === 4 ? 'warn' : k < 3 ? 'ok' : 'ghost'),
      arcText: "sig='o' → minús",
      arcTone: 'info',
    })
  }
  if (modo === 'subir') {
    return escenaEntradaSalida(s, out, {
      inCursor: 4,
      outCursor: 4,
      doneUntil: 5,
      inToneOf: (_c, k) => (k === 4 ? 'accent' : 'ok'),
      arcText: "sig=\\0 → -32 ↑ O",
      arcTone: 'accent',
      hud: { label: 'última:', value: 'o - 32 = O ✓', tone: 'accent' },
    })
  }
  if (modo === 'bajar') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 5,
      inToneOf: (_c, k) => (k === 4 ? 'accent' : 'ok'),
      hud: { label: 'las demás:', value: 'siempre minús', tone: 'info' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (_c, k) => (k === 4 ? 'warn' : 'ok'),
    hud: { label: 'salida:', value: `"${out}\\n" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'rstr_capitalizer',
  idea: 'La ÚLTIMA letra de cada palabra en mayúscula, mirando el carácter siguiente para saber si es la última.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'La última, no la primera',
      cuerpo: 'Es el espejo de str_capitalizer, y eso cambia la estrategia: la primera letra se sabe por lo que vino ANTES, la última por lo que viene DESPUÉS.',
      lineas: [3, 9, 14, 15],
      en: { linea: 14 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'SIN BANDERA',
      titulo: 'Aquí no hace falta recordar nada',
      cuerpo: 'No hay variable de estado: la decisión se toma mirando hacia delante. Por eso este ejercicio tiene menos variables que su hermano, no más.',
      lineas: [17, 18, 20],
      en: { linea: 20, vez: 1 },
      escena: esc('sinbandera'),
      pie: 'El primer carácter en curso.',
    },
    {
      tag: 'MIRAR DELANTE',
      titulo: 'argv[i][j + 1]: el carácter siguiente',
      cuerpo: 'Si lo que viene detrás es el \\0 o un espacio, esta letra es la última de su palabra. Mirar una posición más allá es legal: el \\0 también es un carácter.',
      aviso: 'Lo que NO es legal es mirar dos más allá sin comprobar el de en medio: si j + 1 es el \\0, lo de j + 2 ya está fuera de la cadena.',
      lineas: [21, 22, 23],
      en: { linea: 20, vez: 4 },
      escena: esc('mirar'),
      pie: 'El cursor en la penúltima letra.',
    },
    {
      tag: 'SUBIR',
      titulo: 'La o final sube a O',
      cuerpo: 'En la quinta vuelta, argv[1][5] es el \\0: la o es la última letra. c -= 32 la convierte y «hello» sale «hellO».',
      lineas: [25, 26],
      en: { linea: 26 },
      escena: esc('subir'),
      pie: 'La última letra, ya en mayúscula.',
    },
    {
      tag: 'BAJAR',
      titulo: 'Y las que no son últimas, a minúscula',
      cuerpo: 'La rama del else baja las mayúsculas que estén en medio de una palabra. En «hello» no se usa, pero con «HELLO» sería lo que deja «hellO».',
      lineas: [28, 29, 30, 31],
      en: { linea: 34, vez: 5 },
      escena: esc('bajar'),
      pie: 'El último carácter, ya escrito.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Un salto de línea por argumento',
      cuerpo: 'Dentro del bucle de fuera, no al final del programa: si hay varios argumentos, cada uno sale en su propia línea.',
      lineas: [36, 37, 38],
      en: { linea: 37 },
      escena: esc('cerrar'),
      pie: 'Estado al cerrar el argumento.',
    },
  ],
}
