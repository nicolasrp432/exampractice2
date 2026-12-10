import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planScene, sceneAt, pareceDeBits, variablesDeBits, textoDeValor } from './sceneFromTrace.js'

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data')

const paso = (line, vars) => ({
  line, functionName: 'main',
  variables: Object.entries(vars).map(([name, [type, value, changed = false]]) => ({
    name, type, value: String(value), changed,
  })),
})

/** Traza típica: recorrer una cadena con i, acumulando en c. */
const traza = [
  paso(15, { s: ['char *', 'abc'], i: ['int', 0], total: ['int', 0] }),
  paso(16, { s: ['char *', 'abc'], i: ['int', 1, true], total: ['int', 1, true] }),
  paso(16, { s: ['char *', 'abc'], i: ['int', 2, true], total: ['int', 2, true] }),
]

test('el reparto sale de los datos, no del nombre del ejercicio', () => {
  const plan = planScene(traza)
  assert.deepEqual(plan.carriles.map((c) => c.nombre), ['s'])
  assert.deepEqual(plan.indices.map((c) => c.nombre), ['i'], 'i se mueve y se llama como índice')
  assert.deepEqual(plan.contadores.map((c) => c.nombre), ['total'])
})

test('un entero que no se mueve no es un cursor aunque se llame n', () => {
  const t = [paso(1, { s: ['char *', 'ab'], n: ['int', 5] }), paso(2, { s: ['char *', 'ab'], n: ['int', 5] })]
  const plan = planScene(t)
  assert.deepEqual(plan.indices, [], 'una constante no es un cursor')
  assert.deepEqual(plan.contadores.map((c) => c.nombre), ['n'])
})

test('un puntero sin contenido no se dibuja como cadena', () => {
  const plan = planScene([paso(1, { argv: ['char *', '0x7ffe1234'] })])
  assert.deepEqual(plan.carriles, [], 'una dirección no es una cadena')
})

test('el reparto es el mismo en todos los pasos', () => {
  const plan = planScene(traza)
  const formas = traza.map((p) => sceneAt(plan, p).filter((x) => !x.type).map((x) => x.key).join(','))
  assert.equal(new Set(formas).size, 1, 'la escena no debe cambiar de forma entre pasos')
})

test('el cursor se coloca en la celda que marca el índice', () => {
  const plan = planScene(traza)
  const items = sceneAt(plan, traza[1])
  const cursor = items.find((x) => x.key === 'p_i')
  assert.ok(cursor, 'debe haber puntero para i')
  assert.equal(cursor.x, 1, 'i = 1 → celda 1')
  const celda = items.find((x) => x.key === 's_s_1')
  assert.equal(celda.tone, 'accent', 'la celda apuntada va resaltada')
})

test('con carril, los escalares no se dibujan: ya están en la tabla', () => {
  // Un número dentro de un cubo es una tabla con pasos de más. El diagrama se
  // reserva para lo que una tabla no puede enseñar: la estructura recorrida.
  const items = sceneAt(planScene(traza), traza[1])
  assert.equal(items.find((x) => x.key === 'k_total'), undefined)
  assert.ok(items.some((x) => x.key?.startsWith('s_s_')), 'el carril sí')
})

test('sin carril, los números se dibujan como barras y se resalta el que cambió', () => {
  const t = [
    paso(1, { a: ['int', 12], b: ['int', 8] }),
    paso(2, { a: ['int', 4, true], b: ['int', 8] }),
  ]
  const plan = planScene(t)
  assert.equal(plan.carriles.length, 0)
  const items = sceneAt(plan, t[1])
  const barras = items.filter((x) => x.key?.startsWith('n_'))
  assert.equal(barras.length, 2)
  assert.deepEqual(barras.map((b) => b.sub).sort(), ['a', 'b'])
  assert.equal(barras.find((b) => b.sub === 'a').tone, 'accent')
  assert.equal(barras.find((b) => b.sub === 'b').tone, 'base')
  // La altura es la magnitud: 8 debe ser más alto que 4.
  assert.ok(barras.find((b) => b.sub === 'b').h > barras.find((b) => b.sub === 'a').h)
})

test('un índice fuera de la cadena no pinta cursor', () => {
  const plan = planScene(traza)
  const items = sceneAt(plan, paso(9, { s: ['char *', 'abc'], i: ['int', 99], total: ['int', 0] }))
  assert.equal(items.find((x) => x.key === 'p_i'), undefined)
})

test('modo bits dibuja el byte en vez de la celda', () => {
  const t = [paso(1, { octet: ['int', 5] }), paso(2, { octet: ['int', 6, true] })]
  const items = sceneAt(planScene(t, { bits: true }), t[1])
  const bits = items.filter((x) => x.key?.startsWith('b_octet_'))
  assert.equal(bits.length, 8)
  assert.equal(bits.map((b) => b.label).join(''), '00000110', '6 = 00000110')
})

test('lo de bits lo decide el código, no el nombre', () => {
  assert.equal(pareceDeBits('unsigned char octet; x = octet >> 1 & 1;'), true)
  assert.equal(pareceDeBits('int i; i = i + 1;'), false)
})

test('si el trazador solo tiene la dirección de argv, los args entran como carril', () => {
  // repeat_alpha recorre argv[1][i], pero el instrumentador guarda argv como
  // 0x7ffe…: sin esto, el dibujo se queda sin lo único que el bucle recorre.
  const t = [paso(18, { argv: ['char *', '0x7ffe1234'], i: ['int', 0] }),
             paso(18, { argv: ['char *', '0x7ffe1234'], i: ['int', 1, true] })]
  const plan = planScene(t, { args: ['abc'] })
  assert.deepEqual(plan.carriles.map((c) => c.nombre), ['argv[1]'])
  const items = sceneAt(plan, t[1])
  assert.equal(items.filter((x) => x.key?.startsWith('s_argv[1]_')).length, 4, 'abc + \\0')
  assert.equal(items.find((x) => x.key === 'p_i')?.x, 1, 'i=1 apunta a la celda 1')
})

test('si ya hay una cadena de verdad, no se inventa el carril de argv', () => {
  const t = [paso(1, { s: ['char *', 'hola'] }), paso(2, { s: ['char *', 'hola'] })]
  const plan = planScene(t, { args: ['otra'] })
  assert.deepEqual(plan.carriles.map((c) => c.nombre), ['s'])
})

test('cada función tiene su propio reparto y su propia escala', () => {
  // En `tab_mult`, `main` tiene `n = 9` y `ft_putnbr` recibe un parámetro que
  // también se llama `n` y llega a 81. Agrupadas por nombre, la escala de las
  // barras salía 81 y las dos barras de `main` se dibujaban planas.
  const mezcla = [
    { line: 30, functionName: 'main', variables: [
      { name: 'n', type: 'int', value: '9' }, { name: 'i', type: 'int', value: '2' }] },
    { line: 31, functionName: 'main', variables: [
      { name: 'n', type: 'int', value: '9' }, { name: 'i', type: 'int', value: '3' }] },
    { line: 12, functionName: 'ft_putnbr', variables: [{ name: 'n', type: 'int', value: '81' }] },
  ]
  const plan = planScene(mezcla)
  assert.equal(plan.marcos.get('main').escala, 9, 'main no debe heredar el 81 de ft_putnbr')
  assert.equal(plan.marcos.get('ft_putnbr').escala, 81)

  // Y el dibujo de un paso de `main` usa la escala de `main`: con 9 de tope,
  // la barra del 9 llega arriba del todo en vez de quedarse en el suelo.
  const alturas = sceneAt(plan, mezcla[0]).map((it) => it.h)
  assert.equal(Math.max(...alturas), 6, 'el valor máximo del marco llena la barra')
})

test('dentro de una función solo se dibujan sus variables', () => {
  const mezcla = [
    { line: 30, functionName: 'main', variables: [{ name: 'total', type: 'int', value: '4' }] },
    { line: 12, functionName: 'ayuda', variables: [{ name: 'k', type: 'int', value: '7' }] },
  ]
  const plan = planScene(mezcla)
  assert.deepEqual(sceneAt(plan, mezcla[1]).map((it) => it.sub), ['k'])
})

test('argc y argv no se dibujan: son el arranque, no el algoritmo', () => {
  const conArgs = [
    { line: 10, functionName: 'main', variables: [
      { name: 'argc', type: 'int', value: '2' },
      { name: 'argv', type: 'char **', value: '0x7ffd1234' },
      { name: 'total', type: 'int', value: '4' }] },
  ]
  assert.deepEqual(sceneAt(planScene(conArgs), conArgs[0]).map((it) => it.sub), ['total'])
})

test('un array de enteros se dibuja como fila de barras, y los escalares no la pisan', () => {
  const pasos = [
    { line: 5, functionName: 'sort', variables: [
      { name: 'tab', type: 'int[]', value: '[3,2,1]' },
      { name: 'i', type: 'int', value: '0', changed: true },
      { name: 'temp', type: 'int', value: '3' },
    ] },
    { line: 6, functionName: 'sort', variables: [
      { name: 'tab', type: 'int[]', value: '[2,3,1]' },
      { name: 'i', type: 'int', value: '1', changed: true },
      { name: 'temp', type: 'int', value: '3' },
    ] },
  ]
  const plan = planScene(pasos)
  const marco = plan.marcos.get('sort')
  assert.equal(marco.arrays.length, 1, '`tab` debería tener carril propio')
  assert.deepEqual(marco.indices.map((x) => x.nombre), ['i'], '`i` recorre el array: es cursor')

  const items = sceneAt(plan, pasos[1])
  const barras = items.filter((it) => it.key?.startsWith('a_tab_'))
  assert.deepEqual(barras.map((b) => b.label), ['2', '3', '1'])
  assert.equal(barras[1].tone, 'accent', 'la celda que señala el cursor va resaltada')

  // `size` y `temp` se dibujaban en x=0,y=0: la misma celda que `tab[0]`.
  const celdas = items.filter((it) => it.type !== 'callout').map((it) => `${it.x},${it.y}`)
  assert.equal(new Set(celdas).size, celdas.length, 'ningún cubo puede ocupar la celda de otro')
})

test('un puntero que avanza deja la cadena quieta y mueve el cursor', () => {
  // `ft_atoi` no lleva índice: avanza `str` con `str++`. El carril redibujaba
  // una cadena más corta en cada paso —`-42`, `42`, `2`— y el alumno perdía
  // de vista dónde empezó y cuánto llevaba recorrido.
  const paso = (valor) => ({
    line: 5, functionName: 'ft_atoi',
    variables: [{ name: 'str', type: 'char *', value: valor }],
  })
  const pasos = [paso('-42'), paso('42'), paso('2')]
  const plan = planScene(pasos)
  const marco = plan.marcos.get('ft_atoi')
  assert.equal(marco.carriles[0].base, '-42', 'la cadena de referencia es la más larga')

  const items = sceneAt(plan, pasos[2])
  const celdas = items.filter((i) => i.key?.startsWith('s_str_')).map((i) => i.label)
  assert.deepEqual(celdas, ['-', '4', '2', '\\0'], 'se dibuja la cadena entera, no el resto')
  // El rótulo es `*str` y no `str = 2`: `str` no vale 2, vale una dirección, y
  // el 2 es lo que ha avanzado. Quien lee `str = 2` aprende el error que
  // arruina los ejercicios de punteros. Dónde está se dice con la flecha.
  const cursor = items.find((i) => i.type === 'callout' && i.text === '*str')
  assert.ok(cursor, 'el puntero que anda se rotula con lo que hay en la casilla')
  assert.equal(cursor.x, 2, 'y la flecha cae en lo que lleva avanzado')
})

test('una cadena que se modifica no se confunde con un puntero que avanza', () => {
  // `ulstr` cambia la cadena en el sitio: `Hello` → `hEllo`. Ninguna es sufijo
  // de otra, así que se dibuja la de ahora y no una base que ya no existe.
  const paso = (valor) => ({
    line: 5, functionName: 'ulstr',
    variables: [{ name: 's', type: 'char *', value: valor }],
  })
  const pasos = [paso('Hello'), paso('hello'), paso('hEllo')]
  const plan = planScene(pasos)
  assert.equal(plan.marcos.get('ulstr').carriles[0].base, null)
  const celdas = sceneAt(plan, pasos[2]).filter((i) => i.key?.startsWith('s_s_')).map((i) => i.label)
  assert.deepEqual(celdas, ['h', 'E', 'l', 'l', 'o', '\\0'])
})

test('una lista enlazada se dibuja como cadena de nodos que acaba en NULL', () => {
  // El NULL no es decoración: es la condición de parada del `while (lst)`, y
  // sin dibujarlo el alumno no ve POR QUÉ el bucle termina.
  const lista = (v) => ['str[]', v]
  const pasos = [
    paso(8, { begin_list: lista('\u0001a\u0001b\u0001c'), count: ['int', 0] }),
    paso(15, { begin_list: lista('\u0001b\u0001c'), count: ['int', 1, true] }),
    paso(15, { begin_list: lista('\u0001c'), count: ['int', 2, true] }),
    paso(15, { begin_list: ['puntero', 'NULL'], count: ['int', 3, true] }),
  ]
  const plan = planScene(pasos)
  assert.deepEqual(plan.nodos.map((n) => n.nombre), ['begin_list'])

  const celdas = (i) => sceneAt(plan, pasos[i]).filter((x) => /^nd_/.test(x.key)).map((x) => x.label)
  assert.deepEqual(celdas(0), ['a', 'b', 'c', 'NULL'])
  assert.deepEqual(celdas(1), ['b', 'c', 'NULL'], 'el puntero avanzó: queda un nodo menos')
  assert.deepEqual(celdas(3), ['NULL'], 'al final solo queda el NULL que para el bucle')
})

test('quien acaba en NULL no pierde su fila', () => {
  // El reparto se decidía por el ÚLTIMO valor. `begin_list` termina valiendo
  // NULL —es la condición de salida—, así que en su último paso parecía un
  // puntero cualquiera y `ft_list_size` se quedaba dibujando solo el contador.
  const pasos = [
    paso(8, { s: ['char *', 'abc'] }),
    paso(9, { s: ['puntero', 'NULL'] }),
  ]
  assert.deepEqual(planScene(pasos).carriles.map((c) => c.nombre), ['s'])
})

test('los nodos llegan separados por 0x01, no como JSON dentro de JSON', () => {
  // Anidar comillas rompía el valor entero: una carga con `"` dejaba el JSON
  // del paso en `"head":"["`. El separador es un byte que el texto no lleva.
  const uno = (v) => ({ name: 'l', type: 'str[]', value: v, changed: false })
  const celdas = (v) =>
    sceneAt(planScene([{ line: 1, functionName: 'main', variables: [uno(v)] }]),
      { line: 1, functionName: 'main', variables: [uno(v)] })
      .filter((x) => /^nd_/.test(x.key)).map((x) => x.label)

  assert.deepEqual(celdas('\u0001di "hola"'), ['di "hola"', 'NULL'], 'una comilla en la carga no rompe nada')
  assert.deepEqual(celdas('\u0001a\u0001…'), ['a', '…'], 'la lista seguía: se dice con la celda fantasma')
  // Una carga vacía se pinta `""` a propósito: una celda en blanco parecería
  // un hueco del dibujo y no un nodo con una cadena vacía dentro.
  assert.deepEqual(celdas('\u0001'), ['""', 'NULL'], 'un nodo con carga vacía sigue siendo un nodo')
})

test('un ejercicio de bits escrito con aritmética también dibuja bits', () => {
  // `reverse_bits` no usa ni un `<<`: hace `bit = bit * 2 + octet % 2` y
  // `octet = octet / 2`, que es exactamente desplazar y leer el bit bajo.
  // Se quedaba sin dibujo. Lo sigue decidiendo el código, no el nombre.
  assert.equal(pareceDeBits('unsigned char reverse_bits(unsigned char octet)\n{\n\tbit = bit * 2 + octet % 2;\n\toctet = octet / 2;\n}'), true)
  // Y `print_hex` hace lo mismo en base 16: no es un ejercicio de bits.
  assert.equal(pareceDeBits('void ft_puthex(unsigned int n)\n{\n\tif (n >= 16)\n\t\tft_puthex(n / 16);\n\twrite(1, &base[n % 16], 1);\n}'), false)
})

/* ── Modo bits ───────────────────────────────────────────────────────────────
   El dibujo solo miraba los ENTEROS, y el byte del que va el ejercicio es casi
   siempre un `unsigned char octet`. Resultado medido sobre los 56 recorridos:
   `swap_bits` no dibujaba nada, y `print_bits` dibujaba como byte su índice de
   bucle —`i = 7` pintado `00000111`, que no dice nada del algoritmo— mientras
   el octeto no salía. */

const pasoBits = (vars) => ({
  line: 4, functionName: 'print_bits',
  variables: vars.map(([name, type, value]) => ({ name, type, value, changed: false })),
})

test('el byte de un ejercicio de bits es el char, no el índice', () => {
  // El trazador escribe los chars como `\u0001 (1)`: el byte y su valor.
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)'], ['i', 'int', '7']])]
  const plan = planScene(pasos, { bits: true, args: [] })
  const esc = sceneAt(plan, pasos[0])
  const bits = esc.filter((c) => String(c.key).startsWith('b_octet_'))
  assert.equal(bits.map((c) => c.label).join(''), '00000010', 'no dibuja el octeto')
  assert.equal(esc.filter((c) => String(c.key).startsWith('b_i_')).length, 0, 'dibuja el índice como byte')
})

test('el índice señala qué bit se está mirando', () => {
  // La estructura quieta y el cursor moviéndose: el mismo recurso que ya usan
  // las cadenas y los arrays. `bitRow` va del bit 7 al 0, así que el bit k
  // está en la columna 7-k.
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)'], ['i', 'int', '6']])]
  const plan = planScene(pasos, { bits: true, args: [] })
  const cur = sceneAt(plan, pasos[0]).find((c) => String(c.key).startsWith('pb_octet_i'))
  assert.ok(cur, 'no hay cursor')
  assert.equal(cur.text, 'i = 6')
  assert.equal(cur.x, 1, 'el bit 6 es la segunda columna')
})

test('solo se dibuja como byte lo que el código manipula bit a bit', () => {
  // `print_bits` tiene dos chars en el marco: el octeto que descompone y el
  // `c` que imprime ('0' o '1'). Los dos SON bytes, y dibujar los dos ponía
  // en pantalla `00110000` —el ASCII del cero— compitiendo con el octeto.
  const fuente = 'void print_bits(unsigned char octet) { char c = (octet >> i & 1) + 48; write(1, &c, 1); }'
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)'], ['c', 'char', '0 (48)'], ['i', 'int', '6']])]
  const plan = planScene(pasos, { fuente, args: [] })
  // Pertenencia y no igualdad exacta: el reconocedor es una expresión
  // regular sobre C, y en `octet >> i & 1` también se queda con `i`. Da
  // igual, porque un índice no se dibuja nunca como byte (lo filtra
  // `esByteDeBits`). Lo que no puede fallar es esto: el octeto entra y el
  // char que se imprime no.
  assert.ok(plan.bitVars.has('octet'), 'pierde el octeto')
  assert.ok(!plan.bitVars.has('c'), 'cuela el `&c` de write como si fuera un and')
  const esc = sceneAt(plan, pasos[0])
  assert.equal(esc.filter((x) => String(x.key).startsWith('b_octet_')).length, 8)
  assert.equal(esc.filter((x) => String(x.key).startsWith('b_c_')).length, 0, 'dibuja el char impreso')
})

test('sin fuente se dibujan todos los bytes: mejor de más que nada', () => {
  // El guion de auditoría y las pruebas llaman sin fuente. Dejar la escena
  // vacía ahí sería peor que el ruido que acabamos de quitar.
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)']])]
  const esc = sceneAt(planScene(pasos, { bits: true, args: [] }), pasos[0])
  assert.equal(esc.filter((x) => String(x.key).startsWith('b_octet_')).length, 8)
})

test('`% 2` y `/ 2` cuentan como manipular bits', () => {
  // Es como se escribe la descomposición binaria sin operadores de bits, y
  // `pareceDeBits` ya lo reconoce para activar el modo.
  assert.deepEqual([...variablesDeBits('while (n > 0) { bit = n % 2; n = n / 2; }')].sort(), ['n'])
})

test('un índice fuera de 0..7 no señala nada', () => {
  // Si `i` ya salió del bucle, señalar una columna que no existe sería mentir.
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)'], ['i', 'int', '-1']])]
  const plan = planScene(pasos, { bits: true, args: [] })
  assert.equal(sceneAt(plan, pasos[0]).filter((c) => String(c.key).startsWith('pb_')).length, 0)
})

test('los 56 recorridos dibujan algo', () => {
  // La propiedad que importa: ningún ejercicio se queda sin apoyo visual.
  // Medido, `swap_bits` se quedaba sin él —es una sola expresión y su única
  // variable es un char—.
  const sinDibujo = []
  for (const f of readdirSync(join(BASE, 'lecciones'))) {
    const d = JSON.parse(readFileSync(join(BASE, 'lecciones', f), 'utf8'))
    const pasos = (d.pasos || []).map((p) => ({
      line: p.line, functionName: p.fn,
      variables: (p.vars || []).map(([n, t, v, c]) => ({ name: n, type: t, value: v, changed: c === 1 })),
    }))
    const plan = planScene(pasos, { bits: pareceDeBits(d.fuente || ''), args: d.args || [] })
    const dibuja = pasos.some((paso) => (sceneAt(plan, paso) || []).some((c) => c.type !== 'callout'))
    if (!dibuja) sinDibujo.push(d.id)
  }
  assert.deepEqual(sinDibujo, [])
})

test('casi ningún PASO deja el escenario en blanco', () => {
  // Que un ejercicio dibuje «algo» no basta: `max` dibujaba su array casi
  // todo el rato y abría con SEIS pasos seguidos con la caja vacía, que es
  // justo donde el alumno le da a «ver la solución ejecutándose».
  //
  // Medido antes de arreglarlo: 55 pasos en blanco de 1709, en 13 ejercicios.
  const enBlanco = []
  let total = 0
  for (const f of readdirSync(join(BASE, 'lecciones'))) {
    const d = JSON.parse(readFileSync(join(BASE, 'lecciones', f), 'utf8'))
    const pasos = (d.pasos || []).map((p) => ({
      line: p.line, functionName: p.fn,
      variables: (p.vars || []).map(([n, t, v, c]) => ({ name: n, type: t, value: v, changed: c === 1 })),
    }))
    const plan = planScene(pasos, { fuente: d.fuente, args: d.args || [] })
    pasos.forEach((paso, i) => {
      total++
      if (!(sceneAt(plan, paso) || []).length) enBlanco.push(`${d.id}#${i} L${paso.line} (${paso.functionName})`)
    })
  }
  assert.ok(total > 1500, `solo se recorrieron ${total} pasos`)

  // Los que quedan, y por qué no tienen arreglo por esta vía:
  //  · ft_swap: son la llave y `int tmp;` DENTRO de `ft_swap`, donde no hay
  //    `argv` ni nada con valor todavía. Dibujar ahí los argumentos del
  //    programa sería enseñar el estado de otro marco.
  //  · fizzbuzz: no recibe argumentos, así que no hay línea de comandos que
  //    pintar, y en esas dos líneas no hay ninguna variable viva.
  const permitidos = /^(ft_swap|fizzbuzz)#/
  const inesperados = enBlanco.filter((x) => !permitidos.test(x))
  assert.deepEqual(inesperados, [], 'pasos nuevos con el escenario vacío')
  assert.ok(enBlanco.length <= 4, `pasos en blanco: ${enBlanco.length} (${enBlanco.join(', ')})`)
})

test('una cadena corta de verdad se dibuja; la inventada de argv no', () => {
  // `do_op 6 + 7` llama a `ft_atoi("6")`. Descartar ese carril por medir uno
  // dejaba el marco en blanco tres pasos seguidos, porque `result` y `sign`
  // todavía no existen. Una celda con el "6" dice de dónde sale el número.
  const corto = [
    { line: 4, functionName: 'ft_atoi', variables: [{ name: 'str', type: 'char *', value: '6' }] },
    { line: 5, functionName: 'ft_atoi', variables: [{ name: 'str', type: 'char *', value: '6' }] },
  ]
  assert.deepEqual(planScene(corto).carriles.map((c) => c.nombre), ['str'])

  // El inventado sigue descartándose: en `tab_mult 9` era una celda quieta con
  // el "9" mientras los cursores iban del 1 al 9 por fuera.
  const inventado = [
    { line: 1, functionName: 'main', variables: [{ name: 'argv', type: 'char *', value: '0x1' }, { name: 'i', type: 'int', value: '0' }] },
    { line: 2, functionName: 'main', variables: [{ name: 'argv', type: 'char *', value: '0x1' }, { name: 'i', type: 'int', value: '1', changed: true }] },
  ]
  assert.deepEqual(planScene(inventado, { args: ['9'] }).carriles.map((c) => c.nombre), [])
})

test('un char de control se lee por su código, no por su glifo', () => {
  // `./print_bits 2` guarda un `unsigned char` que vale 2, y 2 es STX. La
  // tabla de Estado enseñaba el glifo crudo: un cuadradito que no dice nada.
  assert.equal(textoDeValor({ type: 'char', value: '\u0002 (2)' }), '\\x02 (2)')
  assert.equal(textoDeValor({ type: 'char', value: 'H (72)' }), 'H (72)')
  // Los que ya tenían símbolo propio lo conservan.
  assert.equal(textoDeValor({ type: 'char', value: '  (32)' }), '␣ (32)')
  // Y un entero no se toca.
  assert.equal(textoDeValor({ type: 'int', value: '42' }), '42')
})

test('el bit que se mira se enciende en el octeto, no solo en la flecha', () => {
  // `print_bits` son 34 pasos. Sin esto las ocho casillas no cambiaban nunca:
  // el tono lo fijaba el valor del bit, y el alumno veía dos dibujos en todo
  // el recorrido.
  const pasos = [pasoBits([['octet', 'char', '\u0002 (2)'], ['i', 'int', '5']])]
  const plan = planScene(pasos, { bits: true, args: [] })
  const celdas = sceneAt(plan, pasos[0]).filter((c) => String(c.key).startsWith('b_octet_'))
  assert.equal(celdas.length, 8, 'se dibuja el byte entero')
  const encendidas = celdas.filter((c) => c.tone === 'accent').map((c) => c.key)
  assert.deepEqual(encendidas, ['b_octet_5'], 'solo la del bit que mira `i`')
})

test('`n & (n - 1)` cuenta como ejercicio de bits', () => {
  // El ejercicio entero de `is_power_of_2` ES un truco de bits, y su `n` se
  // dibujaba como una barra de altura 1. Con el and reconocido, se dibujan los
  // ocho bits, que es lo que explica por que la resta y el and funcionan.
  assert.ok(pareceDeBits('unsigned int n; return (n > 0 && (n & (n - 1)) == 0);'))
  // Y el `&` de coger una direccion sigue sin contar: no lleva operando a la
  // izquierda, asi que `write(1, &c, 1)` no convierte un ejercicio en uno de
  // bits por mucho que aparezca la palabra `unsigned` cerca.
  assert.ok(!pareceDeBits('unsigned char c; write(1, &c, 1);'))
})
