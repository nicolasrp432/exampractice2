import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { narrarTraza, valorEnFrase } from './narrarPaso.js'

const AQUI = dirname(fileURLToPath(import.meta.url))
const LECCIONES = join(AQUI, '..', '..', 'data', 'lecciones')

const v = (name, type, value, changed = false) => ({ name, type, value, changed })
const paso = (fn, line, ...vars) => ({ functionName: fn, line, variables: vars })

const FUENTE = [
  'int\tft_atoi(const char *str)',          // 1
  '{',                                       // 2
  '\tint\tresult;',                          // 3
  '',                                        // 4
  '\tresult = 0;',                           // 5
  '\twhile (*str >= \'0\' && *str <= \'9\')', // 6
  '\t{',                                     // 7
  '\t\tresult = result * 10;',               // 8
  '\t\tstr++;',                              // 9
  '\t}',                                     // 10
  '\treturn (result);',                      // 11
  '}',                                       // 12
  'int\tmain(void)',                         // 13
  '{',                                       // 14
  '\tft_atoi("42");',                        // 15
  '\treturn (0);',                           // 16
  '}',                                       // 17
].join('\n')

test('valorEnFrase pone las comillas que toca a cada tipo', () => {
  assert.equal(valorEnFrase(v('s', 'char *', '-42')), '"-42"')
  assert.equal(valorEnFrase(v('s', 'char *', '')), '""')
  assert.equal(valorEnFrase(v('c', 'char', 'H (72)')), "'H' (72)")
  // Un entero, un puntero o un array entrecomillados mentirían sobre su tipo.
  assert.equal(valorEnFrase(v('n', 'int', '42')), '42')
  assert.equal(valorEnFrase(v('p', 'puntero', '0xa1')), '0xa1')
  assert.equal(valorEnFrase(v('a', 'int[]', '[3,2,1]')), '[3,2,1]')
})

test('el primer paso dice dónde arranca, y la llamada dice con qué entra', () => {
  const frases = narrarTraza(
    [paso('main', 15, v('x', 'int', '0')), paso('ft_atoi', 2, v('str', 'char *', '42', true))],
    { fuente: FUENTE }
  )
  assert.match(frases[0].texto, /^Arranca el programa en `main`$/)
  assert.equal(frases[1].texto, 'Entra en `ft_atoi` con `str` = "42"')
})

test('distingue entrar en un marco de volver a él por las variables, no por el nombre', () => {
  const frases = narrarTraza(
    [
      paso('main', 15, v('x', 'int', '0')),
      paso('ft_atoi', 2, v('str', 'char *', '42', true)),
      // Al volver, las variables de `main` siguen como estaban: ninguna nueva.
      paso('main', 16, v('x', 'int', '0')),
    ],
    { fuente: FUENTE }
  )
  assert.equal(frases[2].texto, 'Vuelve a `main`')
})

test('cuenta el valor anterior, que es lo que no está en ningún otro panel', () => {
  const frases = narrarTraza(
    [
      paso('main', 15, v('x', 'int', '0')),
      paso('ft_atoi', 2, v('str', 'char *', '42', true)),
      paso('ft_atoi', 5, v('result', 'int', '0', true)),
      paso('ft_atoi', 8, v('result', 'int', '4', true)),
    ],
    { fuente: FUENTE }
  )
  assert.equal(frases[2].texto, '`result` arranca en 0')
  assert.equal(frases[3].texto, '`result`: 0 → 4')
})

test('un char * que se queda con el final del suyo avanza, no cambia de cadena', () => {
  const frases = narrarTraza(
    [
      paso('main', 15, v('x', 'int', '0')),
      paso('ft_atoi', 2, v('str', 'char *', '42', true)),
      paso('ft_atoi', 9, v('str', 'char *', '2', true)),
    ],
    { fuente: FUENTE }
  )
  assert.equal(frases[2].texto, '`str` avanza a "2"')
})

test('una declaración sin valor lo dice, y una línea que no se sabe contar se calla', () => {
  const frases = narrarTraza(
    [
      paso('main', 15, v('x', 'int', '0')),
      paso('ft_atoi', 2, v('str', 'char *', '42', true)),
      paso('ft_atoi', 3, v('str', 'char *', '42')),
      paso('ft_atoi', 11, v('str', 'char *', '42')),
      // Línea 15: una llamada que no cambió nada visible. Sin frase antes que
      // una inventada.
      paso('ft_atoi', 15, v('str', 'char *', '42')),
    ],
    { fuente: FUENTE }
  )
  assert.equal(frases[2].texto, 'Reserva `result`, todavía sin valor')
  assert.match(frases[3].texto, /^Llega al `return` de `ft_atoi`$/)
  assert.equal(frases[4], null)
})

test('la vuelta cuenta los pasos por la misma línea y se reinicia en un marco nuevo', () => {
  const frases = narrarTraza(
    [
      paso('main', 15, v('x', 'int', '0')),
      paso('ft_atoi', 2, v('str', 'char *', '42', true)),
      paso('ft_atoi', 8, v('result', 'int', '4', true)),
      paso('ft_atoi', 8, v('result', 'int', '42', true)),
      paso('ft_atoi', 8, v('result', 'int', '420', true)),
      // Segunda llamada: las vueltas de la primera no se arrastran.
      paso('ft_atoi', 2, v('str', 'char *', '7', true)),
      paso('ft_atoi', 8, v('result', 'int', '7', true)),
    ],
    { fuente: FUENTE }
  )
  assert.deepEqual(frases.map((f) => f.vuelta), [1, 1, 1, 2, 3, 1, 1])
})

test('las 56 trazas grabadas se narran sin inventar un «vuelve» que no pasó', () => {
  const aPasos = (d) =>
    (d.pasos || []).map((p) => ({
      line: p.line,
      functionName: p.fn,
      variables: (p.vars || []).map(([name, type, value, changed]) => ({
        name, type, value, changed: changed === 1,
      })),
    }))

  let total = 0
  let narrados = 0
  for (const f of readdirSync(LECCIONES)) {
    const d = JSON.parse(readFileSync(join(LECCIONES, f), 'utf8'))
    const pasos = aPasos(d)
    const frases = narrarTraza(pasos, { fuente: d.fuente })
    assert.equal(frases.length, pasos.length, `${f}: una frase por paso`)

    const vistas = new Set()
    frases.forEach((fr, i) => {
      total++
      if (fr) narrados++
      // «Vuelve a X» solo vale si X ya había ejecutado algo antes.
      if (fr?.texto.startsWith('Vuelve a')) {
        assert.ok(vistas.has(pasos[i].functionName), `${f} paso ${i}: ${fr.texto} sin haber salido de ahí`)
      }
      vistas.add(pasos[i].functionName)
    })
  }
  // Medido: 1489 de 1709. El resto son líneas cuyo efecto no está en las
  // variables capturadas (`write(1, &c, 1)`), y de esas no se dice nada.
  assert.ok(total > 1500, `pocas trazas leídas: ${total}`)
  assert.ok(narrados / total > 0.8, `cobertura caída al ${((100 * narrados) / total).toFixed(0)} %`)
})

test('una llamada recursiva es una entrada, aunque la función no cambie de nombre', () => {
  // `ft_putnbr` llamándose a sí misma: el nombre de la función NO cambia, así
  // que detectar el marco por el nombre la daba por una variable nacida sola.
  // Son 36 entradas reales en las 56 trazas grabadas.
  const FUENTE_REC = [
    '#include <unistd.h>',                          // 1
    '',                                             // 2
    'static void\tft_putnbr(int n)',                // 3
    '{',                                            // 4
    '\tif (n >= 10)',                               // 5
    '\t\tft_putnbr(n / 10);',                       // 6
    '\twrite(1, &"0123456789"[n % 10], 1);',        // 7
    '}',                                            // 8
  ].join('\n')

  const frases = narrarTraza(
    [
      paso('ft_putnbr', 4, v('n', 'int', '42', true)),
      paso('ft_putnbr', 6, v('n', 'int', '42')),
      paso('ft_putnbr', 4, v('n', 'int', '4', true)),
      paso('ft_putnbr', 7, v('n', 'int', '4')),
    ],
    { fuente: FUENTE_REC }
  )
  assert.equal(frases[2].texto, 'Entra en `ft_putnbr` con `n` = 4')
  // Y las vueltas del marco nuevo empiezan de cero: la línea 4 es su primera.
  assert.equal(frases[2].vuelta, 1)
})

test('lo que sale por pantalla se lee de la propia línea o de la variable', () => {
  const FUENTE_OUT = [
    'int\tmain(void)',                      // 1
    '{',                                    // 2
    '\tchar\tc;',                           // 3
    '',                                     // 4
    '\tc = \'f\';',                         // 5
    '\twrite(1, &c, 1);',                   // 6
    '\twrite(1, "fizz", 4);',               // 7
    '\twrite(1, "\\n", 1);',                 // 8
    '\treturn (0);',                        // 9
    '}',                                    // 10
  ].join('\n')

  const frases = narrarTraza(
    [
      paso('main', 2, v('c', 'char', 'f (102)', true)),
      paso('main', 6, v('c', 'char', 'f (102)')),
      paso('main', 7, v('c', 'char', 'f (102)')),
      paso('main', 8, v('c', 'char', 'f (102)')),
    ],
    { fuente: FUENTE_OUT }
  )
  assert.equal(frases[1].texto, "Escribe 'f' (102)")
  assert.equal(frases[2].texto, 'Escribe `fizz`')
  assert.equal(frases[3].texto, 'Escribe un salto de línea')
})
