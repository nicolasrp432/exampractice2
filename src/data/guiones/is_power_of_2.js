import { escenaBits } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["8"]' && recorrido.stdout.trim() === '1'

const esc = (modo) => (_paso, rec) => {
  const n = Number((rec?.args || ['8'])[0]) || 8
  if (modo === 'entrada') {
    return escenaBits(
      [{ value: n, label: `n = ${n}`, toneOf: (b) => (b ? 'accent' : 'base') }],
      { hud: { label: '¿potencia de 2?', value: `n = ${n}`, tone: 'info' } }
    )
  }
  if (modo === 'bit') {
    return escenaBits(
      [{ value: n, label: `n = ${n}`, toneOf: (b) => (b ? 'ok' : 'ghost') }],
      { hud: { label: '1 solo bit:', value: '2³ = 8 ✓', tone: 'ok' } }
    )
  }
  if (modo === 'resta') {
    return escenaBits(
      [
        { value: n, label: `n = ${n}`, toneOf: (b) => (b ? 'accent' : 'base') },
        { value: n - 1, label: `n - 1 = ${n - 1}`, toneOf: (b) => (b ? 'warn' : 'base'), labelTone: 'warn' },
      ],
      {
        links: [{ fromX: 4, fromY: 0, toX: 5, toY: 3, text: '-1 invierte debajo', tone: 'warn' }],
      }
    )
  }
  return escenaBits(
    [
      { value: n, label: `n = ${n}`, toneOf: (b) => (b ? 'accent' : 'ghost') },
      { value: n - 1, label: `n - 1 = ${n - 1}`, toneOf: (b) => (b ? 'warn' : 'ghost'), labelTone: 'warn' },
      { value: n & (n - 1), label: 'n & (n-1) = 0', toneOf: () => 'ok', labelTone: 'ok' },
    ],
    {
      hud: { label: 'AND =', value: '0 → return 1 ✓', tone: 'ok' },
    }
  )
}

export default {
  titulo: 'is_power_of_2',
  idea: 'Una potencia de dos tiene un único bit a 1, y eso se comprueba con una resta y un and.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un número sin signo',
      cuerpo: 'La firma pide unsigned int. No es un detalle de estilo: el truco se apoya en cómo están colocados los bits, y en los negativos esa colocación es otra.',
      lineas: [7, 11],
      en: { linea: 11 },
      escena: esc('entrada'),
      pie: 'El número que se va a comprobar.',
    },
    {
      tag: 'UN SOLO BIT',
      titulo: 'En binario, las potencias llevan un 1',
      cuerpo: 'n vale 8, que es 00001000: un único bit encendido, el de 2³. Lo mismo vale para 1 (00000001), 2 (00000010) o 4 (00000100). Cualquier otro número tiene dos o más.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: esc('bit'),
      pie: 'Los ocho bits del número, con uno solo encendido.',
    },
    {
      tag: 'LA RESTA',
      titulo: 'n - 1 enciende todo lo de debajo',
      cuerpo: 'Restar uno apaga el bit más bajo que estaba encendido y enciende todos los que había por debajo. 8 es 00001000 y 7 es 00000111: no comparten ni un bit.',
      lineas: [3],
      en: { linea: 3 },
      escena: esc('resta'),
      pie: 'El número, justo antes de la operación.',
    },
    {
      tag: 'EL AND',
      titulo: 'Y por eso n & (n - 1) da 0',
      cuerpo: 'El and deja encendidos solo los bits que están en los dos números. Si no comparten ninguno, el resultado es cero, y eso prueba que había un único bit.',
      aviso: 'El n > 0 de delante no es decorativo: con n = 0 el and también da cero, y la función diría que el cero es potencia de dos. No lo es.',
      lineas: [3],
      en: { linea: 12 },
      escena: esc('and'),
      pie: 'El resultado, de vuelta en main.',
    },
  ],
}
