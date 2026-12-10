import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hELLO wORLD"]' && recorrido.stdout.trim() === 'Hello World'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'hELLO wORLD')
  const out = String(rec?.stdout ?? 'Hello World').trim()

  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (_c, k) => (k === 0 || k === 6 ? 'warn' : 'base'),
      hud: { label: 'regla:', value: '1ª MAYÚS · resto minús', tone: 'info' },
    })
  }
  if (modo === 'bandera') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'capitalize =', value: '1 (arranca arriba)', tone: 'warn' },
    })
  }
  if (modo === 'inicial') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: '-32 ↑ H',
      arcTone: 'accent',
      hud: { label: 'baja flag:', value: 'capitalize → 0', tone: 'accent' },
    })
  }
  if (modo === 'resto') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      outCursor: 1,
      doneUntil: 2,
      arcText: '+32 ↓ e',
      arcTone: 'info',
      hud: { label: 'capitalize =', value: '0 → minúscula', tone: 'info' },
    })
  }
  if (modo === 'espacio') {
    return escenaEntradaSalida(s, out, {
      inCursor: 5,
      outCursor: 5,
      doneUntil: 6,
      inToneOf: (_c, k) => (k === 5 ? 'warn' : k < 5 ? 'ok' : 'base'),
      arcText: "espacio → cap=1",
      arcTone: 'warn',
      hud: { label: 'flag arriba:', value: 'capitalize = 1!', tone: 'warn' },
    })
  }
  return escenaEntradaSalida(s, out, {
    inCursor: 8,
    outCursor: 8,
    doneUntil: out.length,
    inToneOf: (_c, k) => (k === 0 || k === 6 ? 'warn' : 'ok'),
    arcText: '+32 ↓ r',
    arcTone: 'ok',
    hud: { label: 'salida:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'str_capitalizer',
  idea: 'Primera letra de cada palabra en mayúscula y el resto en minúscula, con una bandera que dice si toca inicial.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Una línea por argumento',
      cuerpo: 'El bucle de fuera va de 1 a argc: cada argumento se trata entero y acaba con su propio salto de línea. La bandera se reinicia en cada uno.',
      lineas: [3, 10, 15, 16],
      en: { linea: 15 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'LA BANDERA',
      titulo: 'capitalize empieza en 1',
      cuerpo: 'El primer carácter de cada argumento es, por definición, inicio de palabra. Arrancar la bandera a uno evita tratar ese caso aparte.',
      lineas: [8, 18, 19],
      en: { linea: 19 },
      escena: esc('bandera'),
      pie: 'Los cursores y la bandera, listos.',
    },
    {
      tag: 'INICIAL',
      titulo: 'Toca mayúscula: c -= 32',
      cuerpo: 'La h es minúscula y la bandera está levantada, así que sube a H. Y acto seguido la bandera baja: lo que venga detrás ya no es inicio de palabra.',
      lineas: [25, 26, 27, 28, 29],
      en: { linea: 28, vez: 1 },
      escena: esc('inicial'),
      pie: 'La inicial, ya en mayúscula.',
    },
    {
      tag: 'EL RESTO',
      titulo: 'Y con la bandera baja, a minúscula',
      cuerpo: 'La E viene detrás de una letra, así que entra por el else y baja a e. El ejercicio no es solo poner mayúsculas: también hay que bajar las que no toquen.',
      lineas: [31, 32, 33, 34],
      en: { linea: 34, vez: 1 },
      escena: esc('resto'),
      pie: 'La segunda letra, ya en minúscula.',
    },
    {
      tag: 'EL ESPACIO',
      titulo: 'Un espacio vuelve a levantar la bandera',
      cuerpo: 'El espacio se escribe tal cual y deja la bandera a uno, así que la w siguiente será mayúscula. Toda la lógica de «palabra» cabe en esa variable.',
      aviso: 'El enunciado solo trata el espacio como separador. El tabulador no cuenta, aunque en epur_str o expand_str sí lo hiciera.',
      lineas: [23, 24],
      en: { linea: 24 },
      escena: esc('espacio'),
      pie: 'La bandera levantada otra vez.',
    },
    {
      tag: 'ESCRIBIR',
      titulo: 'Un write para todos los casos',
      cuerpo: 'Está fuera de las tres ramas, así que cada carácter sale una vez haya sido tocado o no. Diez vueltas para «hELLO wORLD», que sale «Hello World».',
      lineas: [36, 37, 39],
      en: { linea: 36, vez: 9 },
      escena: esc('escribir'),
      pie: 'Estado al final del recorrido.',
    },
  ],
}
