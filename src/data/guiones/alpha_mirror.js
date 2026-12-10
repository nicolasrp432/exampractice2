import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["Hello"]' && recorrido.stdout.trim() === 'Svool'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'Hello')
  const out = String(rec?.stdout ?? 'Svool').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      hud: { label: 'espejo:', value: 'a ↔ z · A ↔ Z', tone: 'info' },
    })
  }
  if (modo === 'copia') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'letra:', value: "H = 'A' + 7", tone: 'warn' },
    })
  }
  if (modo === 'espejo') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: "'Z'-7 → S",
      arcTone: 'accent',
    })
  }
  if (modo === 'minus') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      outCursor: 1,
      doneUntil: 2,
      arcText: "'z'-4 → v",
      arcTone: 'ok',
    })
  }
  return escenaEntradaSalida(s, out, {
    inCursor: 4,
    outCursor: 4,
    doneUntil: out.length,
    arcText: "'z'-14 → l",
    arcTone: 'ok',
    hud: { label: 'reflejo:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'alpha_mirror',
  idea: 'Reflejar cada letra en el alfabeto: la a pasa a ser z, la b y, y así hasta el centro.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un espejo al final del alfabeto',
      cuerpo: 'a↔z, b↔y, c↔x. Lo que está a una posición del principio acaba a una posición del final. No es rotar: es dar la vuelta a la distancia.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto antes de reflejarlo.',
    },
    {
      tag: 'COPIA',
      titulo: 'Letra a letra, en una variable',
      cuerpo: 'c = argv[1][i] saca el carácter para poder compararlo y modificarlo. La H es mayúscula, así que entrará por la segunda rama.',
      lineas: [13, 16],
      en: { linea: 16, vez: 1 },
      escena: esc('copia'),
      pie: 'La primera letra, aún sin reflejar.',
    },
    {
      tag: 'EL ESPEJO',
      titulo: "'Z' - (c - 'A')",
      cuerpo: "c - 'A' dice cuánto se aleja la letra del principio: la H son 7. Restárselo a la Z da la letra que está a 7 del final, la S. Una línea, el ejercicio entero.",
      lineas: [19, 20],
      en: { linea: 20 },
      escena: esc('espejo'),
      pie: 'La H reflejada en la S.',
    },
    {
      tag: 'MINÚSCULAS',
      titulo: 'La misma cuenta, otra pareja de topes',
      cuerpo: "Para las minúsculas son 'a' y 'z'. La e son 4 desde el principio, así que sale la v, que son 4 desde el final. La fórmula no cambia, solo los extremos.",
      aviso: 'Mezclar los topes —restar «a» a una mayúscula, o reflejar en la Z una minúscula— da caracteres de fuera del alfabeto. Son dos bloques distintos de la tabla ASCII.',
      lineas: [17, 18],
      en: { linea: 18, vez: 1 },
      escena: esc('minus'),
      pie: 'La e reflejada en la v.',
    },
    {
      tag: 'LO DEMÁS',
      titulo: 'Lo que no es letra sale intacto',
      cuerpo: 'El write está fuera de los if, así que todos los caracteres se escriben. Un espacio o un signo no entra en ninguna rama y pasa sin tocarse.',
      lineas: [21, 22, 24],
      en: { linea: 21, vez: 5 },
      escena: esc('fin'),
      pie: 'Última letra escrita.',
    },
  ],
}
