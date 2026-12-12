import { arc, badge } from '../../components/iso/scenes.js'
import { varDe, numDe } from './_lib/paso.js'

/* Cuatro escenas, una por fase: los tres argumentos como texto, la conversión
   dígito a dígito, la tabla de operadores con la rama que se cumple, y la
   recursión que devuelve el número a texto. La traza de un ejercicio
   aritmético son dos o tres escalares; el dibujo tiene que venir de lo que el
   código DECIDE en cada fase, no de las variables que haya en ese instante.

   Todo lo que aparece sale de las variables del paso o de los argumentos, y
   `verificar` congela el caso. La única excepción está marcada: el compás del
   error dibuja la rama que no se ejecuta, porque habla justo de ella. */

const ARGS = ['6', '*', '7']
const RESULT = 42
const OPS = ['+', '-', '*', '/', '%']

/* El trazador guarda un char como «* (42)»: el glifo y su código. */
const car = (paso, nombre) => {
  const v = varDe(paso, nombre)
  return v === null ? null : String(v).trim().charAt(0)
}

/** Fase 1: tres argumentos, los tres texto. */
const entrada = (paso) => {
  const a = numDe(paso, 'a')
  const b = numDe(paso, 'b')
  const op = car(paso, 'op')
  const estado = [
    a === null ? 'por convertir' : `a = ${a}`,
    op === null ? 'por leer' : `op = '${op}'`,
    b === null ? 'por convertir' : `b = ${b}`,
  ]
  return [
    ...ARGS.map((txt, k) => ({
      key: `g${k}`, x: k * 2, y: 0, h: 2,
      label: `"${txt}"`,
      sub: `argv[${k + 1}] · ${estado[k]}`,
      tone: estado[k].includes('por') ? 'ghost' : k === 1 ? 'warn' : 'ok',
      hatch: !estado[k].includes('por'),
    })),
    badge('hd0', 0, 0, 'argc = 4:', '"6"  "*"  "7"', { tone: 'info' }),
  ]
}

/** Fase 2: dentro de ft_atoi, la única línea que hace el trabajo. */
const conversion = (paso) => {
  const result = numDe(paso, 'result') ?? 0
  const antes = Math.floor(result / 10)
  const digito = result % 10
  return [
    { key: 'antes', x: 0, y: 0, h: 1, label: String(antes), sub: 'result antes', tone: 'ghost' },
    { key: 'por10', x: 2, y: 0, h: 1, label: `× 10`, sub: 'desplaza', tone: 'info' },
    { key: 'dig', x: 4, y: 0, h: 2, label: `'${digito}'`, sub: `'${digito}' − '0' = ${digito}`, tone: 'warn' },
    { key: 'res', x: 6, y: 0, h: 2, label: String(result), sub: 'result', tone: 'ok', hatch: true },
    arc('d_at', { x: 4, y: 0, z: 2.2 }, { x: 6, y: 0, z: 2.2 }, 'atoi → int', { tone: 'ok', lift: 52 }),
    badge('hd1', 0, 0, 'conversión:', `${antes} × 10 + ${digito} = ${result}`, { tone: 'ok' }),
  ]
}

/** Fase 3: cinco condiciones en cadena y solo una se cumple. */
const rama = (paso) => {
  const a = numDe(paso, 'a')
  const b = numDe(paso, 'b')
  const op = car(paso, 'op')
  const items = OPS.map((o, k) => ({
    key: `o${k}`, x: k * 2, y: 0, h: o === op ? 2 : 1,
    label: o,
    sub: o === op ? 'elegida ✓' : 'no',
    tone: o === op ? 'accent' : 'ghost',
    hatch: o === op,
  }))
  if (a !== null && b !== null && op) {
    const opIdx = OPS.indexOf(op)
    items.push({
      key: 'cuenta', x: OPS.length * 2 + 1, y: 0, h: 2,
      label: `${a} ${op} ${b}`,
      sub: `= ${RESULT}`,
      tone: 'ok',
      hatch: true,
    })
    if (opIdx >= 0) {
      items.push(arc('d_op', { x: opIdx * 2, y: 0, z: 2.2 }, { x: OPS.length * 2 + 1, y: 0, z: 2.2 }, `${a} ${op} ${b} = ${RESULT}`, { tone: 'ok', lift: 56 }))
    }
    items.push(badge('hd2', 0, 0, 'rama activa:', `op == '${op}' → ${RESULT} ✓`, { tone: 'ok' }))
  }
  return items
}

/* El compás del error habla de la rama que NO se ejecuta: no se puede trazar
   una división por cero, así que la escena la dibuja como hipótesis. */
const error = () => [
  { key: 'op', x: 0, y: 0, h: 2, label: '/', sub: "si op == '/'", tone: 'warn' },
  { key: 'b', x: 2, y: 0, h: 1, label: '0', sub: 'y b == 0', tone: 'err' },
  { key: 'cond', x: 4, y: 0, h: 2, label: 'b != 0', sub: 'falsa ✗', tone: 'err' },
  { key: 'salida', x: 6, y: 0, h: 2, label: 'Error', sub: 'protege crash', tone: 'err', hatch: true },
  arc('d_err', { x: 2, y: 0, z: 2.2 }, { x: 6, y: 0, z: 2.2 }, '÷0 bloqueada', { tone: 'err', lift: 56 }),
  badge('hde', 0, 0, 'guarda:', 'evita SIGFPE (división por 0)', { tone: 'err' }),
]

/** Fase 4: la recursión que saca los dígitos en orden. */
const salida = (paso) => {
  const n = numDe(paso, 'n') ?? 0
  const digitos = String(RESULT).split('')
  const cadena = []
  for (let v = RESULT; v >= 1; v = Math.floor(v / 10)) cadena.push(v)
  const items = cadena.map((v, k) => ({
    key: `f${k}`, x: k * 2, y: 0, h: 2,
    label: String(v),
    sub: `putnbr(${v})`,
    tone: v === n ? 'accent' : 'info',
    hatch: v === n,
  }))
  digitos.forEach((d, k) => {
    const escrito = Number(String(RESULT).slice(0, k + 1)) < n
    items.push({
      key: `d${k}`, x: cadena.length * 2 + k, y: 0, h: 1,
      label: d,
      sub: escrito ? 'escrito ✓' : 'pendiente',
      tone: escrito ? 'ok' : 'ghost',
    })
  })
  items.push(arc('d_rec', { x: 0, y: 0, z: 2.2 }, { x: 2, y: 0, z: 2.2 }, '÷ 10', { tone: 'info', lift: 52 }))
  items.push(badge('hd3', 0, 0, 'salida:', `"${RESULT}" dígito a dígito`, { tone: 'ok' }))
  return items
}

const escena = (paso) => {
  const fn = paso?.functionName || 'main'
  if (fn === 'ft_atoi') return conversion(paso)
  if (fn === 'ft_putnbr') return salida(paso)
  return (paso?.line ?? 0) >= 53 ? rama(paso) : entrada(paso)
}

export const verificar = (recorrido) => {
  if (JSON.stringify(recorrido.args) !== JSON.stringify(ARGS)) return false
  return recorrido.stdout.trim() === String(RESULT)
}

export default {
  titulo: 'do_op',
  idea: 'Una calculadora de tres argumentos: dos conversiones de texto a número, una rama por operación, y la vuelta a texto.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Tres argumentos, todos texto',
      cuerpo: 'En la línea de comandos no hay números: hay cadenas. «6», «*» y «7» llegan como texto y el programa tiene que convertir dos de ellos y leer el tercero como carácter.',
      aviso: 'Si argc no es exactamente 4, lo único que se imprime es el salto de línea. Un argumento de más también es error.',
      lineas: [38, 45, 46, 47, 48],
      en: { linea: 39 },
      escena,
      pie: 'Lo que se escribió en el terminal.',
    },
    {
      tag: 'TEXTO A NÚMERO',
      titulo: 'result * 10 + el dígito',
      cuerpo: 'ft_atoi recorre la cadena y en cada dígito multiplica lo acumulado por diez antes de sumar el nuevo. «6» son seis vueltas de nada: un dígito, una vuelta.',
      lineas: [3, 18, 19],
      en: { linea: 19, vez: 1 },
      escena,
      pie: 'El marco de la conversión.',
    },
    {
      tag: 'EL OPERADOR',
      titulo: 'argv[2][0] es un char',
      cuerpo: 'El operador se guarda como carácter, no como cadena. Así la comparación de abajo es un == contra «+» y no una llamada a una función de comparar cadenas.',
      lineas: [42, 51],
      en: { linea: 51 },
      escena,
      pie: 'El primer operando, ya convertido.',
    },
    {
      tag: 'LA RAMA',
      titulo: 'Cinco condiciones, una se cumple',
      cuerpo: 'op vale «*», así que entra en la tercera rama y result pasa a ser 42. Cada operación es una línea; lo difícil del ejercicio no es la aritmética.',
      lineas: [53, 55, 57, 58],
      en: { linea: 58 },
      escena,
      pie: 'Las cinco ramas y la que se cumple.',
    },
    {
      tag: 'EL ERROR',
      titulo: 'Dividir por cero no es una operación',
      cuerpo: 'Fíjate en que las ramas de / y % llevan && b != 0 pegado. Sin eso el programa no da un resultado malo: aborta con una excepción de la CPU.',
      aviso: 'Un operador desconocido y una división por cero caen en el mismo else y escriben «Error». Son los dos casos que más se olvidan.',
      lineas: [59, 61, 63, 64, 65, 66],
      en: { linea: 58 },
      escena: error,
      pie: 'Los operandos de la rama que sí se cumplió.',
    },
    {
      tag: 'NÚMERO A TEXTO',
      titulo: 'Y la vuelta: 42 en dos caracteres',
      cuerpo: 'write solo manda bytes, así que hay que deshacer la conversión. ft_putnbr se llama a sí misma con 42 / 10 para sacar el 4 antes del 2.',
      lineas: [23, 32, 33, 34, 35],
      en: { linea: 34, vez: 1 },
      escena,
      pie: 'El dígito, ya convertido en carácter.',
    },
  ],
}
