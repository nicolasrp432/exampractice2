import { escenaDosCadenas } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["abc","2altrb53c.sse"]' && recorrido.stdout.trim() === '1'

// En "2altrb53c.sse": a=1, b=5, c=8
const esc = (modo) => (_paso, rec) => {
  const s1 = String((rec?.args || [])[0] ?? 'abc')
  const s2 = String((rec?.args || [])[1] ?? '2altrb53c.sse')

  if (modo === 'entrada') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 's2',
      hud: { label: '¿escondida?', value: '"abc" en s2 → 1/0', tone: 'info' },
    })
  }
  if (modo === 'ritmos') {
    return escenaDosCadenas(s1, s2, {
      i: 0, j: 0,
      links: [{ from: 0, to: 0, text: "'a'≠'2' → j++", tone: 'warn' }],
    })
  }
  if (modo === 'acierto') {
    return escenaDosCadenas(s1, s2, {
      tone1: (_c, k) => (k === 0 ? 'ok' : k === 1 ? 'accent' : 'base'),
      tone2: (_c, k) => (k === 0 ? 'ghost' : k === 1 ? 'ok' : 'base'),
      links: [{ from: 0, to: 1, text: "'a' ✓", tone: 'ok' }],
    })
  }
  if (modo === 'orden') {
    return escenaDosCadenas(s1, s2, {
      tone1: () => 'ok',
      tone2: (_c, k) => (k === 1 || k === 5 || k === 8 ? 'ok' : 'ghost'),
      links: [
        { from: 0, to: 1, text: 'a', tone: 'ok', lift: 32 },
        { from: 1, to: 5, text: 'b', tone: 'ok', lift: 42 },
        { from: 2, to: 8, text: 'c ✓', tone: 'ok', lift: 52 },
      ],
    })
  }
  if (modo === 'prueba') {
    return escenaDosCadenas(s1, s2, {
      tone1: () => 'ok',
      tone2: (_c, k) => (k === 1 || k === 5 || k === 8 ? 'ok' : 'ghost'),
      hud: { label: "s1[3]=='\\0':", value: 'encontrada ✓', tone: 'ok' },
    })
  }
  return escenaDosCadenas(s1, s2, {
    tone1: () => 'ok',
    tone2: (_c, k) => (k === 1 || k === 5 || k === 8 ? 'ok' : 'ghost'),
    hud: { label: 'write:', value: "'1' + '\\n'", tone: 'ok' },
  })
}

export default {
  titulo: 'hidenp',
  idea: 'Comprobar si s1 está escondida dentro de s2 como subsecuencia, y responder 1 o 0.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'El mismo recorrido que wdmatch',
      cuerpo: 'Dos cursores, uno por cadena. La diferencia está en la respuesta: wdmatch imprime la palabra y hidenp imprime un 1 o un 0.',
      lineas: [3, 9],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'Las dos cadenas del problema.',
    },
    {
      tag: 'LOS RITMOS',
      titulo: 'j siempre avanza, i solo al acertar',
      cuerpo: 'Mira dónde están los dos ++: el de i dentro del if y el de j fuera. s2 se recorre entera; s1 solo progresa cuando encuentra su carácter.',
      lineas: [11, 12, 13],
      en: { linea: 12 },
      escena: esc('ritmos'),
      pie: 'Los dos cursores en la salida.',
    },
    {
      tag: 'ACIERTO',
      titulo: 'La a de «abc» está en la posición 1',
      cuerpo: 'El 2 de «2altrb53c.sse» no coincide, así que solo sube j. En la siguiente vuelta la a sí coincide y suben los dos.',
      lineas: [15, 16],
      en: { linea: 16, vez: 1 },
      escena: esc('acierto'),
      pie: 'Primer acierto.',
    },
    {
      tag: 'EN ORDEN',
      titulo: 'Y j no vuelve atrás nunca',
      cuerpo: 'Cada carácter de s1 se busca a partir de donde se quedó el cursor. La b tiene que estar DESPUÉS de la a, y la c después de la b.',
      lineas: [13, 17],
      en: { linea: 17, vez: 9 },
      escena: esc('orden'),
      pie: 'Los dos cursores avanzados.',
    },
    {
      tag: 'LA PRUEBA',
      titulo: 'Se gastó s1: eso es el 1',
      cuerpo: 'Al salir del bucle hay dos motivos: o se acabó s1 (está escondida) o se acabó s2 (no está). Comparar argv[1][i] con \\0 distingue uno del otro.',
      aviso: 'Lo que se imprime es el carácter «1» o «0», no el número 1 ni el 0. Escribir el entero manda un byte invisible a la salida.',
      lineas: [19],
      en: { linea: 19 },
      escena: esc('prueba'),
      pie: 'El cursor de s1, al final de la cadena.',
    },
    {
      tag: 'ESCRIBIR',
      titulo: 'Un carácter y el salto de línea',
      cuerpo: 'El ternario elige el carácter y el write lo manda. El salto final está fuera del if de argc, así que se imprime también cuando los argumentos están mal.',
      lineas: [20, 22],
      en: { linea: 20 },
      escena: esc('escribir'),
      pie: 'El carácter de la respuesta.',
    },
  ],
}
