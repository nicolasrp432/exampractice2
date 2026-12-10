import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello_world"]' && recorrido.stdout.trim() === 'helloWorld'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'hello_world')
  const out = String(rec?.stdout ?? 'helloWorld').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      inToneOf: (ch) => (ch === '_' ? 'err' : 'base'),
      hud: { label: "'_' →", value: 'salta y sube -32', tone: 'warn' },
    })
  }
  if (modo === 'cursor') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: 'copia',
      arcTone: 'ok',
    })
  }
  if (modo === 'saltar') {
    return escenaEntradaSalida(s, out, {
      inCursor: 6,
      doneUntil: 5,
      inToneOf: (_ch, k) => (k === 5 ? 'err' : k === 6 ? 'accent' : k < 5 ? 'base' : 'ghost'),
      hud: { label: "come '_' →", value: 'i++ (i = 6)', tone: 'err' },
    })
  }
  if (modo === 'subir') {
    return escenaEntradaSalida(s, out, {
      inCursor: 6,
      outCursor: 5,
      doneUntil: 6,
      inToneOf: (_ch, k) => (k === 5 ? 'err' : k === 6 ? 'accent' : k < 5 ? 'base' : 'ghost'),
      arcText: 'w - 32 → W',
      arcTone: 'accent',
    })
  }
  return escenaEntradaSalida(s, out, {
    inCursor: 7,
    outCursor: 6,
    doneUntil: out.length,
    inToneOf: (ch) => (ch === '_' ? 'err' : 'ok'),
    arcText: 'write',
    arcTone: 'ok',
    hud: { label: '11 → 10:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'snake_to_camel',
  idea: 'Quitar cada guion bajo y poner en mayúscula la letra que venía detrás.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'La salida es más corta que la entrada',
      cuerpo: 'Al contrario que camel_to_snake, aquí desaparecen caracteres: once entran y diez salen. El guion no se sustituye, se come.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'EL CURSOR',
      titulo: 'Un índice que puede dar dos saltos',
      cuerpo: 'La particularidad de este bucle es que i no siempre avanza una vez por vuelta: cuando encuentra un guion, avanza dos veces. Esa es toda la lógica.',
      lineas: [5, 9, 10],
      en: { linea: 9 },
      escena: esc('cursor'),
      pie: 'El cursor en la primera letra.',
    },
    {
      tag: 'SALTAR',
      titulo: 'Al ver el guion, i++ y no se escribe',
      cuerpo: 'El i++ de dentro del if salta por encima del guion sin pasar por el write. El guion no llega nunca a la salida: eso es «comerse» un carácter.',
      lineas: [12, 13, 14],
      en: { linea: 14 },
      escena: esc('saltar'),
      pie: 'El cursor justo después del guion.',
    },
    {
      tag: 'SUBIR',
      titulo: 'Y la letra siguiente se pone en mayúscula',
      cuerpo: 'argv[1][i] -= 32 sube la w a W, los mismos 32 de ulstr pero restando. Se modifica argv directamente, que aquí es cómodo y legal.',
      aviso: 'Si el guion es el último carácter, ese i++ deja el cursor sobre el \\0 y restarle 32 lo convierte en basura. El enunciado no obliga a cubrirlo, pero conviene verlo.',
      lineas: [15, 16],
      en: { linea: 15 },
      escena: esc('subir'),
      pie: 'La letra ya convertida en mayúscula.',
    },
    {
      tag: 'ESCRIBIR',
      titulo: 'El write común, para todos',
      cuerpo: 'Fuera del if, así que escribe tanto las letras normales como la mayúscula recién hecha. Diez vueltas útiles para once caracteres de entrada.',
      lineas: [17, 18],
      en: { linea: 17, vez: 7 },
      escena: esc('escribir'),
      pie: 'El cursor avanzando por la segunda palabra.',
    },
  ],
}
