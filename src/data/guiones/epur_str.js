import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["a  b  c"]' && recorrido.stdout.trim() === 'a b c'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'a  b  c')
  const out = String(rec?.stdout ?? 'a b c').trim()

  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === ' ' ? 'warn' : 'base'),
      hud: { label: 'meta:', value: '1 espacio entre palabras', tone: 'info' },
    })
  }
  if (modo === 'bandera') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      doneUntil: 0,
      hud: { label: 'flag k =', value: '0 (bajada)', tone: 'info' },
    })
  }
  if (modo === 'letra') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: 'k=0 → escribe a',
      arcTone: 'ok',
      hud: { label: 'flag k =', value: '0', tone: 'ok' },
    })
  }
  if (modo === 'marcar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      doneUntil: 1,
      inToneOf: (_ch, k) => (k === 0 ? 'ok' : k === 1 || k === 2 ? 'warn' : 'base'),
      hud: { label: 'flag k =', value: '1 (espacio pendiente!)', tone: 'warn' },
    })
  }
  if (modo === 'aplazado') {
    return escenaEntradaSalida(s, out, {
      inCursor: 3,
      outCursor: 2,
      doneUntil: 3,
      inToneOf: (_ch, k) => (k === 0 ? 'ok' : k === 1 || k === 2 ? 'err' : k === 3 ? 'accent' : 'ghost'),
      outToneOf: (_ch, k) => (k === 0 ? 'ok' : k === 1 ? 'warn' : k === 2 ? 'accent' : 'ghost'),
      arcText: "k=1 → ' ' + b",
      arcTone: 'warn',
      hud: { label: 'suelta:', value: "1 ' ' → k = 0", tone: 'warn' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: (ch) => (ch === ' ' ? 'ghost' : 'ok'),
    hud: { label: 'sin cola:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'epur_str',
  idea: 'Un espacio entre palabras y ninguno en los extremos, decidido con una bandera que aplaza la escritura.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Los espacios no se copian: se deciden',
      cuerpo: 'La entrada trae dobles espacios. La salida lleva uno solo, y ninguno al principio ni al final. Eso no se puede resolver copiando: hay que decidir en cada hueco.',
      lineas: [3, 8],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto de entrada, con sus dobles espacios.',
    },
    {
      tag: 'LA BANDERA',
      titulo: 'k recuerda que hay un espacio pendiente',
      cuerpo: 'No es un contador: es un sí o no. Vale 1 cuando se ha visto al menos un espacio después de una letra, y eso basta porque varios seguidos cuentan como uno.',
      lineas: [6, 10, 11],
      en: { linea: 11 },
      escena: esc('bandera'),
      pie: 'Los dos cursores recién puestos a cero.',
    },
    {
      tag: 'LA LETRA',
      titulo: 'La primera letra sale sin espacio delante',
      cuerpo: 'k vale 0, así que el if de dentro no entra y se escribe la a directamente. Ese cero inicial es lo que evita el espacio al principio de la salida.',
      lineas: [14, 16, 21],
      en: { linea: 21, vez: 1 },
      escena: esc('letra'),
      pie: 'La primera letra, escrita.',
    },
    {
      tag: 'MARCAR',
      titulo: 'Y el espacio solo levanta la bandera',
      cuerpo: 'Al encontrar un espacio después de una letra, k pasa a 1 y no se escribe nada. El segundo espacio hace lo mismo: poner a 1 lo que ya está a 1.',
      lineas: [23, 24],
      en: { linea: 24, vez: 1 },
      escena: esc('marcar'),
      pie: 'La bandera levantada.',
    },
    {
      tag: 'APLAZADO',
      titulo: 'El espacio se escribe al llegar la letra',
      cuerpo: 'Cuando aparece la b, k vale 1: primero se escribe el espacio, luego se baja la bandera y después la letra. Un espacio por hueco, no por carácter.',
      lineas: [16, 17, 18, 19],
      en: { linea: 18, vez: 1 },
      escena: esc('aplazado'),
      pie: 'El espacio aplazado, ya escrito.',
    },
    {
      tag: 'SIN COLA',
      titulo: 'Y los espacios del final no salen nunca',
      cuerpo: 'Si la cadena acaba en espacios, k se queda a 1 y el bucle termina sin que llegue ninguna letra que lo gaste. Aplazar la escritura resuelve los dos extremos a la vez.',
      aviso: 'El i > 0 de la condición del else protege el caso contrario: una cadena que EMPIEZA por espacios no debe levantar la bandera.',
      lineas: [25, 26, 28],
      en: { linea: 25, vez: 7 },
      escena: esc('fin'),
      pie: 'Estado al final del recorrido.',
    },
  ],
}
