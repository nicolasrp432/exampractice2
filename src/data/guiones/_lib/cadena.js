/* ─────────────────────────────────────────────────────────────────────────────
   «Llega un puntero, no una cadena».

   Varios ejercicios abren con ese compás, y la escena que salía de la traza era
   una sola losa con la cadena entera escrita dentro —justo lo contrario de lo
   que dice el texto—. El primer compás ocurre en `main`, donde aún no existe
   ninguna variable del ejercicio: solo están `argc` y `argv`, y el trazador
   guarda `argv` como dirección.

   Lo que hay que dibujar ahí es el modelo mental: una dirección que apunta a la
   PRIMERA casilla de una fila de caracteres que termina en `\0`. La cadena sale
   de los argumentos de la traza, no de la nada.
   ──────────────────────────────────────────────────────────────────────────── */

import { arc, badge, callout, charRow, pointer, rangeWindow } from '../../../components/iso/scenes.js'

/**
 * @param {string} texto   el argumento, tal cual lo recibió el programa
 * @param {object} [opts]
 * @param {string} [opts.nombre='argv[1]'] rótulo del puntero
 * @param {number} [opts.max=16] cuántas casillas caben antes de recortar
 */
export function punteroACadena(texto, opts = {}) {
  const { nombre = 'argv[1]', max = 16 } = opts
  const str = String(texto ?? '')
  const corta = str.length > max
  const visible = corta ? str.slice(0, max) : str
  const items = charRow(visible, {
    terminator: !corta,
    toneOf: (_c, i) => (i === 0 ? 'accent' : 'base'),
    subOf: (_c, i) => (i === 0 ? 'str[0]' : ''),
  })
  if (corta) {
    items.push({ key: 'mas', x: visible.length, y: 0, h: 1, label: '…\\0', tone: 'ghost' })
  }
  items.push(pointer('ptr', 0, 0, nombre, { dy: 66 }))
  items.push(badge('hp', 0, 0, 'puntero:', `${nombre} → dirección de str[0]`, { tone: 'info' }))
  return items
}

/**
 * La misma fila, con un cursor que cuenta.
 *
 * Lo de antes del cursor está contado —firme, con una marca—, lo de después
 * todavía no se ha mirado —hueco—. El gris significa «aún sin mirar» y nunca
 * «descartado»: se aprendió mirando capturas, porque una losa en hueco detrás
 * de una en firme pierde la letra.
 *
 * @param {string} texto   la cadena, de los argumentos de la traza
 * @param {number|null} i  el índice en curso, o null si esa variable no está
 */
export function cadenaContada(texto, i, opts = {}) {
  const { nombre = 'i', max = 16 } = opts
  const str = String(texto ?? '')
  const corta = str.length > max
  const visible = corta ? str.slice(0, max) : str
  const items = charRow(visible, {
    terminator: !corta,
    toneOf: (_c, k) => (i === null ? 'base' : k < i ? 'ok' : k === i ? 'accent' : 'ghost'),
    pipsOf: (_c, k) => (i !== null && k < i ? 1 : 0),
    subOf: (_c, k) => (k === i ? 'actual' : ''),
  })
  if (corta) {
    items.push({ key: 'mas', x: visible.length, y: 0, h: 1, label: '…\\0', tone: 'ghost' })
  }
  if (i !== null && i > 0) {
    items.push(rangeWindow('cnt_win', 0, Math.min(i - 1, visible.length - 1), 0, '', { tone: 'ok' }))
  }
  if (i !== null) {
    items.push(pointer('ptr', Math.min(i, visible.length), 0, `${nombre} = ${i}`, { dy: 66, tone: i >= str.length ? 'ok' : 'accent' }))
    items.push(badge('hc', 0, 0, 'recorridos:', `${i} de ${str.length} bytes`, { tone: i >= str.length ? 'ok' : 'accent' }))
  }
  return items
}

/**
 * Una copia en curso: arriba el origen, abajo el destino.
 *
 * POR QUÉ NO SE LEE EL DESTINO DIRECTAMENTE
 * El trazador guarda `dest` leyéndolo como cadena C desde el índice 0, y antes
 * de la copia ahí hay basura: `ft_strcpy` dibujaba «� \x03 \0» en su
 * primer compás y lo presentaba como un dato. Lo que SÍ es fiable es hasta
 * dónde el destino coincide con el origen, y eso se mide.
 *
 * @param {string} origen   la cadena de verdad, de los argumentos de la traza
 * @param {string} destino  lo que el trazador leyó del buffer, basura incluida
 */
export function copiaEnCurso(origen, destino, opts = {}) {
  const { rotuloOrigen = 'src', rotuloDestino = 'dest' } = opts
  const s = String(origen ?? '')
  if (!s) return []
  const d = String(destino ?? '')
  let n = 0
  while (n < d.length && n < s.length && d[n] === s[n]) n++
  const cerrada = n === s.length
  /* Los r\u00f3tulos de cada fila van DESPU\u00c9S de su \u00faltima losa, no encima de la
     primera: ah\u00ed no tapan nada. Con el r\u00f3tulo en x=0 la etiqueta «dest» ca\u00eda
     justo sobre el `sub` de esa misma losa y se le\u00edan los dos a la vez. */
  const fin = s.length + 2
  const items = charRow(s, {
    y: 0, prefix: 's', terminator: true,
    toneOf: (_c, k) => (k < n ? 'ok' : k === n ? 'warn' : 'ghost'),
  })
  items.push(...charRow(
    s.split('').map((c, k) => (k < n ? c : '?')).join(''),
    {
      y: 3, prefix: 'd', terminator: cerrada,
      toneOf: (_c, k) => (k < n ? (k === n - 1 && !cerrada ? 'accent' : 'ok') : 'ghost'),
      subOf: (_c, k) => (k === n ? 'siguiente' : ''),
    }
  ))
  if (!cerrada) {
    items.push({ key: 'falta', x: s.length, y: 3, h: 1, label: '?', tone: 'ghost' })
  }
  if (n > 0 && !cerrada) {
    items.push(arc('cp_arc', { x: n - 1, y: 0, z: 1 }, { x: n - 1, y: 3, z: 1 }, `copia '${s[n - 1]}'`, { tone: 'accent' }))
  } else if (cerrada) {
    items.push(arc('cp_end', { x: s.length, y: 0, z: 1 }, { x: s.length, y: 3, z: 1 }, "cierra '\\0'", { tone: 'ok' }))
  }
  items.push(callout('cs', fin, 0, rotuloOrigen, { dx: 0, dy: -12, tone: 'base' }))
  items.push(callout('cd', fin, 3, cerrada
    ? `${rotuloDestino} · \\0 ✓`
    : `${rotuloDestino} · ${n}/${s.length}`, { dx: 0, dy: -12, tone: cerrada ? 'ok' : 'info' }))
  items.push(badge('hcp', 0, 0, cerrada ? 'copia lista:' : 'copiando:', cerrada ? `"${s}\\0" ✓` : `${n} de ${s.length} bytes`, { tone: cerrada ? 'ok' : 'accent' }))
  return items
}
