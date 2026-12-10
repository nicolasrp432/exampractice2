import { escenaDosCadenas } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello","lo"]' && recorrido.stdout.trim() === 'llo'

const esc = (modo) => (_paso, rec) => {
  const s1 = String((rec?.args || [])[0] ?? 'hello')
  const s2 = String((rec?.args || [])[1] ?? 'lo')

  if (modo === 'entrada') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'accept',
      tone2: () => 'info',
      hud: { label: 'meta:', value: 'devolver &s1[i]', tone: 'info' },
    })
  }
  if (modo === 'cursor') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'accept',
      i: 0, tone2: () => 'info',
    })
  }
  if (modo === 'pregunta') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'accept',
      tone1: (_c, k) => (k === 0 ? 'accent' : 'base'),
      tone2: (_c, k) => (k === 0 ? 'warn' : 'info'),
      links: [{ from: 0, to: 0, text: "'h' in 'lo'?", tone: 'warn' }],
    })
  }
  if (modo === 'avanzar') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'accept',
      tone1: (_c, k) => (k < 2 ? 'ghost' : k === 2 ? 'accent' : 'base'),
      tone2: () => 'info',
      hud: { label: 'salta:', value: "'h', 'e' (no están)", tone: 'warn' },
    })
  }
  return escenaDosCadenas(s1, s2, {
    label1: 's1', label2: 'accept',
    tone1: (_c, k) => (k < 2 ? 'ghost' : 'ok'),
    tone2: (_c, k) => (k === 0 ? 'ok' : 'base'),
    links: [{ from: 2, to: 0, text: "pesca 'l' → &s1[2]", tone: 'ok', bidi: true }],
    hud: { label: 'return:', value: '"llo" ✓', tone: 'ok' },
  })
}

export default {
  titulo: 'ft_strpbrk',
  idea: 'Devolver un puntero al primer carácter de s1 que esté en s2, o NULL si no hay ninguno.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Devuelve una dirección, no un número',
      cuerpo: 'Es la diferencia con ft_strcspn, que cuenta lo mismo pero entrega un entero. Aquí lo que sale es un puntero dentro de la cadena original.',
      lineas: [18, 19],
      en: { linea: 19 },
      escena: esc('entrada'),
      pie: 'El texto y el conjunto de búsqueda.',
    },
    {
      tag: 'EL CURSOR',
      titulo: 'i solo sirve para llegar',
      cuerpo: 'El índice es un medio, no el resultado. Se usa para recorrer s1 y, cuando algo coincide, para construir la dirección que se devuelve.',
      lineas: [20, 22],
      en: { linea: 22 },
      escena: esc('cursor'),
      pie: 'El cursor en la primera posición.',
    },
    {
      tag: 'LA PREGUNTA',
      titulo: 'Un carácter contra todo el conjunto',
      cuerpo: 'ft_isin recorre s2 buscando la h. No la encuentra y devuelve 0, así que el bucle de fuera sigue. Dos bucles anidados, uno en cada función.',
      lineas: [4, 9, 11, 25],
      en: { linea: 8, vez: 1 },
      escena: esc('pregunta'),
      pie: 'El marco de la búsqueda.',
    },
    {
      tag: 'AVANZAR',
      titulo: 'La h y la e no están',
      cuerpo: 'Dos vueltas sin coincidencia. El bucle de fuera solo avanza cuando el de dentro ha mirado el conjunto entero y ha vuelto con las manos vacías.',
      lineas: [23, 27],
      en: { linea: 27, vez: 1 },
      escena: esc('avanzar'),
      pie: 'El cursor tras el primer carácter válido.',
    },
    {
      tag: 'LA DIRECCIÓN',
      titulo: '&s1[i]: dónde está, no qué hay',
      cuerpo: 'En la tercera vuelta la l sí está en «lo», y se devuelve &s1[2]. Imprimir desde ahí da «llo»: la cadena original leída desde esa posición.',
      aviso: 'Si no hay ninguna coincidencia hay que devolver NULL, no &s1[i] ni 0. Ese return final está fuera del bucle por eso.',
      lineas: [26, 29],
      en: { linea: 38 },
      escena: esc('direccion'),
      pie: 'El puntero devuelto, visto desde main.',
    },
  ],
}
