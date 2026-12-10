import { arc, badge, callout, charRow, pointer } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["-15hello"]' && recorrido.stdout.trim() === '-15'

const esc = (modo) => (_paso, rec) => {
  const s = String((rec?.args || [])[0] ?? '-15hello')
  const items = []

  const zoneTone = (ch, k) => {
    if (modo === 'entrada') return k === 0 ? 'warn' : k <= 2 ? 'info' : 'ghost'
    if (modo === 'arranque') return k === 0 ? 'warn' : k <= 2 ? 'base' : 'ghost'
    if (modo === 'signo') return k === 0 ? 'accent' : k <= 2 ? 'base' : 'ghost'
    if (modo === 'd1') return k === 0 ? 'warn' : k === 1 ? 'accent' : k === 2 ? 'base' : 'ghost'
    if (modo === 'd2') return k === 0 ? 'warn' : k === 1 ? 'ok' : k === 2 ? 'accent' : 'ghost'
    return k === 0 ? 'warn' : k <= 2 ? 'ok' : k === 3 ? 'err' : 'ghost'
  }

  items.push(...charRow(s, { y: 0, prefix: 'c', toneOf: zoneTone }))
  items.push(callout('lstr', s.length + 2.2, 0, 'str', { dx: 12, dy: -10, tone: 'base' }))

  // Bloques de acumuladores debajo (y = 3)
  const signVal = modo === 'entrada' || modo === 'arranque' ? '+1' : '-1'
  const resVal = modo === 'd1' ? '1' : modo === 'd2' || modo === 'retorno' ? '15' : '0'

  items.push({
    key: 'box_sign', x: 0, y: 3, h: 1,
    label: signVal, sub: 'sign',
    tone: modo === 'signo' || modo === 'retorno' ? 'warn' : 'base',
    hatch: modo === 'signo',
  })
  items.push({
    key: 'box_res', x: 3, y: 3, h: 1,
    label: resVal, sub: 'result',
    tone: modo === 'd1' || modo === 'd2' ? 'accent' : modo === 'retorno' ? 'ok' : 'base',
    hatch: modo === 'd1' || modo === 'd2',
  })
  if (modo === 'retorno') {
    items.push({
      key: 'box_ret', x: 6, y: 3, h: 2,
      label: '-15', sub: 'return',
      tone: 'ok', hatch: true,
    })
    items.push(arc('a_ret', { x: 3, y: 3, z: 1 }, { x: 6, y: 3, z: 2 }, '15 × -1', { tone: 'ok', lift: 42 }))
  }

  if (modo === 'signo') {
    items.push(arc('a_sgn', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, "'-' → -1", { tone: 'warn', lift: 42 }))
  } else if (modo === 'd1') {
    items.push(arc('a_d1', { x: 1, y: 0, z: 1 }, { x: 3, y: 3, z: 1 }, '0×10 + 1', { tone: 'accent', lift: 44 }))
  } else if (modo === 'd2') {
    items.push(arc('a_d2', { x: 2, y: 0, z: 1 }, { x: 3, y: 3, z: 1 }, '1×10 + 5', { tone: 'accent', lift: 44 }))
  } else if (modo === 'retorno') {
    items.push(pointer('p_stop', 3, 0, "para en 'h'", { dy: 62, tone: 'err' }))
  } else if (modo === 'entrada') {
    items.push(badge('hud_a', 3.5, 0, 'bytes:', "'-'(45) '1'(49) '5'(53)", { dy: -62, tone: 'info' }))
  }

  return items
}

export default {
  titulo: 'ft_atoi',
  idea: 'Convertir texto en número: espacios fuera, signo aparte, y los dígitos acumulados en base diez.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: '«-15hello» son ocho caracteres, no un número',
      cuerpo: 'El guion es el byte 45 y el 1 es el byte 49. No hay nada numérico en la cadena: hay que construir el entero leyendo byte a byte, y decidir dónde parar.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: esc('entrada'),
      pie: 'El texto de entrada, carácter a carácter.',
    },
    {
      tag: 'ARRANQUE',
      titulo: 'Dos variables, no una',
      cuerpo: 'result acumula los dígitos y sign recuerda si había un menos. Separarlos evita tener que decidir el signo en cada vuelta del bucle.',
      aviso: 'El primer while salta espacios y los blancos de \\t a \\r. El enunciado los incluye y es lo primero que se olvida.',
      lineas: [6, 7, 8, 9],
      en: { linea: 7 },
      escena: esc('arranque'),
      pie: 'Los acumuladores recién inicializados.',
    },
    {
      tag: 'EL SIGNO',
      titulo: 'Se guarda y el puntero avanza',
      cuerpo: 'Al ver el menos, sign pasa a -1. Y el str++ de la línea siguiente es imprescindible: si el puntero se queda en el guion, el bucle de dígitos no arranca.',
      lineas: [10, 11, 12, 13, 14],
      en: { linea: 13 },
      escena: esc('signo'),
      pie: 'El signo ya registrado.',
    },
    {
      tag: 'PRIMER DÍGITO',
      titulo: 'result * 10 + (*str - 48)',
      cuerpo: "Restar '0' al carácter da su valor: el 1 vale 1. Y multiplicar lo acumulado por diez antes de sumar es lo que coloca cada dígito en su columna.",
      lineas: [16, 18],
      en: { linea: 18, vez: 1 },
      escena: esc('d1'),
      pie: 'El cursor en el primer dígito.',
    },
    {
      tag: 'ACUMULAR',
      titulo: 'Y el 5 convierte el 1 en 15',
      cuerpo: 'Segunda vuelta: 1 por diez son 10, más 5 son 15. El número crece por la izquierda sin que haya que saber cuántos dígitos hay.',
      lineas: [19, 20],
      en: { linea: 18, vez: 2 },
      escena: esc('d2'),
      pie: 'El acumulador con los dos dígitos.',
    },
    {
      tag: 'RETORNO',
      titulo: 'Y el signo se aplica al final',
      cuerpo: 'result vale 15 y sign vale -1: el producto da -15. Aplicar el signo al final, una sola vez, es más simple que arrastrarlo por el bucle.',
      aviso: 'El bucle para en el primer carácter que no sea dígito, y aquí se ve: str se queda en la h de «hello» y esas letras no estorban. El atoi de verdad hace lo mismo.',
      lineas: [21],
      en: { linea: 21 },
      escena: esc('retorno'),
      pie: 'El número construido, antes de aplicar el signo.',
    },
  ],
}
