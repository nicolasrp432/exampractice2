import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["CamelCase"]' && recorrido.stdout.trim() === '_camel_case'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'CamelCase')
  const out = String(rec?.stdout ?? '_camel_case').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch >= 'A' && ch <= 'Z' ? 'warn' : 'base'),
      hud: { label: 'MAYÚS →', value: "'_' + minús", tone: 'warn' },
    })
  }
  if (modo === 'guion') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch >= 'A' && ch <= 'Z' ? 'warn' : 'base'),
      hud: { label: 'buffer:', value: "underscore = '_'", tone: 'info' },
    })
  }
  if (modo === 'dos') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: "escribe '_'",
      arcTone: 'warn',
    })
  }
  if (modo === 'letra') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 1,
      doneUntil: 2,
      arcText: 'C + 32 → c',
      arcTone: 'ok',
    })
  }
  if (modo === 'segunda') {
    return escenaEntradaSalida(s, out, {
      inCursor: 5,
      outCursor: 6,
      doneUntil: 7,
      inToneOf: (ch, k) => (k === 5 ? 'accent' : k < 5 ? 'base' : 'ghost'),
      arcText: "'_' + c",
      arcTone: 'accent',
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (ch) => (ch >= 'A' && ch <= 'Z' ? 'warn' : 'ok'),
    hud: { label: '9 → 11:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'camel_to_snake',
  idea: 'Cada mayúscula se convierte en dos caracteres: un guion bajo y su minúscula.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'La salida es más larga que la entrada',
      cuerpo: 'Es lo que distingue este ejercicio de rotone o ulstr: una mayúscula no se sustituye, se desdobla. Nueve caracteres entran y once salen.',
      lineas: [3, 9],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'EL GUION',
      titulo: 'Una variable para poder escribirlo',
      cuerpo: "write necesita una dirección y &'_' no es legal en C: un literal no tiene sitio en memoria. De ahí sale esta variable, que parece de más y no lo es.",
      lineas: [7, 14],
      en: { linea: 14 },
      escena: esc('guion'),
      pie: 'El guion bajo, ya con dirección propia.',
    },
    {
      tag: 'DOS ESCRITURAS',
      titulo: 'Primero el guion',
      cuerpo: 'La C mayúscula abre la rama: se escribe el guion bajo ANTES de la letra. El orden importa, porque lo que se manda a la salida ya no se puede recolocar.',
      lineas: [19, 20, 21],
      en: { linea: 21, vez: 1 },
      escena: esc('dos'),
      pie: 'El guion enviado a la salida.',
    },
    {
      tag: 'Y LA LETRA',
      titulo: 'Después, la minúscula',
      cuerpo: 'c + 32 baja la C a c, los mismos 32 de ulstr. Luego cae al write común de abajo, el que escriben todos los caracteres entren o no en la rama.',
      lineas: [22, 23, 24],
      en: { linea: 22, vez: 1 },
      escena: esc('letra'),
      pie: 'La mayúscula convertida.',
    },
    {
      tag: 'LA SEGUNDA',
      titulo: 'Y otra vez en la C de Case',
      cuerpo: 'La segunda mayúscula hace lo mismo a mitad de la palabra. Por eso «CamelCase» sale «_camel_case»: con guion delante, porque la primera letra también era mayúscula.',
      aviso: 'Ese guion inicial es correcto: el enunciado no pide tratar la primera letra como caso especial. Quitarlo es añadir una regla que no está.',
      lineas: [18, 21],
      en: { linea: 21, vez: 2 },
      escena: esc('segunda'),
      pie: 'El segundo guion, ya a mitad de palabra.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Un write por carácter, siempre',
      cuerpo: 'Nueve vueltas para nueve caracteres, dos de ellas con un write extra. El salto de línea final va fuera del bucle.',
      lineas: [25, 26, 27],
      en: { linea: 27 },
      escena: esc('cerrar'),
      pie: 'Estado final del recorrido.',
    },
  ],
}
