import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["a b c"]' && recorrido.stdout.trim() === 'a   b   c'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'a b c')
  const out = String(rec?.stdout ?? 'a   b   c').trim()

  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === ' ' ? 'warn' : 'base'),
      hud: { label: 'acordeón:', value: "1 ' ' → 3 '   '", tone: 'info' },
    })
  }
  if (modo === 'banderas') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'flags:', value: 'pendiente=0 · escrito=0', tone: 'info' },
    })
  }
  if (modo === 'letra') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: 'escrito = 1',
      arcTone: 'ok',
      hud: { label: 'flags:', value: 'pendiente=0 · escrito=1', tone: 'ok' },
    })
  }
  if (modo === 'marcar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      doneUntil: 1,
      inToneOf: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'warn' : 'base'),
      hud: { label: 'guarda:', value: 'pendiente = 1 (espera)', tone: 'warn' },
    })
  }
  if (modo === 'tres') {
    return escenaEntradaSalida(s, out, {
      inCursor: 2,
      outCursor: 4,
      doneUntil: 5,
      inToneOf: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'warn' : k === 2 ? 'accent' : 'ghost'),
      outToneOf: (_c, k) => (k === 0 ? 'ok' : k >= 1 && k <= 3 ? 'warn' : k === 4 ? 'accent' : 'ghost'),
      arcText: "write '   ' + b",
      arcTone: 'warn',
      hud: { label: 'pendiente && escrito:', value: 'suelta 3!', tone: 'warn' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (ch) => (ch === ' ' ? 'warn' : 'ok'),
    outToneOf: (ch) => (ch === ' ' ? 'warn' : 'ok'),
    hud: { label: 'baja flag:', value: 'pendiente = 0 ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'expand_str',
  idea: 'Tres espacios entre palabras y ninguno en los extremos, con dos banderas en vez de una.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un espacio entra, tres salen',
      cuerpo: 'Es el hermano de epur_str con el separador cambiado, pero hay un caso nuevo: si la cadena empieza por espacios, no deben salir tres al principio.',
      lineas: [3, 9],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto de entrada.',
    },
    {
      tag: 'DOS BANDERAS',
      titulo: 'pendiente y escrito, cada una a lo suyo',
      cuerpo: 'pendiente dice que se ha visto un separador. escrito dice que ya ha salido alguna letra. Hacen falta las dos: con una sola, los espacios del principio se cuelan.',
      aviso: 'Solo sueltas los 3 espacios cuando se cumplen AMBAS banderas (pendiente && escrito): así los espacios iniciales y finales nunca se imprimen.',
      lineas: [6, 7, 12, 13],
      en: { linea: 13 },
      escena: esc('banderas'),
      pie: 'Las dos banderas recién puestas a cero.',
    },
    {
      tag: 'LETRA',
      titulo: 'La primera letra no lleva nada delante',
      cuerpo: 'pendiente vale 0, así que no se escriben espacios. Pero escrito pasa a 1, y eso autoriza a los separadores que vengan después.',
      lineas: [18, 19, 22, 23, 24],
      en: { linea: 24, vez: 1 },
      escena: esc('letra'),
      pie: 'La primera letra, escrita.',
    },
    {
      tag: 'MARCAR',
      titulo: 'El separador tampoco escribe',
      cuerpo: 'Un espacio o un tabulador solo levantan pendiente. La escritura se aplaza hasta saber si detrás viene otra letra o se acaba la cadena.',
      lineas: [16, 17],
      en: { linea: 17, vez: 1 },
      escena: esc('marcar'),
      pie: 'La bandera de separador, levantada.',
    },
    {
      tag: 'LOS TRES',
      titulo: 'pendiente Y escrito: ahora sí',
      cuerpo: 'Las dos condiciones juntas. Con solo pendiente, una cadena que empieza por espacios abriría con tres espacios; con solo escrito, no habría separación.',
      lineas: [20, 21],
      en: { linea: 21, vez: 1 },
      escena: esc('tres'),
      pie: 'Los tres espacios, ya escritos.',
    },
    {
      tag: 'LIMPIAR',
      titulo: 'Y la bandera se baja al gastarla',
      cuerpo: 'pendiente vuelve a 0 justo después de escribir, así que dos separadores seguidos no dan seis espacios. Si la cadena acaba en espacios, nadie gasta la bandera.',
      lineas: [22, 23, 26, 29],
      en: { linea: 22, vez: 2 },
      escena: esc('fin'),
      pie: 'Las banderas tras gastar el separador.',
    },
  ],
}
