/* EL EJERCICIO QUE SE HABÍA QUEDADO SIN LECCIÓN
   ---------------------------------------------
   Los otros 55 guiones existían y este no. El barrido decía «✓ todos limpios»
   porque recorre los guiones que hay, no los ejercicios que hay: una
   comprobación que no puede fallar por lo que falta. La traza de repeat_alpha
   llevaba generada todo el tiempo; lo que no había era quién la explicara. */

import { arc, badge, callout, charRow, displayChar } from '../../components/iso/scenes.js'
import { numDe } from './_lib/paso.js'

/* La posición de la letra en su alfabeto, que es justo lo que el ejercicio
   cuenta. Lo que no es letra vale 1: sale una vez y ya. */
const alfa = (c) => {
  if (c >= 'a' && c <= 'z') return c.charCodeAt(0) - 96
  if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 64
  return 1
}

const entrada = (recorrido) => String((recorrido?.args || [])[0] ?? '')

/* Entrada arriba, salida delante. Es lo único que la traza por sí sola no
   sabe dibujar —el programa escribe con `write`, no guarda la salida en
   ninguna variable— y es justo lo que hace falta ver en el primer compás:
   de «Alex;1;» sale algo cuatro veces más largo.

   Era también la única razón por la que este ejercicio tenía una lección
   escrita a mano en un sistema paralelo. Cubierta aquí, ese sistema sobra. */
const entradaYSalida = (paso, recorrido) => {
  const s = entrada(recorrido)
  if (!s) return []
  const items = charRow(s, { y: 0, prefix: 'e', terminator: true })
  const salida = s.split('').map((c) => c.repeat(alfa(c))).join('')
  const cabe = Math.min(salida.length, 9)
  for (let k = 0; k < cabe; k++) {
    items.push({
      key: `s${k}`, x: k, y: 3, h: 1,
      label: displayChar(salida[k]), tone: 'accent',
    })
  }
  if (salida.length > cabe) {
    items.push({
      key: 'smas', x: cabe, y: 3, h: 1, label: '…',
      sub: `${salida.length} en total`, tone: 'ghost',
    })
  }
  items.push(arc('ra_exp', { x: 1, y: 0, z: 1 }, { x: 4, y: 3, z: 1 }, `'l' → ×12`, { tone: 'accent' }))
  items.push(callout('ce', s.length + 3, 0, 'entra', { dx: 0, dy: -12, tone: 'base' }))
  items.push(callout('cs', cabe + 3, 3, 'sale', { dx: 0, dy: -12, tone: 'ok' }))
  items.push(badge('hra', 0, 0, 'expansión:', `${s.length} chars → ${salida.length} chars`, { tone: 'info' }))
  return items
}

const perfil = (paso, recorrido) => {
  const s = entrada(recorrido)
  if (!s) return []
  const i = numDe(paso, 'i')
  const items = s.split('').map((ch, k) => {
    const n = alfa(ch)
    return {
      key: `c${k}`,
      x: k * 2, y: 0,
      h: Math.min(5, Math.max(1, Math.round(n / 6) + 1)),
      label: displayChar(ch),
      sub: `×${n}`,
      tone: i === null ? 'base' : k < i ? 'ok' : k === i ? 'accent' : 'ghost',
      hatch: k === i,
      pips: i !== null && k < i ? 1 : 0,
    }
  })
  if (i !== null && i >= 0 && i < s.length) {
    const ch = s[i]
    const n = alfa(ch)
    items.push(badge('hrp', 0, 0, `'${displayChar(ch)}':`, `repetir ×${n}`, { tone: n > 1 ? 'accent' : 'warn' }))
  } else {
    items.push(badge('hrp', 0, 0, 'fin:', 'write("\\n") ✓', { tone: 'ok' }))
  }
  return items
}

const copias = (paso, recorrido) => {
  const s = entrada(recorrido)
  const i = numDe(paso, 'i')
  if (i === null || i < 0 || i >= s.length) return []
  const ch = s[i]
  const n = numDe(paso, 'repeat') ?? alfa(ch)
  const hechas = numDe(paso, 'j') ?? 0
  const cabe = Math.min(n, 13)
  const items = []
  for (let k = 0; k < cabe; k++) {
    items.push({
      key: `o${k}`, x: k, y: 0, h: 1,
      label: displayChar(ch),
      tone: k < hechas ? 'ok' : k === hechas ? 'accent' : 'ghost',
      hatch: k === hechas,
    })
  }
  if (n > cabe) items.push({ key: 'omas', x: cabe, y: 0, h: 1, label: '…', tone: 'ghost' })
  items.push(callout('ct', Math.min(n, cabe) + 2, 0,
    `«${displayChar(ch)}» · ${hechas}/${n}`, { dx: 0, dy: -12, tone: 'accent' }))
  items.push(badge('hrc', 0, 0, 'bucle j:', `${hechas} de ${n} copias escritas`, { tone: 'ok' }))
  return items
}

/* La propiedad entera del ejercicio, no un caso concreto: cada carácter
   repetido tantas veces como su posición en el alfabeto, y un \n al final. */
export const verificar = (r) => {
  const s = String((r.args || [])[0] ?? '')
  if (!s) return false
  return r.stdout === s.split('').map((c) => c.repeat(alfa(c))).join('') + '\n'
}

export default {
  titulo: 'repeat_alpha',
  idea: 'Cada letra sale tantas veces como su posición en el alfabeto; lo demás, una sola vez.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Entra una cosa, sale otra más larga',
      cuerpo: 'La «a» sale una vez y la «z» veintiséis. Siete caracteres de entrada se convierten en cuarenta y cinco de salida, y el programa nunca guarda esa salida en ninguna variable: la escribe carácter a carácter según la produce.',
      lineas: [15, 16],
      en: { linea: 15 },
      escena: entradaYSalida,
      pie: 'Arriba lo que entra, delante lo que sale.',
    },
    {
      tag: 'LA LETRA',
      titulo: 'Se copia el carácter, no su sitio',
      cuerpo: 'c = argv[1][i] guarda una copia. El write de más abajo escribe &c, la dirección de esa copia, no la de la cadena: por eso el bucle de dentro puede repetirla sin tocar el original.',
      lineas: [18],
      en: { linea: 18, vez: 1 },
      escena: perfil,
      pie: 'El cursor en la primera letra.',
    },
    {
      tag: 'CUÁNTAS VECES',
      titulo: "c - 'a' + 1 convierte letra en cuenta",
      cuerpo: 'Restar la primera letra del bloque baja la minúscula a 0..25; el +1 lo pasa a 1..26, que es lo que se quiere contar. La «l» es la duodécima y sale doce veces.',
      lineas: [19, 20],
      en: { linea: 20, vez: 1 },
      escena: perfil,
      pie: 'La «l» pesa doce.',
    },
    {
      tag: 'EL BUCLE DE DENTRO',
      titulo: 'Una escritura por copia',
      cuerpo: 'write hace una llamada al sistema por cada carácter. No es el bucle de fuera el que marca el coste del programa, sino la suma de todos los `repeat`.',
      lineas: [25, 26, 27, 28, 29, 30],
      en: { linea: 28, vez: 3 },
      escena: copias,
      pie: 'La letra en curso, repitiéndose.',
    },
    {
      tag: 'DOS BLOQUES',
      titulo: "Y las mayúsculas usan 'A'",
      cuerpo: 'Mayúsculas y minúsculas son dos tramos distintos de la tabla ASCII, separados por 32. Restar la base equivocada da números fuera de 1..26 y el bucle de dentro escribe de más o nada.',
      aviso: 'El else final es el que salva el ejercicio: sin él, `repeat` se queda con el valor de la vuelta anterior y los signos se repiten tantas veces como la última letra.',
      lineas: [21, 22, 23, 24],
      en: { linea: 24, vez: 1 },
      escena: perfil,
      pie: 'Un carácter que no es letra: una sola copia.',
    },
    {
      tag: 'EL SALTO',
      titulo: 'El \\n va fuera de todo',
      cuerpo: 'Está después del while de fuera, así que se escribe una sola vez y también cuando no hay argumentos. Dentro del bucle saldría un salto por letra.',
      lineas: [32, 33],
      en: { linea: 33 },
      escena: perfil,
      pie: 'Todas las letras ya escritas.',
    },
  ],
}
