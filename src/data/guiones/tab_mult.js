import { arc, badge } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

/* La tabla es la salida del programa, y la salida no pasa por la traza: el
   instrumentador guarda variables, no lo que se escribe en el terminal. Pero
   está grabada en el recorrido (`stdout`), y es lo único que enseña de qué va
   el ejercicio. Sin esto, los seis compases dibujaban una o dos barras.

   `verificar` la compara con ese `stdout`; lo ejecuta el test de los guiones.
   Si la solución cambiara, aquí no se quedaría un dibujo viejo. */

/** La tabla del 9, de `stdout`: una fila por línea escrita. */
const TABLA = [9, 18, 27, 36, 45, 54, 63, 72, 81]
const N = 9

/** El multiplicador en curso: `i` en `main`, `n` dentro de las auxiliares. */
const enCurso = (paso) => numDe(paso, 'i')

/**
 * Las nueve filas. Lo ya escrito en firme, lo que falta en gris, y la fila en
 * curso encendida. La altura es el producto, así que la tabla del 9 se ve
 * subir en escalera: eso es lo que se está calculando.
 */
const tabla = (paso) => {
  const i = enCurso(paso)
  const items = TABLA.map((prod, k) => ({
    key: `f${k}`,
    x: k, y: 0,
    h: Math.max(1, Math.round((prod / 81) * 5)),
    label: String(prod),
    sub: `${k + 1} × ${N}`,
    tone: i && k + 1 === i ? 'accent' : i && k + 1 < i ? 'ok' : 'ghost',
    hatch: Boolean(i && k + 1 === i),
  }))
  if (i && i >= 2 && i <= TABLA.length) {
    items.push(arc('step', { x: i - 2, y: 0, z: 5.2 }, { x: i - 1, y: 0, z: 5.2 }, `+${N}`, { tone: 'ok', lift: 56 }))
  }
  items.push(
    badge('row', 0, 0, i ? `fila ${i}` : 'entrada', i ? `${i} x ${N} = ${i * N}` : `n = ${N}`, {
      tone: i ? 'ok' : 'info',
    })
  )
  return items
}

export const verificar = (recorrido) => {
  const filas = String(recorrido.stdout).trim().split('\n')
  if (filas.length !== TABLA.length) return false
  return filas.every((l, k) => l === `${k + 1} x ${N} = ${TABLA[k]}`)
}

export default {
  titulo: 'tab_mult',
  idea: 'La tabla de multiplicar de un número, escrita con write y sin printf.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un argumento, nueve líneas',
      cuerpo: 'Lo difícil no es multiplicar: es que todo lo que sale por pantalla tiene que escribirse byte a byte, y los números no son bytes.',
      aviso: 'Si argc no es 2, solo se imprime el salto de línea. Y el enunciado pide del 1 al 9: ni 0 ni 10.',
      lineas: [23, 28, 29, 30],
      en: { linea: 24 },
      escena: tabla,
      pie: 'La tabla que va a salir, todavía sin escribir ni una fila.',
    },
    {
      tag: 'TEXTO A NÚMERO',
      titulo: '«9» todavía no es 9',
      cuerpo: 'ft_atoi recorre los dígitos y acumula: n por diez más el valor del dígito. Con un solo carácter basta una vuelta, pero la fórmula es la misma para cualquiera.',
      lineas: [3, 8, 9],
      en: { linea: 9 },
      escena: tabla,
      pie: 'Hasta que el texto no sea un número, no hay nada que multiplicar.',
    },
    {
      tag: 'EL BUCLE',
      titulo: 'i del 1 al 9, inclusive',
      cuerpo: 'Arranca en 1 porque la tabla empieza por el 1, y la condición lleva el igual porque el 9 también entra. Dos detalles y los dos se fallan a menudo.',
      lineas: [34, 35],
      en: { linea: 34 },
      escena: tabla,
      pie: 'Encendida, la fila que toca: la primera.',
    },
    {
      tag: 'UN DÍGITO',
      titulo: 'Y cada número, carácter a carácter',
      cuerpo: "La función auxiliar saca el último dígito con n % 10 y le suma '0'. Si el número tiene más, se llama a sí misma primero para que salgan en orden.",
      lineas: [13, 17, 18, 19, 20],
      en: { linea: 19, vez: 1 },
      escena: tabla,
      pie: 'Cada número de esa fila sale de aquí, dígito a dígito.',
    },
    {
      tag: 'CINCO PIEZAS',
      titulo: 'Cada línea son cinco escrituras',
      cuerpo: 'El multiplicador, « x », el número, « = » y el producto. Los literales se mandan de golpe con su longitud; los números pasan por la conversión.',
      lineas: [37, 38, 39, 40],
      en: { linea: 38, vez: 1 },
      escena: tabla,
      pie: 'A mitad de la primera fila: ya se escribió el 1 y la « x ».',
    },
    {
      tag: 'EL PRODUCTO',
      titulo: 'Y a partir del dos, dos dígitos',
      cuerpo: '1 x 9 son 9, pero 2 x 9 son 18. La función recursiva se encarga sola: divide entre diez, imprime el 1 y al volver imprime el 8.',
      lineas: [41, 42, 43],
      // En la SEGUNDA vuelta: el texto habla de `2 x 9 = 18`, así que el paso
      // tiene que ser uno donde `i` valga 2, o el dibujo enciende la fila de
      // arriba mientras se lee la de abajo. La traza no guarda L41 con i=2
      // —se colapsan las vueltas repetidas—, y L40 es la línea de justo antes.
      en: { linea: 40, vez: 2 },
      escena: tabla,
      pie: 'Encendida la fila 2. La altura es el producto: la tabla sube en escalera.',
    },
  ],
}
