import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["xyz"]' && recorrido.stdout.trim() === 'yza'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'xyz')
  const out = String(rec?.stdout ?? 'yza').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      hud: { label: 'regla:', value: 'c + 1 (z→a)', tone: 'info' },
    })
  }
  if (modo === 'copia') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'copia:', value: "c = 'x' (120)", tone: 'warn' },
    })
  }
  if (modo === 'sumar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: '+1 (121)',
      arcTone: 'ok',
    })
  }
  if (modo === 'vuelta') {
    return escenaEntradaSalida(s, out, {
      inCursor: 2,
      outCursor: 2,
      doneUntil: 3,
      arcText: 'z → a',
      arcTone: 'warn',
      hud: { label: 'borde:', value: "'z' salta a 'a'", tone: 'warn' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: () => 'ok',
    hud: { label: 'salida:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'rotone',
  idea: 'Sumar uno a cada letra, con el salto de la z a la a resuelto aparte.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Las letras son números',
      cuerpo: 'En C un char es un entero pequeño. «x» vale 120, «y» vale 121: están pegadas en la tabla ASCII. Por eso «la letra siguiente» se escribe sumando uno.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto de entrada, letra por letra.',
    },
    {
      tag: 'COPIA',
      titulo: 'Se trabaja sobre una copia',
      cuerpo: 'c = argv[1][i] saca el carácter a una variable aparte. Modificar argv directamente funcionaría, pero ensucia los argumentos del programa y no hace falta.',
      lineas: [6, 13, 16],
      en: { linea: 16, vez: 1 },
      escena: esc('copia'),
      pie: 'El carácter en curso, fuera de la cadena.',
    },
    {
      tag: 'SUMAR',
      titulo: 'c + 1 y ya está',
      cuerpo: 'Para todo lo que va de la a a la y, y de la A a la Y, rotar es sumar uno. Una línea. El rango excluye la z a propósito: ese caso se trata antes.',
      lineas: [21, 22],
      en: { linea: 22, vez: 1 },
      escena: esc('sumar'),
      pie: 'La letra avanzada una posición.',
    },
    {
      tag: 'LA VUELTA',
      titulo: 'La z no suma: salta',
      cuerpo: 'z + 1 daría «{», que es el carácter siguiente en ASCII pero no es una letra. El alfabeto no es circular en la tabla; hay que cerrar el círculo a mano.',
      aviso: 'Y hay que hacerlo dos veces: minúscula y mayúscula son dos bloques distintos de la tabla. Olvidar la Z es media solución.',
      lineas: [17, 18, 19, 20],
      en: { linea: 18 },
      escena: esc('vuelta'),
      pie: 'El salto del final del alfabeto al principio.',
    },
    {
      tag: 'LO DEMÁS',
      titulo: 'Lo que no es letra pasa intacto',
      cuerpo: 'El write está fuera de los if, así que siempre escribe. Un espacio o un número no entran en ninguna rama y salen tal como entraron, que es lo que se pide.',
      lineas: [23, 24, 25],
      en: { linea: 23, vez: 3 },
      escena: esc('fin'),
      pie: 'El último carácter, ya rotado.',
    },
  ],
}
