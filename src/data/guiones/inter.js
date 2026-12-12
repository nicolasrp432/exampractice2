import { badge } from '../../components/iso/scenes.js'
import { escenaDosCadenas } from './_lib/escenasVisuales.js'
import { cursorTras } from './_lib/paso.js'

/* La tabla `seen[256]` no viaja en la traza: el instrumentador guarda su
   dirección (`0xa2`), no su contenido. Pero 256 casillas tampoco serían un
   dibujo: 250 estarían siempre vacías. Lo que SÍ enseña es el recorrido de
   `s1` con el estado de cada carácter, que es exactamente la decisión que toma
   el ejercicio en cada vuelta: ¿está en s2?, ¿ya salió?

   Todo se deriva de los dos argumentos, que están en el panel de código y en
   el terminal, y `verificar` comprueba el resultado contra `stdout`. */

const S1 = 'hello'
const S2 = 'world'

/** El recorrido de s1 hasta el cursor, con lo que le pasó a cada carácter. */
const INCREMENTO = 33 // `i++`: ahí i ya apunta al siguiente
const DECIDIDO = [30, 31, 33] // write, marcado y fin de vuelta

const paso1 = (paso) => {
  const linea = paso?.line ?? 0
  const cur = cursorTras(paso, [INCREMENTO])
  const salidos = new Set()
  const items = S1.split('').map((ch, k) => {
    const enS2 = S2.includes(ch)
    const repe = enS2 && salidos.has(ch)
    if (enS2) salidos.add(ch)
    const pasado = k < cur || (k === cur && DECIDIDO.includes(linea))
    return {
      key: `c${k}`, x: k, y: 0, h: 1,
      label: ch,
      sub: !pasado ? '' : !enS2 ? 'no en s2' : repe ? 'ya vista' : 'sale ✓',
      tone: k === cur ? (repe ? 'err' : 'accent') : pasado ? (enS2 && !repe ? 'ok' : 'err') : 'ghost',
      pips: pasado && enS2 && !repe ? 1 : 0,
      hatch: k === cur,
    }
  })
  const curCh = S1[cur]
  const hudVal = curCh ? (cur === 3 ? `seen['l'] == 1 → salta ✗` : `en s2 && !seen['${curCh}'] ✓`) : 'salida: "lo" ✓'
  items.push(badge('hint', 0, 0, 'inter:', hudVal, { tone: cur === 3 ? 'err' : 'ok' }))
  return items
}

const intro = () => escenaDosCadenas(S1, S2, {
  tone1: (ch) => (S2.includes(ch) ? 'ok' : 'ghost'),
  tone2: (ch) => (S1.includes(ch) ? 'ok' : 'ghost'),
  links: [
    { from: 2, to: 3, text: "'l' y 'o' ∈ ambas", tone: 'ok' },
    { from: 4, to: 1, text: '', tone: 'ok' },
  ],
  hud: { label: 'intersección:', value: '"hello" ∩ "world" = "lo"', tone: 'ok' },
})

const conjunto = () => escenaDosCadenas(S1, S2, {
  hud: { label: 'seen[256] =', value: '{ 0, 0, …, 0 } (limpio)', tone: 'info' },
})

const busqueda = () => escenaDosCadenas(S1, S2, {
  tone1: (_c, k) => (k === 0 ? 'accent' : 'base'),
  tone2: () => 'base',
  links: [{ from: 0, to: 0, text: "¿'h' en \"world\"? → no", tone: 'err' }],
})

export const verificar = (recorrido) => {
  if (JSON.stringify(recorrido.args) !== JSON.stringify([S1, S2])) return false
  const salidos = new Set()
  let esperado = ''
  for (const ch of S1) if (S2.includes(ch) && !salidos.has(ch)) { salidos.add(ch); esperado += ch }
  return recorrido.stdout.trim() === esperado
}

export default {
  titulo: 'inter',
  idea: 'Imprimir los caracteres de s1 que también están en s2, cada uno una sola vez.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Dos condiciones por carácter',
      cuerpo: 'Un carácter se imprime si cumple dos cosas: que esté en s2 y que no se haya impreso ya. «hello» contra «world» da «lo»: la h y la e no están, y la segunda l ya salió.',
      lineas: [13, 19],
      en: { linea: 14 },
      escena: intro,
      pie: 'Las dos cadenas del problema.',
    },
    {
      tag: 'EL CONJUNTO',
      titulo: '256 casillas, una por byte posible',
      cuerpo: 'seen no es una lista de caracteres: es una casilla por cada valor que puede tener un char. Para saber si la l ya salió se mira seen[\'l\'] directamente, sin recorrer nada.',
      aviso: 'Hay que ponerlo a cero antes de usarlo: un array local sin inicializar contiene basura, y la basura dice que ya se imprimió todo.',
      lineas: [16, 21, 22, 23],
      en: { linea: 23, vez: 1 },
      escena: conjunto,
      pie: 'El array de control, llenándose de ceros.',
    },
    {
      tag: 'LA BÚSQUEDA',
      titulo: '¿Está este carácter en s2?',
      cuerpo: 'La función auxiliar recorre s2 hasta encontrar el carácter o hasta el \\0. Devuelve si el byte donde paró es el buscado: una sola comparación al final.',
      lineas: [3, 8, 10],
      en: { linea: 7, vez: 1 },
      escena: busqueda,
      pie: 'El marco de la búsqueda.',
    },
    {
      tag: 'LAS DOS',
      titulo: 'Y además: que no esté visto',
      cuerpo: 'El && exige las dos cosas. El cast a unsigned char del índice no es decorativo: con char firmado, un byte de más de 127 da un índice negativo y se escribe fuera del array.',
      lineas: [28, 29, 30],
      en: { linea: 30, vez: 1 },
      escena: paso1,
      pie: 'El carácter que pasa las dos pruebas.',
    },
    {
      tag: 'MARCAR',
      titulo: 'Y se marca para que no vuelva',
      cuerpo: 'Escribir y marcar van juntos en el mismo bloque. Lo que se imprime queda registrado en el momento, así que la próxima aparición del mismo carácter no entra.',
      lineas: [31, 32],
      en: { linea: 31, vez: 1 },
      escena: paso1,
      pie: 'La casilla del carácter, ya marcada.',
    },
    {
      tag: 'SIN REPETIR',
      titulo: 'La segunda l no se imprime',
      cuerpo: 'Cuando el cursor llega a la segunda l, está en s2 pero su casilla ya vale 1, así que el if no se cumple. Ese es el único mecanismo contra los repetidos.',
      lineas: [33, 34],
      en: { linea: 33, vez: 4 },
      escena: paso1,
      pie: 'El cursor avanzando sin escribir.',
    },
  ],
}
