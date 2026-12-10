import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { anotarTraza, notaPara, normalizar } from './anotarTraza.js'

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data', 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

const CODIGO = `#include <unistd.h>

int	main(int argc, char **argv)
{
	int	i;

	if (argc != 2)
	{
		write(1, "\\n", 1);
		return (1);
	}
	i = 0;
	while (argv[1][i])
		i++;
	write(1, "\\n", 1);
	return (0);
}`

test('empareja aunque cambien espacios, tabs y el punto y coma', () => {
  const notas = anotarTraza({ lineas: [
    { codigo: 'if (argc != 2) { write(1,"\\n",1); return 1; }', porque: 'La guarda' },
    { codigo: '  int i = 0;', porque: 'Índice' },
  ] }, CODIGO)
  assert.equal(notas.get(7)?.porque, 'La guarda', 'la guarda está en la línea 7')
  assert.ok([...notas.values()].some((n) => n.porque === 'Índice'))
})

test('tolera av[1] frente a argv[1]', () => {
  const notas = anotarTraza({ lineas: [{ codigo: 'while (av[1][i])', porque: 'Recorre' }] }, CODIGO)
  assert.equal(notas.get(13)?.porque, 'Recorre')
})

test('avanza en orden: no retrocede a una línea ya pasada', () => {
  // Hay dos `write(1, "\n", 1)`. El segundo del desglose debe caer en el segundo.
  const notas = anotarTraza({ lineas: [
    { codigo: 'write(1, "\\n", 1);', porque: 'salida de la guarda' },
    { codigo: 'write(1, "\\n", 1);', porque: 'salto final' },
  ] }, CODIGO)
  assert.equal(notas.get(9)?.porque, 'salida de la guarda')
  assert.equal(notas.get(15)?.porque, 'salto final')
})

test('lo que no se parece a nada no se empareja a la fuerza', () => {
  const notas = anotarTraza({ lineas: [{ codigo: 'free(lista_de_nodos_gigante);', porque: 'nada' }] }, CODIGO)
  assert.equal(notas.size, 0)
})

test('una línea sin nota hereda la del bloque en el que sigue', () => {
  const notas = new Map([[7, { porque: 'guarda' }], [13, { porque: 'bucle' }]])
  assert.equal(notaPara(notas, 7).porque, 'guarda')
  assert.equal(notaPara(notas, 9).porque, 'guarda', 'dentro de la guarda')
  assert.equal(notaPara(notas, 14).porque, 'bucle', 'dentro del bucle')
  assert.equal(notaPara(notas, 3), null, 'antes de la primera nota, nada')
})

test('los comentarios no estorban al emparejar', () => {
  assert.equal(normalizar('  i++; // avanza'), 'i++')
  assert.equal(normalizar('/* nota */ int i = 0;'), 'i=0', 'el tipo se quita: la norma 42 lo separa en otra línea')
})

test('ningún ancla es un disparate: siempre comparte algo con su línea', () => {
  // El riesgo real no es enganchar poco, es enganchar MAL: una explicación
  // falsa con pinta de buena. Esto comprueba que toda ancla comparte al menos
  // un identificador u operador con la línea a la que se ató.
  const trozos = (t) => new Set((t.match(/[a-z_]\w*|[<>=!+\-*/%&|^]+/gi) || []).map((x) => x.toLowerCase()))
  const malas = []
  for (const ex of ejercicios) {
    for (const v of ex.versiones || []) {
      if (!v.codigo) continue
      const lineas = v.codigo.split('\n')
      for (const [n, nota] of anotarTraza(ex.desglose, v.codigo)) {
        const a = trozos(normalizar(nota.codigo))
        const b = trozos(normalizar(lineas[n - 1]))
        if (![...a].some((t) => b.has(t))) malas.push(`${ex.id}:${n} "${nota.codigo}" ↔ "${lineas[n - 1].trim()}"`)
      }
    }
  }
  assert.deepEqual(malas, [], 'estas anclas no se parecen a su línea')
})

test('la cobertura del desglose no empeora', () => {
  // 108 de 244 entradas enganchan hoy. El desglose está escrito en
  // pseudocódigo, así que el 100% no es alcanzable ni deseable: forzarlo
  // significaría bajar el umbral y empezar a mentir. Esto solo vigila que un
  // cambio futuro en el emparejador no lo rompa sin que nos enteremos.
  let total = 0
  let enganchadas = 0
  for (const ex of ejercicios) {
    const n = ex.desglose?.lineas?.length || 0
    if (!n) continue
    total += n
    enganchadas += Math.max(0, ...(ex.versiones || []).map((v) => (v.codigo ? anotarTraza(ex.desglose, v.codigo).size : 0)))
  }
  assert.ok(enganchadas / total >= 0.40, `cobertura ${enganchadas}/${total}, esperaba >= 40%`)
})

test('dos entradas con el mismo texto se anclan a líneas distintas y se distinguen', () => {
  // `sort_int_tab` escribe `i = 0;` dos veces: al arrancar y al reiniciar tras
  // un intercambio. Quien las pintaba las distinguía por el texto, así que se
  // encendían las dos a la vez y las dos enseñaban el mismo número de línea.
  const desglose = {
    lineas: [
      { codigo: 'i = 0;', porque: 'arranca' },
      { codigo: 'while (i < size - 1)', porque: 'recorre' },
      { codigo: 'i = 0;', porque: 'reinicia tras intercambiar' },
    ],
  }
  const source = [
    'void sort(int *tab, unsigned int size)',
    '{',
    '\tunsigned int\ti;',
    '',
    '\ti = 0;',
    '\twhile (i < size - 1)',
    '\t{',
    '\t\tif (tab[i] > tab[i + 1])',
    '\t\t\ti = 0;',
    '\t}',
    '}',
  ].join('\n')

  const notas = anotarTraza(desglose, source)
  const porIndice = new Map([...notas].map(([linea, n]) => [n.indice, linea]))
  assert.equal(porIndice.size, 3, 'las tres entradas deberían anclar')
  assert.notEqual(porIndice.get(0), porIndice.get(2), 'los dos `i = 0;` no pueden compartir línea')
  assert.equal(porIndice.get(0), 5)
  assert.equal(porIndice.get(2), 9)
})

test('el plan no se enciende mientras corre código que no comenta', () => {
  // El archivo trazado lleva la solución Y el main del arnés. «La última nota
  // anterior» encendía la explicación de la última línea de la solución
  // mientras el programa leía argv.
  const notas = new Map([
    [6, { porque: 'arranca', codigo: 'i = 0;', indice: 0, fn: 'sort' }],
    [9, { porque: 'recorre', codigo: 'while', indice: 1, fn: 'sort' }],
  ])
  assert.equal(notaPara(notas, 9, 'sort')?.indice, 1, 'su propia línea')
  assert.equal(notaPara(notas, 7, 'sort')?.indice, 0, 'dentro de la misma función, la anterior')
  assert.equal(notaPara(notas, 25, 'main'), null, 'el main del arnés no enciende nada')
  assert.equal(notaPara(notas, 3, 'sort'), null, 'antes de la primera nota, tampoco')
})

test('cada nota sabe en qué función cayó', () => {
  // Este test existe porque la primera versión llamaba mal al analizador y un
  // `catch` silencioso dejaba `fn` a null en todas: el filtro por función se
  // convertía en un no-op y los 126 tests seguían pasando. Un fallo que no
  // rompe nada es el que más tarda en encontrarse.
  const source = [
    'void sort(int *tab, unsigned int size)',   // 1
    '{',                                        // 2
    '\tunsigned int\ti;',                       // 3
    '',                                         // 4
    '\ti = 0;',                                 // 5
    '\twhile (i < size)',                       // 6
    '\t\ti++;',                                 // 7
    '}',                                        // 8
    '',                                         // 9
    'int main(void)',                           // 10
    '{',                                        // 11
    '\tint\tn;',                                // 12
    '',                                         // 13
    '\tn = 0;',                                 // 14
    '\treturn (0);',                            // 15
    '}',                                        // 16
  ].join('\n')
  const desglose = { lineas: [{ codigo: 'i = 0;', porque: 'arranca' }] }

  const notas = anotarTraza(desglose, source)
  const nota = [...notas.values()][0]
  assert.equal(nota.fn, 'sort', 'la nota debería saber que cayó en `sort`')
  assert.equal(notaPara(notas, 7, 'sort')?.porque, 'arranca', 'se hereda dentro de `sort`')
  assert.equal(notaPara(notas, 14, 'main'), null, 'no se hereda dentro de `main`')
})
