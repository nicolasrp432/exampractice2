import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello"]' && recorrido.stdout.trim() === 'olleh'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'hello')
  const out = String(rec?.stdout ?? 'olleh').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      hud: { label: 'paso 1:', value: 'buscar \\0', tone: 'info' },
    })
  }
  if (modo === 'medir') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (_ch, k) => (k < s.length ? 'base' : 'warn'),
      hud: { label: 'i = 5 →', value: "en '\\0'", tone: 'warn' },
    })
  }
  if (modo === 'retroceder') {
    return escenaEntradaSalida(s, out, {
      inCursor: 4,
      doneUntil: 0,
      inToneOf: (_ch, k) => (k === 4 ? 'accent' : 'base'),
      hud: { label: 'i-- →', value: "i = 4 ('o')", tone: 'accent' },
    })
  }
  if (modo === 'imprimir') {
    return escenaEntradaSalida(s, out, {
      inCursor: 4,
      outCursor: 0,
      doneUntil: 1,
      inToneOf: (_ch, k) => (k === 4 ? 'accent' : 'base'),
      arcText: 'i-- →',
      arcTone: 'accent',
    })
  }
  return escenaEntradaSalida(s, out, {
    inCursor: 0,
    outCursor: 4,
    doneUntil: out.length,
    inToneOf: () => 'ok',
    arcText: 'i = 0',
    arcTone: 'ok',
    hud: { label: 'fin:', value: 'i = -1 ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'rev_print',
  idea: 'Dos recorridos: uno para encontrar el final, otro de vuelta imprimiendo.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'No se sabe dónde acaba',
      cuerpo: 'Para imprimir del revés hay que empezar por el último carácter, y en C nadie guarda cuál es. Primero hay que ir a buscarlo.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'La cadena, antes de medirla.',
    },
    {
      tag: 'MEDIR',
      titulo: 'Primer bucle: llegar al \\0',
      cuerpo: 'i avanza hasta que argv[1][i] valga cero. Al salir, i vale 5 para «hello»: la longitud. Pero esa posición no tiene letra, tiene el terminador.',
      lineas: [12, 13, 14],
      en: { linea: 14, vez: 5 },
      escena: esc('medir'),
      pie: 'El cursor camino del final.',
    },
    {
      tag: 'RETROCEDER',
      titulo: 'i-- para pisar la última letra',
      cuerpo: 'Esta única línea es el ejercicio entero. Sin ella, el primer write mandaría el \\0 a la salida: un byte invisible que estropea la comparación de la Moulinette.',
      aviso: 'Olvidar el i-- es el error que no se ve: la salida parece correcta en el terminal y falla en el test.',
      lineas: [15],
      en: { linea: 15 },
      escena: esc('retroceder'),
      pie: 'El cursor baja del terminador a la última letra.',
    },
    {
      tag: 'IMPRIMIR',
      titulo: 'Segundo bucle: hacia atrás',
      cuerpo: 'Mismo write de siempre, pero el cursor baja en vez de subir. La cadena no se le da la vuelta en memoria: se lee al revés y se manda tal cual.',
      lineas: [16, 18],
      en: { linea: 18, vez: 1 },
      escena: esc('imprimir'),
      pie: 'Primera letra enviada: la última de la cadena.',
    },
    {
      tag: 'HASTA CERO',
      titulo: 'i >= 0, no i > 0',
      cuerpo: 'La posición cero tiene la primera letra y hay que imprimirla. Con i > 0 el bucle pararía antes y «olleh» saldría como «olle».',
      aviso: 'Y con un int sin signo, i-- desde 0 no da -1: da un número gigante y el bucle no termina. Aquí i es int con signo por eso.',
      lineas: [19, 20],
      en: { linea: 19, vez: 5 },
      escena: esc('fin'),
      pie: 'El cursor ya en -1: eso es lo que corta el bucle.',
    },
  ],
}
