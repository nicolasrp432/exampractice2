import { badge } from '../../components/iso/scenes.js'
import { escenaDosCadenas } from './_lib/escenasVisuales.js'
import { cursorTras } from './_lib/paso.js'

/* Las 256 casillas de `visto` no son un dibujo: 249 están siempre a cero y no
   viajan en la traza (el instrumentador guarda la dirección del array, no su
   contenido). Lo que sí enseña el ejercicio es que los dos bucles son UN solo
   recorrido —s1 seguida de s2— con un filtro de repetidos. Por eso las dos
   cadenas van en una sola fila, con un hueco en medio: el hueco es el salto de
   bucle, y la fila es el orden en que sale la respuesta.

   Todo se deriva de los dos argumentos. `verificar` comprueba que sigan siendo
   los mismos y que la salida sea la que este texto describe. */

const S1 = 'hello'
const S2 = 'world'
/* Líneas en las que la decisión del carácter en curso YA está tomada:
   el write y el marcado de cada bucle. */
const DECIDIDO = [20, 21, 23, 31, 32, 34]
const INCREMENTOS = [23, 34] // los dos `i++`: ahí i ya apunta al siguiente

/** Índice global (0..S1+S2) del cursor, a partir de la línea y de i. */
const cursor = (paso) => {
  const i = cursorTras(paso, INCREMENTOS)
  if (i < 0) return -1
  if (paso.line >= 14 && paso.line <= 24) return i
  if (paso.line >= 25 && paso.line <= 35) return S1.length + i
  return -1
}

/** Las dos cadenas en una fila, con lo que le pasó a cada carácter. */
const recorrido = (paso) => {
  const cur = cursor(paso)
  const vistos = new Set()
  const letras = [...S1.split(''), ...S2.split('')]
  const items = letras.map((ch, k) => {
    const repe = vistos.has(ch)
    vistos.add(ch)
    const ahora = k === cur
    const resuelto = k < cur || (ahora && DECIDIDO.includes(paso.line))
    return {
      key: `u${k}`,
      x: k < S1.length ? k : k + 1,
      y: 0,
      h: 1,
      label: ch,
      sub: !resuelto ? '' : repe ? 'ya salió' : 'sale ✓',
      tone: ahora ? 'accent' : resuelto ? (repe ? 'err' : 'ok') : 'ghost',
      pips: resuelto && !repe ? 1 : 0,
      hatch: ahora,
    }
  })
  const curCh = cur >= 0 && cur < letras.length ? letras[cur] : null
  items.push(
    badge('hun', 0, 0, 'seen[256]:', cur >= S1.length ? `bucle 2 (s2) · '${curCh || ''}'` : `bucle 1 (s1) · '${curCh || ''}' → 1`, {
      tone: cur >= S1.length ? 'info' : 'ok',
    })
  )
  return items
}

const intro = () => escenaDosCadenas(S1, S2, {
  tone1: () => 'ok',
  tone2: (ch) => (S1.includes(ch) ? 'err' : 'info'),
  hud: { label: 'unión sin repes:', value: '"hello" ∪ "world" = "helowrd"', tone: 'ok' },
})

const registro = () => escenaDosCadenas(S1, S2, {
  hud: { label: 'seen[256]:', value: 'todo a 0 antes de empezar', tone: 'info' },
})

export const verificar = (recorridoJson) => {
  if (JSON.stringify(recorridoJson.args) !== JSON.stringify([S1, S2])) return false
  const vistos = new Set()
  let esperado = ''
  for (const ch of S1 + S2) if (!vistos.has(ch)) { vistos.add(ch); esperado += ch }
  return recorridoJson.stdout.trim() === esperado
}

export default {
  titulo: 'union',
  idea: 'Imprimir los caracteres de las dos cadenas, en orden de aparición y cada uno una sola vez.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos cadenas, un solo registro',
      cuerpo: 'La diferencia con inter es que aquí no hay que buscar nada en la otra cadena: se recorren las dos seguidas y se filtran los repetidos. Un bucle por cadena.',
      lineas: [3, 12],
      en: { linea: 4 },
      escena: intro,
      pie: 'Las dos cadenas que se van a unir.',
    },
    {
      tag: 'EL REGISTRO',
      titulo: '256 casillas puestas a cero',
      cuerpo: 'Una casilla por cada valor posible de un char. Mirar si un carácter ya salió es consultar su casilla: no hay que recorrer lo ya impreso.',
      aviso: 'Un array local sin inicializar contiene basura. Sin este bucle, cualquier carácter podría parecer ya impreso y la salida saldría incompleta.',
      lineas: [6, 9, 10, 11],
      en: { linea: 11, vez: 1 },
      escena: registro,
      pie: 'El registro llenándose de ceros.',
    },
    {
      tag: 'PRIMERA',
      titulo: 'La primera cadena, carácter a carácter',
      cuerpo: 'La h no está en el registro, así que se escribe. El cast a unsigned char del índice evita que un byte de más de 127 dé un índice negativo.',
      lineas: [14, 15, 17, 18, 20],
      en: { linea: 20, vez: 1 },
      escena: recorrido,
      pie: 'El primer carácter, aceptado.',
    },
    {
      tag: 'MARCAR',
      titulo: 'Escribir y marcar, siempre juntos',
      cuerpo: 'Las dos líneas van en el mismo bloque. Si se marcara fuera del if, un carácter repetido quedaría marcado sin haberse impreso y el resultado cambiaría.',
      lineas: [21, 22, 23],
      en: { linea: 21, vez: 1 },
      escena: recorrido,
      pie: 'La casilla del carácter, marcada.',
    },
    {
      tag: 'SEGUNDA',
      titulo: 'Y el mismo bucle otra vez',
      cuerpo: 'El segundo while es idéntico al primero salvo en que recorre argv[2]. Lo que los conecta es que comparten el registro: lo que salió de la primera ya está marcado.',
      lineas: [25, 26, 28, 31],
      en: { linea: 31, vez: 1 },
      escena: recorrido,
      pie: 'Primer carácter de la segunda cadena.',
    },
    {
      tag: 'EL ORDEN',
      titulo: 'Sale en orden de aparición',
      cuerpo: 'No se ordena nada: cada carácter sale cuando el recorrido lo encuentra. «hello» y «world» dan «helowrd»: ese es el orden en que aparecen, y no tiene nada que ver con el alfabético.',
      lineas: [34, 35, 37],
      en: { linea: 34, vez: 3 },
      escena: recorrido,
      pie: 'Estado final del recorrido.',
    },
  ],
}
