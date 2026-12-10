import { escenaBits } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["1"]' && recorrido.stdout.trim() === '128'

const esc = (modo) => () => {
  if (modo === 'entrada') {
    return escenaBits(
      [
        { value: 1, label: 'octet = 1', toneOf: (b) => (b ? 'accent' : 'base') },
        { value: 128, label: 'meta = 128', toneOf: (b) => (b ? 'ok' : 'ghost'), labelTone: 'ok' },
      ],
      { links: [{ fromX: 7, fromY: 0, toX: 0, toY: 3, text: 'espejo de bits', tone: 'accent', lift: 48 }] }
    )
  }
  if (modo === 'dos') {
    return escenaBits(
      [
        { value: 1, label: 'octet = 1', toneOf: (b) => (b ? 'accent' : 'base') },
        { value: 0, label: 'bit = 0', toneOf: () => 'ghost', labelTone: 'info' },
      ],
      { hud: { label: 'inicio:', value: 'vuelta 0 / 8', tone: 'info' } }
    )
  }
  if (modo === 'empujar') {
    return escenaBits(
      [
        { value: 1, label: 'octet = 1', toneOf: (_b, i) => (i === 0 ? 'accent' : 'base') },
        { value: 1, label: 'bit = 1', toneOf: (_b, i) => (i === 0 ? 'warn' : 'base'), labelTone: 'warn' },
      ],
      { links: [{ fromX: 7, fromY: 0, toX: 7, toY: 3, text: 'bit*2 + (oct%2)', tone: 'warn', lift: 44 }] }
    )
  }
  if (modo === 'leer') {
    return escenaBits(
      [
        { value: 0, label: 'octet / 2 = 0', toneOf: () => 'ghost' },
        { value: 1, label: 'bit = 1', toneOf: (b) => (b ? 'accent' : 'base'), labelTone: 'accent' },
      ],
      { hud: { label: 'vuelta 1:', value: '1 entró por abajo', tone: 'accent' } }
    )
  }
  if (modo === 'ocho') {
    return escenaBits(
      [
        { value: 0, label: 'octet = 0', toneOf: () => 'ghost' },
        { value: 128, label: 'bit = 128', toneOf: (b) => (b ? 'ok' : 'base'), labelTone: 'ok' },
      ],
      { links: [{ fromX: 7, fromY: 3, toX: 0, toY: 3, text: '7 veces ×2', tone: 'ok', lift: 48 }] }
    )
  }
  return escenaBits(
    [
      { value: 0, label: 'octet = 0', toneOf: () => 'ghost' },
      { value: 128, label: 'return 128', toneOf: (b) => (b ? 'ok' : 'base'), labelTone: 'ok' },
    ],
    { hud: { label: 'resultado:', value: '10000000 (128) ✓', tone: 'ok' } }
  )
}

export default {
  titulo: 'reverse_bits',
  idea: 'Dar la vuelta a los ocho bits sacándolos por abajo de uno y metiéndolos por abajo del otro.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: '1 es 00000001, y del revés es 128',
      cuerpo: 'Invertir los bits de un byte no es su complemento: es leerlos en orden contrario. El bit de 2⁰ acaba en 2⁷, y eso convierte el 1 en 128.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: esc('entrada'),
      pie: 'Los ocho bits del byte de entrada.',
    },
    {
      tag: 'DOS BYTES',
      titulo: 'Uno se vacía, el otro se llena',
      cuerpo: 'bit empieza a cero y va a ser el resultado. octet se va consumiendo. Son dos variables porque el byte se lee por un lado y se escribe por el otro.',
      lineas: [3, 6, 7],
      en: { linea: 6 },
      escena: esc('dos'),
      pie: 'El acumulador recién puesto a cero.',
    },
    {
      tag: 'EMPUJAR',
      titulo: 'bit * 2 hace sitio por abajo',
      cuerpo: 'Multiplicar por dos es desplazar los bits una posición a la izquierda: lo que había sube y la posición cero queda libre para el que entra.',
      lineas: [8, 10],
      en: { linea: 10, vez: 1 },
      escena: esc('empujar'),
      pie: 'El acumulador antes de recibir el primer bit.',
    },
    {
      tag: 'LEER',
      titulo: 'octet % 2 es el bit de más abajo',
      cuerpo: 'El resto de dividir entre dos vale 1 si el bit cero está encendido y 0 si no. Es leer el bit bajo con aritmética, sin un solo operador de bits.',
      lineas: [10, 11],
      en: { linea: 11, vez: 1 },
      escena: esc('leer'),
      pie: 'El byte tras sacarle el primer bit.',
    },
    {
      tag: 'OCHO VECES',
      titulo: 'Ocho vueltas, no «mientras queden bits»',
      cuerpo: 'El bucle cuenta hasta ocho pase lo que pase. Con 1 como entrada, siete de las ocho vueltas mueven ceros, y son justo las que colocan el 1 arriba.',
      aviso: 'Un while (octet) pararía en la primera vuelta y devolvería 1 en vez de 128: los ceros de delante también hay que recorrerlos.',
      lineas: [12, 13],
      en: { linea: 12, vez: 8 },
      escena: esc('ocho'),
      pie: 'El acumulador con el bit ya en lo alto.',
    },
    {
      tag: 'RETORNO',
      titulo: 'Y sale el byte invertido',
      cuerpo: 'octet ha quedado a cero —se ha consumido entero— y bit tiene los mismos ocho bits en orden contrario. Devolver 128 es devolver 10000000.',
      lineas: [14],
      en: { linea: 14 },
      escena: esc('retorno'),
      pie: 'Los dos bytes al final: uno vacío, el otro lleno.',
    },
  ],
}
