import { escenaEntradaSalida } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["Hello"]' && recorrido.stdout.trim() === 'Uryyb'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? 'Hello')
  const out = String(rec?.stdout ?? 'Uryyb').trim()
  if (modo === 'entrada') {
    return escenaEntradaSalida(s, out, {
      doneUntil: 0,
      hud: { label: 'ROT13:', value: '+13 mod 26', tone: 'info' },
    })
  }
  if (modo === 'base') {
    return escenaEntradaSalida(s, out, {
      inCursor: 0,
      outCursor: 0,
      doneUntil: 1,
      arcText: '7+13 → U',
      arcTone: 'accent',
      hud: { label: "base 'A':", value: 'H(7) → U(20)', tone: 'accent' },
    })
  }
  if (modo === 'formula') {
    return escenaEntradaSalida(s, out, {
      inCursor: 1,
      outCursor: 1,
      doneUntil: 2,
      arcText: '+13 → r',
      arcTone: 'ok',
      hud: { label: "base 'a':", value: 'e(4)+13 = r(17)', tone: 'ok' },
    })
  }
  if (modo === 'modulo') {
    return escenaEntradaSalida(s, out, {
      inCursor: 4,
      outCursor: 4,
      doneUntil: 5,
      arcText: '27%26 → b',
      arcTone: 'warn',
      hud: { label: 'vuelta:', value: '(14+13)%26 = 1', tone: 'warn' },
    })
  }
  return escenaEntradaSalida(s, out, {
    doneUntil: out.length,
    inToneOf: () => 'ok',
    hud: { label: 'cifrado:', value: `"${out}" ✓`, tone: 'ok' },
  })
}

export default {
  titulo: 'rot_13',
  idea: 'Rotar trece posiciones dentro del alfabeto, con el módulo cerrando el círculo.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Trece es media vuelta',
      cuerpo: 'El alfabeto tiene 26 letras, así que rotar trece aplicado dos veces devuelve el original. Eso hace que cifrar y descifrar sean la misma función.',
      lineas: [3, 7],
      en: { linea: 4 },
      escena: esc('entrada'),
      pie: 'El texto antes de cifrar.',
    },
    {
      tag: 'LA BASE',
      titulo: 'La H usa «A» como origen',
      cuerpo: "c - 'A' convierte la letra en su número dentro del alfabeto: la H es la 7. Ese cambio de base es lo que permite contar posiciones sin salirse del bloque de mayúsculas.",
      lineas: [16, 19, 20],
      en: { linea: 20 },
      escena: esc('base'),
      pie: 'La primera letra, mayúscula.',
    },
    {
      tag: 'LA FÓRMULA',
      titulo: "'a' + (c - 'a' + 13) % 26",
      cuerpo: 'Tres pasos en una línea: bajar a 0..25, sumar trece, y volver a subir al bloque de minúsculas. La e es la 4, más trece da 17, que es la r.',
      lineas: [17, 18],
      en: { linea: 18, vez: 1 },
      escena: esc('formula'),
      pie: 'La e convertida en r.',
    },
    {
      tag: 'EL MÓDULO',
      titulo: 'Y la o se pasa del final',
      cuerpo: 'La o es la 14; más trece da 27, que no existe. El % 26 lo devuelve a 1, la b. Sin el módulo saldría un carácter de fuera del alfabeto.',
      aviso: 'Usar la base equivocada —restar «a» a una mayúscula— da números negativos y caracteres de control. Son dos ramas porque son dos bloques de la tabla.',
      lineas: [18],
      en: { linea: 18, vez: 4 },
      escena: esc('modulo'),
      pie: 'La o dando la vuelta al alfabeto.',
    },
    {
      tag: 'ESCRIBIR',
      titulo: 'Se escribe siempre, se rota a veces',
      cuerpo: 'El write está fuera de los if. Los que no son letras no entran en ninguna rama y salen tal cual: rot13 no toca espacios, números ni signos.',
      lineas: [21, 22, 23],
      en: { linea: 21, vez: 5 },
      escena: esc('escribir'),
      pie: 'Última letra escrita.',
    },
  ],
}
