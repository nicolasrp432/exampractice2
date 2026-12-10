import { escenaDosCadenas } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello","hello!"]' && recorrido.stdout.trim() === '-33'

const esc = (modo) => (_paso, rec) => {
  const s1 = String((rec?.args || [])[0] ?? 'hello')
  const s2 = String((rec?.args || [])[1] ?? 'hello!')

  if (modo === 'entrada') {
    return escenaDosCadenas(s1, s2, {
      hud: { label: 'compara:', value: 's1[i] vs s2[i]', tone: 'info' },
    })
  }
  if (modo === 'indice') {
    return escenaDosCadenas(s1, s2, {
      i: 0, j: 0,
      links: [{ from: 0, to: 0, text: "'h'=='h'", tone: 'ok' }],
    })
  }
  if (modo === 'condicion') {
    return escenaDosCadenas(s1, s2, {
      i: 1, j: 1,
      tone1: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'accent' : 'base'),
      tone2: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'accent' : 'base'),
      links: [{ from: 1, to: 1, text: "'e'=='e' ✓", tone: 'ok' }],
    })
  }
  if (modo === 'final') {
    return escenaDosCadenas(s1, s2, {
      tone1: () => 'ok',
      tone2: (_c, k) => (k < 5 ? 'ok' : 'err'),
      links: [{ from: 5, to: 5, text: "\\0 ≠ '!'", tone: 'err', bidi: true }],
    })
  }
  return escenaDosCadenas(s1, s2, {
    tone1: () => 'ok',
    tone2: (_c, k) => (k < 5 ? 'ok' : 'err'),
    links: [{ from: 5, to: 5, text: '0 - 33 = -33', tone: 'err', bidi: true }],
    hud: { label: 'return:', value: '-33 (s1 < s2)', tone: 'err' },
  })
}

export default {
  titulo: 'ft_strcmp',
  idea: 'Avanzar mientras los dos caracteres coincidan y devolver la diferencia del primero que no.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos cadenas, dos punteros',
      cuerpo: 'La función no devuelve «sí» o «no»: devuelve un número con signo. Negativo si s1 va antes, positivo si va después, cero si son iguales.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: esc('entrada'),
      pie: 'Las dos cadenas que se comparan.',
    },
    {
      tag: 'UN ÍNDICE',
      titulo: 'La misma i para las dos',
      cuerpo: 'Se comparan posición contra posición, así que un solo índice sirve. Si una cadena fuera más corta, su \\0 llegaría antes y ahí se decidiría.',
      lineas: [3, 5],
      en: { linea: 5 },
      escena: esc('indice'),
      pie: 'Un cursor para los dos carriles.',
    },
    {
      tag: 'LA CONDICIÓN',
      titulo: 'Iguales Y además no terminadas',
      cuerpo: 'El while pide dos cosas: que los caracteres coincidan y que s1[i] no sea el \\0. Una sola de las dos no basta para parar en el sitio correcto.',
      aviso: 'El orden importa: con s1[i] primero, dos cadenas iguales pararían bien, pero invirtiendo los términos se pueden leer bytes de más allá del final.',
      lineas: [6, 7],
      en: { linea: 7, vez: 1 },
      escena: esc('condicion'),
      pie: 'Primer par de caracteres, idénticos.',
    },
    {
      tag: 'EL FINAL',
      titulo: 'Las dos acaban a la vez',
      cuerpo: 'Cinco vueltas y el cursor llega al \\0 de s1. En s2 ahí hay un «!», así que la condición falla por el primer término: los caracteres dejan de coincidir.',
      lineas: [6],
      en: { linea: 7, vez: 5 },
      escena: esc('final'),
      pie: 'El cursor al final de las dos cadenas.',
    },
    {
      tag: 'LA RESTA',
      titulo: 'Y la diferencia es cero',
      cuerpo: 'Se restan los dos bytes donde paró: el \\0 de s1 vale 0 y el «!» de s2 vale 33. 0 - 33 da -33, negativo, que significa que «hello» va antes.',
      aviso: 'El cast a unsigned char no es decorativo: con char firmado, un byte de más de 127 es negativo y el signo del resultado sale al revés.',
      lineas: [8],
      en: { linea: 8 },
      escena: esc('resta'),
      pie: 'La posición donde se decide el resultado.',
    },
  ],
}
