import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["Hello"]' && recorrido.stdout.trim() === 'hELLO'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'Hello')
  const out = String(rec?.stdout ?? 'hELLO').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      hud: { label: 'ASCII:', value: 'MAYÚS ±32 minús', tone: 'info' },
    })
  }
  if (modo === 'copia') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'copia:', value: "c = 'H' (72)", tone: 'warn' },
    })
  }
  if (modo === 'bajar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: '+32 ↓',
      arcTone: 'accent',
      hud: { label: 'H → h:', value: '72 + 32 = 104', tone: 'accent' },
    })
  }
  if (modo === 'subir') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      outCursor: 1,
      doneUntil: 2,
      arcText: '-32 ↑',
      arcTone: 'ok',
      hud: { label: 'e → E:', value: '101 - 32 = 69', tone: 'ok' },
    })
  }
  return escenaEntradaSalida(s, out, {
    inCursor: 4,
    outCursor: 4,
    doneUntil: out.length,
    arcText: '-32 ↑',
    arcTone: 'ok',
    hud: { label: 'salida:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'ulstr',
  idea: 'Invertir la caja de cada letra sumando o restando 32, la distancia que las separa en ASCII.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos bloques en la tabla',
      cuerpo: 'Las mayúsculas van de la A (65) a la Z (90), las minúsculas de la a (97) a la z (122). Entre una letra y su pareja hay siempre la misma distancia.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto antes de invertir la caja.',
    },
    {
      tag: 'COPIA',
      titulo: 'El carácter, a una variable',
      cuerpo: 'c = argv[1][i]. Se saca de la cadena para poder compararlo dos veces y modificarlo sin escribir en los argumentos del programa.',
      lineas: [6, 13, 16],
      en: { linea: 16, vez: 1 },
      escena: esc('copia'),
      pie: 'La primera letra, una mayúscula.',
    },
    {
      tag: 'BAJAR',
      titulo: 'H + 32 = h',
      cuerpo: '65 más 32 da 97: la A se convierte en a. Como la distancia es constante para todo el alfabeto, sumar 32 a cualquier mayúscula da su minúscula.',
      lineas: [17, 18],
      en: { linea: 18 },
      escena: esc('bajar'),
      pie: 'La mayúscula convertida.',
    },
    {
      tag: 'SUBIR',
      titulo: 'Y e - 32 = E',
      cuerpo: 'La operación inversa, para la otra rama. 32 es la diferencia que hay entre los dos bloques; también se escribe como «a» - «A», que explica mejor de dónde sale.',
      aviso: 'Las dos ramas tienen que ir en if/else if, no en dos if seguidos: si no, lo que acabas de pasar a minúscula vuelve a subir y nada cambia.',
      lineas: [19, 20],
      en: { linea: 20, vez: 1 },
      escena: esc('subir'),
      pie: 'La minúscula convertida.',
    },
    {
      tag: 'LO DEMÁS',
      titulo: 'Lo que no es letra no se toca',
      cuerpo: 'Sin rango que lo recoja, un número o un espacio sale igual que entró. El write está fuera de los if, así que todos los caracteres salen, tocados o no.',
      lineas: [21, 22, 23],
      en: { linea: 21, vez: 5 },
      escena: esc('fin'),
      pie: 'Última letra escrita.',
    },
  ],
}
