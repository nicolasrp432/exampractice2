import { escenaDosCadenas } from './_lib/escenasVisuales.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["hello","lo"]' && recorrido.stdout.trim() === '2'

const esc = (modo) => (_paso, rec) => {
  const s1 = String((rec?.args || [])[0] ?? 'hello')
  const s2 = String((rec?.args || [])[1] ?? 'lo')

  if (modo === 'entrada') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'reject',
      tone2: () => 'err',
      hud: { label: 'barricada:', value: `prohibidos "${s2}"`, tone: 'err' },
    })
  }
  if (modo === 'contador') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'reject',
      i: 0, tone2: () => 'err',
      hud: { label: 'cuenta i =', value: '0', tone: 'info' },
    })
  }
  if (modo === 'pregunta') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'reject',
      tone1: (_c, k) => (k === 0 ? 'accent' : 'base'),
      tone2: (_c, k) => (k === 0 ? 'warn' : 'err'),
      links: [{ from: 0, to: 0, text: "'h' in 'lo'?", tone: 'warn' }],
    })
  }
  if (modo === 'noesta') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'reject',
      tone1: (_c, k) => (k === 0 ? 'ok' : 'base'),
      tone2: () => 'err',
      hud: { label: "'h' libre →", value: 'i = 1 ✓', tone: 'ok' },
    })
  }
  if (modo === 'avanzar') {
    return escenaDosCadenas(s1, s2, {
      label1: 's1', label2: 'reject',
      tone1: (_c, k) => (k < 2 ? 'ok' : k === 2 ? 'accent' : 'ghost'),
      tone2: () => 'err',
      hud: { label: 'seguros:', value: "'h', 'e' (i = 2)", tone: 'ok' },
    })
  }
  return escenaDosCadenas(s1, s2, {
    label1: 's1', label2: 'reject',
    tone1: (_c, k) => (k < 2 ? 'ok' : k === 2 ? 'err' : 'ghost'),
    tone2: (_c, k) => (k === 0 ? 'err' : 'base'),
    links: [{ from: 2, to: 0, text: "'l' choca!", tone: 'err', bidi: true }],
    hud: { label: 'STOP →', value: 'return 2', tone: 'err' },
  })
}

export default {
  titulo: 'ft_strcspn',
  idea: 'Contar cuántos caracteres de s1 pasan antes de encontrar uno que esté en s2.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos cadenas con papeles distintos',
      cuerpo: 's1 es el texto que se recorre; s2 no se recorre, se consulta. Es un conjunto de caracteres prohibidos, y el orden en que estén no importa.',
      lineas: [15, 16],
      en: { linea: 16 },
      escena: esc('entrada'),
      pie: 'El texto y el conjunto de parada.',
    },
    {
      tag: 'EL CONTADOR',
      titulo: 'i cuenta los que sí valen',
      cuerpo: 'Igual que en ft_strlen, i es a la vez la posición que se mira y cuántos van contados. Lo que devuelve la función es exactamente este número.',
      lineas: [17, 19],
      en: { linea: 19 },
      escena: esc('contador'),
      pie: 'El cursor en la primera posición.',
    },
    {
      tag: 'LA PREGUNTA',
      titulo: '¿Está la h en «lo»?',
      cuerpo: 'Por cada carácter de s1 hay que mirar s2 entero. De ahí sale la función auxiliar: sin ella el doble bucle cabe en una sola función, pero se lee mucho peor.',
      lineas: [1, 20],
      en: { linea: 5, vez: 1 },
      escena: esc('pregunta'),
      pie: 'El marco de la búsqueda: un carácter contra un conjunto.',
    },
    {
      tag: 'NO ESTÁ',
      titulo: 'Recorrido completo y cero',
      cuerpo: 'ft_isin mira la l y la o, no encuentra la h, sale del bucle y devuelve 0. Solo entonces ft_strcspn sabe que puede contar esa posición.',
      lineas: [6, 8, 9, 12],
      en: { linea: 12, vez: 1 },
      escena: esc('noesta'),
      pie: 'El conjunto recorrido sin coincidencia.',
    },
    {
      tag: 'AVANZAR',
      titulo: 'Dos caracteres válidos',
      cuerpo: 'La h y la e pasan la prueba, así que i llega a 2. Fíjate en el orden del while: primero s1[i], después la llamada. Así no se busca el \\0 dentro de s2.',
      aviso: 'Invertir los dos términos de esa condición hace que, al llegar al final, se pregunte si el \\0 está en s2. Funciona por casualidad y es un error.',
      lineas: [20, 21],
      en: { linea: 21, vez: 2 },
      escena: esc('avanzar'),
      pie: 'El cursor tras los dos caracteres válidos.',
    },
    {
      tag: 'PARAR',
      titulo: 'La l sí está: se devuelve 2',
      cuerpo: 'En la tercera vuelta ft_isin encuentra la l y devuelve 1. El while se corta y la función entrega el 2: hay dos caracteres antes del primer prohibido.',
      lineas: [22],
      en: { linea: 22 },
      escena: esc('parar'),
      pie: 'La posición donde se corta el recorrido.',
    },
  ],
}
