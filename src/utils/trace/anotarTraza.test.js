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
