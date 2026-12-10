/* El ejercicio son dos cuartetos que se intercambian, y la escena que salía de
   la traza era una losa con el número dentro: el dibujo no enseñaba ni un bit.
   `octet` es un `unsigned char` y el trazador lo guarda como glifo más código,
   así que el valor se saca de los argumentos de la traza, que es donde está sin
   ambigüedad.

   Un byte por compás, en una sola fila de ocho: así la secuencia de compases ES
   la transformación, y no hay dos filas que se tapen. El rótulo de cada bit
   dice de qué mitad viene, que es lo único que hay que seguir aquí. */

import { arc, bitRow } from '../../components/iso/scenes.js'

const BYTE = 0xff
const entra = (recorrido) => Number((recorrido?.args || [])[0]) & BYTE
const sale = (n) => ((n << 4) | (n >> 4)) & BYTE

const fila = (n, subOf, toneOf) => bitRow(n, { subOf, toneOf })

/** El byte de entrada, con la frontera entre los dos cuartetos marcada. */
const original = (_p, recorrido) => {
  const n = entra(recorrido)
  return [
    ...fila(
      n,
      (_b, i) => (i === 7 ? 'cuarteto alto' : i === 3 ? 'cuarteto bajo' : ''),
      (_b, i) => (i < 4 ? 'accent' : 'base')
    ),
    { key: 'val', x: 9, y: 0, h: 2, label: String(n), sub: 'octet', tone: 'base' },
  ]
}

/** Solo el desplazamiento a la izquierda: el cuarteto bajo ya arriba. */
const subido = (_p, recorrido) => {
  const n = entra(recorrido)
  const r = (n << 4) & BYTE
  return [
    ...fila(
      r,
      (_b, i) => (i === 7 ? 'vino del bajo' : i === 3 ? 'ceros que entran' : ''),
      (_b, i) => (i >= 4 ? 'accent' : 'ghost')
    ),
    arc('shl', { x: 5.5, y: 0, z: 1 }, { x: 1.5, y: 0, z: 1 }, '<< 4 (sube bajo)', { tone: 'accent', lift: 56 }),
    { key: 'val', x: 9, y: 0, h: 2, label: String(r), sub: 'octet << 4', tone: 'base' },
  ]
}

/** Los dos desplazamientos unidos con el OR: el byte final. */
const unido = (_p, recorrido) => {
  const n = entra(recorrido)
  const r = sale(n)
  return [
    ...fila(
      r,
      (_b, i) => (i === 7 ? 'del bajo' : i === 3 ? 'del alto' : ''),
      (_b, i) => (i >= 4 ? 'accent' : 'ok')
    ),
    arc('shr', { x: 1.5, y: 0, z: 1 }, { x: 5.5, y: 0, z: 1 }, '>> 4 (baja alto) | OR', { tone: 'ok', lift: 56 }),
    { key: 'val', x: 9, y: 0, h: 2, label: String(r), sub: 'el byte devuelto', tone: 'ok', hatch: true },
  ]
}

/** Entrada y salida, para que se vea que una es la otra con las mitades dadas la vuelta. */
const resultado = (_p, recorrido) => {
  const n = entra(recorrido)
  const r = sale(n)
  return [
    ...fila(r, (_b, i) => (i === 7 ? 'del bajo' : i === 3 ? 'del alto' : ''), (_b, i) => (i >= 4 ? 'accent' : 'base')),
    { key: 'de', x: 9, y: 0, h: 1, label: String(n), sub: 'entró', tone: 'ghost' },
    { key: 'a', x: 11, y: 0, h: 2, label: String(r), sub: 'salió', tone: 'accent', hatch: true },
  ]
}

export const verificar = (recorrido) =>
  recorrido.stdout.trim() === String(sale(entra(recorrido)))

export default {
  titulo: 'swap_bits',
  idea: 'Intercambiar las dos mitades de un byte: los cuatro bits de arriba por los cuatro de abajo.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un byte son dos cuartetos',
      cuerpo: 'Los cuatro bits de arriba y los cuatro de abajo. Con 1 (00000001) el cuarteto bajo vale 1 y el alto 0; intercambiarlos da 00010000, que es 16.',
      lineas: [7, 10],
      en: { linea: 8 },
      escena: original,
      pie: 'El byte antes de intercambiar.',
    },
    {
      tag: 'SUBIR',
      titulo: 'octet << 4 sube el cuarteto bajo',
      cuerpo: 'Desplazar cuatro posiciones a la izquierda lleva los bits de abajo arriba. Los que se salen por la izquierda se pierden, y eso aquí es lo correcto.',
      lineas: [1, 2],
      en: { linea: 2 },
      escena: subido,
      pie: 'Los ocho bits, antes del desplazamiento.',
    },
    {
      tag: 'BAJAR Y UNIR',
      titulo: 'Y el >> 4 baja el de arriba',
      cuerpo: 'La otra mitad del intercambio, en la misma línea. El or junta los dos resultados: cada uno tiene su mitad a cero, así que no se pisan.',
      aviso: 'El tipo tiene que ser unsigned char. Con char firmado, el >> 4 copia el bit de signo y los bits de arriba se llenan de unos.',
      lineas: [3],
      en: { linea: 3 },
      escena: unido,
      pie: 'El byte en el momento de la operación.',
    },
    {
      tag: 'RESULTADO',
      titulo: 'Una sola línea, sin bucle',
      cuerpo: 'No hay que recorrer bit a bit: dos desplazamientos y un or hacen el trabajo de golpe. Es el ejercicio más corto del nivel y el que más hay que entender.',
      lineas: [10],
      en: { linea: 10 },
      escena: resultado,
      pie: 'El resultado, de vuelta en main.',
    },
  ],
}
