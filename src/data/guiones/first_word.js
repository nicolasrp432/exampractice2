import { escenaEntradaSalida } from './_lib/escenasVisuales.js'
import { numDe } from './_lib/paso.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["\\thello there"]' && recorrido.stdout.trim() === 'hello'

const esc = (modo) => (paso, rec) => {
  const s = String((rec?.args || [])[0] ?? '')
  const out = String(rec?.stdout ?? '').trim()
  const i = numDe(paso, 'i') ?? 0
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === '\t' || ch === ' ' ? 'warn' : 'base'),
      hud: { label: 'meta:', value: '1ª palabra', tone: 'info' },
    })
  }
  if (modo === 'saltar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      doneUntil: 0,
      inToneOf: (ch, k) => (k === 0 ? 'err' : k === 1 ? 'accent' : 'base'),
      hud: { label: 'salta \\t →', value: 'i = 1', tone: 'warn' },
    })
  }
  if (modo === 'empezar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      outCursor: 0,
      doneUntil: 1,
      inToneOf: (_ch, k) => (k === 0 ? 'err' : k === 1 ? 'accent' : k < 6 ? 'base' : 'ghost'),
      arcText: 'write',
      arcTone: 'ok',
    })
  }
  if (modo === 'cortar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 6,
      doneUntil: out.length,
      inToneOf: (_ch, k) => (k === 0 ? 'err' : k >= 1 && k < 6 ? 'ok' : k === 6 ? 'err' : 'ghost'),
      hud: { label: "freno ' ' →", value: 'STOP', tone: 'err' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (_ch, k) => (k >= 1 && k < 6 ? 'ok' : 'ghost'),
    hud: { label: 'fin:', value: `"${out}\\n"`, tone: 'ok' },
  })
}

export default {
  titulo: 'first_word',
  idea: 'Saltar los espacios de delante, imprimir hasta el siguiente separador, y pararse ahí.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un tabulador antes de la palabra',
      cuerpo: 'El argumento empieza por un tabulador. La primera palabra no empieza en la posición cero: empieza donde deje de haber espacios y tabuladores, y el tabulador cuenta igual que el espacio.',
      aviso: 'Si argc no es exactamente 2, hay que imprimir solo el salto de línea. Un argumento de más también es un caso de error.',
      lineas: [3, 7, 9],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal, espacios incluidos.',
    },
    {
      tag: 'SALTAR',
      titulo: 'Primer bucle: tirar lo de delante',
      cuerpo: 'Mientras haya espacio o tabulador, avanzar. Este bucle no imprime nada: solo mueve el cursor hasta la primera letra de verdad.',
      lineas: [12, 13, 14],
      en: { linea: 14, vez: 1 },
      escena: esc('saltar'),
      pie: 'El cursor saliendo de los espacios.',
    },
    {
      tag: 'EMPEZAR',
      titulo: 'Segundo bucle: ahora sí, imprimir',
      cuerpo: 'El cursor está sobre la h. Desde aquí se escribe byte a byte, pero con tres frenos: el \\0, el espacio y el tabulador. Cualquiera de los tres corta.',
      lineas: [15, 17],
      en: { linea: 17, vez: 1 },
      escena: esc('empezar'),
      pie: 'Primera letra de la palabra.',
    },
    {
      tag: 'CORTAR',
      titulo: 'La primera palabra, no la línea',
      cuerpo: 'Aquí el bucle no llega al \\0: para en el espacio que hay detrás de «hello», y «there» no se imprime. Eso es justo lo que se pide, la PRIMERA palabra.',
      lineas: [15, 18, 19],
      en: { linea: 18, vez: 5 },
      escena: esc('cortar'),
      pie: 'El cursor al final de la palabra.',
    },
    {
      tag: 'CERRAR',
      titulo: 'Un salto de línea, siempre',
      cuerpo: 'Haya palabra o no, la salida termina en \\n. Está fuera del bucle porque se escribe una vez, no una por carácter.',
      lineas: [20, 21],
      en: { linea: 20 },
      escena: esc('cerrar'),
      pie: 'Estado final del cursor.',
    },
  ],
}
