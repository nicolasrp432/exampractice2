/* Tres escenas, porque el ejercicio tiene tres fases y la traza las distingue
   por marco: leer el argumento, recorrer del 2 a n, y decidir si un número es
   primo. Dibujar siempre lo mismo sería dibujar la fase equivocada en cuatro
   de los seis compases, que es lo que pasaba antes: la escena salía de la traza
   y la traza en un ejercicio aritmético son dos escalares.

   Nada está inventado: n, i y sum salen de las variables del paso, y el `?` de
   `verificar` comprueba que el caso siga siendo el mismo. */

import { charRow } from '../../components/iso/scenes.js'

const N = 5 // el argumento del caso trazado

const dato = (paso, nombre) => {
  const v = (paso?.variables || []).find((x) => x.name === nombre)
  return v === undefined ? null : Number(v.value)
}

const esPrimo = (x) => {
  if (x < 2) return false
  for (let d = 2; d * d <= x; d++) if (x % d === 0) return false
  return true
}

/** Fase 1: el argumento es texto y hay que convertirlo dígito a dígito. */
const lectura = (paso) => {
  const i = dato(paso, 'i') ?? 0
  const n = dato(paso, 'n')
  const items = charRow(String(N), {
    toneOf: (_c, k) => (k < i ? 'accent' : 'ghost'),
    subOf: (_c, k) => `argv[1][${k}]`,
  })
  items.push({
    key: 'n', x: String(N).length + 2, y: 0, h: 2,
    label: String(n ?? 0), sub: 'n (ya número)', tone: 'base',
  })
  return items
}

/** Fase 2: del 2 a n, sumando los que pasan la prueba. */
const suma = (paso) => {
  const n = dato(paso, 'n') ?? N
  const i = dato(paso, 'i')
  const sum = dato(paso, 'sum')
  const items = []
  for (let x = 2; x <= n; x++) {
    const primo = esPrimo(x)
    const ahora = x === i
    // El trazador guarda el estado DESPUÉS de la línea: en el `sum += i` el
    // número en curso ya está sumado, así que ya se puede decir qué le pasó.
    const hecho = i !== null && (x < i || (ahora && (paso?.line ?? 0) >= 54))
    items.push({
      key: `x${x}`, x: x - 2, y: 0,
      h: 1, // pegadas unas a otras: el alto taparía el número siguiente
      label: String(x),
      // Solo se dice si es primo de los que ya pasaron: el dibujo no adelanta
      // la respuesta de los que el bucle aún no ha mirado.
      sub: hecho ? (primo ? 'suma' : 'no primo') : '',
      tone: ahora ? 'accent' : hecho ? (primo ? 'base' : 'ghost') : 'ghost',
      hatch: ahora,
    })
  }
  items.push({
    key: 'sum', x: n, y: 0, h: 2,
    label: String(sum ?? 0), sub: 'sum', tone: 'accent', hatch: true,
  })
  return items
}

/** Fase 3: dentro de is_prime, las divisiones que de verdad se hacen. */
const criba = (paso) => {
  const n = dato(paso, 'n') ?? 0
  const i = dato(paso, 'i') ?? 2
  const linea = paso?.line ?? 0
  const items = [{ key: 'cand', x: 0, y: 0, h: 2, label: String(n), sub: 'candidato', tone: 'base' }]
  /* Se dibujan TODOS los divisores que probaría el bucle ingenuo (`i < n`) y
     se marcan los que la raíz ahorra. Ese contraste ES el compás: con el 5,
     uno se prueba y dos sobran. Un divisor solo lleva su resto si el bucle
     llegó de verdad a calcularlo; si no, pondría la respuesta antes de tiempo
     y, para n = 2, diría «2 % 2 = 0» de un número que sí es primo. */
  for (let d = 2; d <= Math.max(2, n - 1); d++) {
    const necesario = d * d <= n
    const probado = necesario && (d < i || (d === i && linea >= 12))
    items.push({
      key: `d${d}`, x: d, y: 0, h: 1,
      label: String(d),
      sub: !necesario ? `${d}² > ${n}: sobra` : probado ? `${n} % ${d} = ${n % d}` : 'por probar',
      tone: !necesario ? 'ghost' : probado ? (n % d === 0 ? 'accent' : 'base') : 'ghost',
      hatch: probado && n % d === 0,
    })
  }
  /* Y el veredicto, cuando el paso ES el return: sin esto, el compás de
     «si llega al final, lo es» dibuja lo mismo que el anterior y no se ve
     qué ha decidido la función. */
  if (linea === 16 || linea === 13) {
    items.push({
      key: 'ver', x: Math.max(2, n - 1) + 2, y: 0, h: 2,
      label: linea === 16 ? 'primo' : 'no primo',
      sub: `return (${linea === 16 ? 1 : 0})`,
      tone: 'accent', hatch: true,
    })
  }
  return items
}

const escena = (paso) => {
  if ((paso?.functionName || 'main') === 'is_prime') return criba(paso)
  return (paso?.line ?? 0) <= 48 ? lectura(paso) : suma(paso)
}

export const verificar = (recorrido) => {
  if (JSON.stringify(recorrido.args) !== JSON.stringify([String(N)])) return false
  let suma = 0
  for (let x = 2; x <= N; x++) if (esPrimo(x)) suma += x
  return recorrido.stdout.trim() === String(suma)
}

export default {
  titulo: 'add_prime_sum',
  idea: 'Sumar todos los primos hasta n, con una prueba de primalidad que solo llega a la raíz cuadrada.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Validar antes de calcular',
      cuerpo: 'El argumento se convierte a mano y después se comprueba que no sobró nada: si quedan caracteres que no son dígitos, la respuesta es 0 y no se calcula nada.',
      aviso: 'Ese segundo if es el que casi todos se dejan. «12abc» o un cero tienen que dar 0, no la suma de lo que se pudo leer.',
      lineas: [40, 41, 42, 43, 44, 46],
      en: { linea: 43 },
      escena,
      pie: 'El número, recién convertido.',
    },
    {
      tag: 'EL ACUMULADOR',
      titulo: 'unsigned long, no int',
      cuerpo: 'La suma de primos crece rápido y un int se desborda sin avisar. El tipo del acumulador es una decisión del ejercicio, no un detalle.',
      lineas: [31, 49, 50, 51],
      en: { linea: 50 },
      escena,
      pie: 'El acumulador y el contador listos.',
    },
    {
      tag: 'LA RAÍZ',
      titulo: 'i * i <= n, no i < n',
      cuerpo: 'Si n tiene un divisor mayor que su raíz, tiene otro menor que ya se habría encontrado. Probar hasta la raíz basta: para el 5, el 3 y el 4 sobran.',
      lineas: [3, 9, 10],
      en: { linea: 9, vez: 4 },
      escena,
      pie: 'El marco de la prueba de primalidad.',
    },
    {
      tag: 'DOS PRUEBAS',
      titulo: 'Y para el 5 basta una división',
      cuerpo: 'Se divide una sola vez: 5 % 2 deja resto, así que i sube a 3. Pero 3 * 3 son 9, que ya pasa de 5, y el bucle acaba sin más divisiones.',
      aviso: 'Cuando el resto SÍ es cero, la función sale con 0 por el return de dentro del bucle, sin seguir probando: con un divisor basta para descartarlo.',
      lineas: [10, 12, 13, 14],
      en: { linea: 14, vez: 1 },
      escena,
      pie: 'El divisor probado, antes de subir.',
    },
    {
      tag: 'ES PRIMO',
      titulo: 'Y si llega al final, lo es',
      cuerpo: 'Salir del while sin haber encontrado divisor es la prueba. El if de n < 2 de arriba descarta el 0 y el 1, que no son primos y no los cubre el bucle.',
      lineas: [7, 8, 16],
      en: { linea: 16, vez: 3 },
      escena,
      pie: 'El número que ha pasado la prueba.',
    },
    {
      tag: 'SUMAR',
      titulo: 'Del 2 hasta n, los dos inclusive',
      cuerpo: 'El bucle de main arranca en 2 —el primer primo— y la condición lleva el igual, porque n también cuenta si es primo. Para 5: 2 + 3 + 5 = 10.',
      lineas: [53, 54, 55, 57],
      en: { linea: 54, vez: 3 },
      escena,
      pie: 'La suma, ya completa.',
    },
  ],
}
