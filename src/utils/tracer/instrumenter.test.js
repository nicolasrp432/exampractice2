import { test } from 'node:test'
import assert from 'node:assert/strict'
import { instrument } from './instrumenter.js'
import { findFunctions, findLocalDeclarations, parseParams } from './parser.js'
import { classifyRegions } from './tokens.js'

const FT_STRLEN = `int\tft_strlen(char *str)
{
\tint\ti;

\ti = 0;
\twhile (str[i])
\t\ti++;
\treturn (i);
}

#include <stdio.h>
int main(int argc, char **argv)
{
\tif (argc < 2) { printf("0\\n"); return (0); }
\tprintf("%d\\n", ft_strlen(argv[1]));
\treturn (0);
}`

test('parser finds top-level functions', () => {
  const { functions } = findFunctions(FT_STRLEN)
  const names = functions.map((f) => f.name)
  assert.ok(names.includes('ft_strlen'))
  assert.ok(names.includes('main'))
})

test('parser identifies local declarations', () => {
  const { functions, regions } = findFunctions(FT_STRLEN)
  const ft = functions.find((f) => f.name === 'ft_strlen')
  const decls = findLocalDeclarations(FT_STRLEN, regions, ft)
  const iDecl = decls.find((d) => d.name === 'i')
  assert.ok(iDecl, 'should find local "i"')
  assert.equal(iDecl.baseType, 'int')
  assert.equal(iDecl.pointers, 0)
})

test('parser parses params', () => {
  const params = parseParams('char *str')
  assert.deepEqual(params, [{ name: 'str', baseType: 'char', pointers: 1, arraySuffix: '' }])
})

test('instrument injects runtime + probes', () => {
  const { instrumented, runtime, functions } = instrument(FT_STRLEN)
  assert.ok(runtime, 'runtime should be injected')
  assert.ok(instrumented.includes('__tr_begin'), 'probes should be present')
  assert.ok(instrumented.includes('__tr_str("str"'), 'should trace string param')
  assert.ok(instrumented.includes('__tr_int("i"'), 'should trace int local')
  const ftNames = functions.map((f) => f.name)
  assert.ok(ftNames.includes('ft_strlen'))
})

test('instrument leaves strings and comments alone', () => {
  const code = `int main(void) {
    char *s = "hello {; }";
    /* tricky ; comment */
    // line ;
    return 0;
  }`
  const { instrumented } = instrument(code)
  assert.ok(instrumented.includes('"hello {; }"'), 'should preserve string literal')
  assert.ok(instrumented.includes('/* tricky ; comment */'), 'should preserve block comment')
})

test('regions classify strings as skip', () => {
  const code = 'int x = 1; char *s = ";";'
  const regions = classifyRegions(code)
  const skips = regions.filter((r) => r.kind === 'skip')
  assert.ok(skips.length >= 1)
})

test('does not break a function without locals', () => {
  const code = `void noop(void) { return; }`
  const { instrumented } = instrument(code)
  assert.ok(instrumented.includes('__tr_begin'))
  assert.ok(instrumented.includes('return;'))
})

/* ── Tipos que el sondeador no reconoce ──────────────────────────────────── */

test('un struct pasado por valor no se sondea como entero', () => {
  // Regresión: los parámetros tenían su propio clasificador, distinto del de
  // las locales, que caía a `int` ante un tipo desconocido. Así `t_point size`
  // salía como `__tr_int("size", (size))` —cuya firma es `long long`— y el
  // archivo instrumentado NO COMPILABA: «ver ejecución paso a paso» estaba
  // muerto en todo ejercicio con structs por valor, `flood_fill` entre ellos.
  const { instrumented } = instrument(`
typedef struct s_point { int x; int y; } t_point;

void fill(char **tab, t_point size, t_point cur, char to_fill)
{
\tint i;

\ti = 0;
\ttab[cur.y][cur.x] = to_fill;
}
`)
  assert.doesNotMatch(instrumented, /__tr_int\("size"/, 'size es un struct, no un entero')
  assert.doesNotMatch(instrumented, /__tr_int\("cur"/, 'cur es un struct, no un entero')
  assert.match(instrumented, /__tr_ptr\("tab"/)
  assert.match(instrumented, /__tr_char\("to_fill"/)
  assert.match(instrumented, /__tr_int\("i"/)
})

test('un array en los parámetros sigue siendo cadena, no puntero genérico', () => {
  // `parseParams` ya suma el `[]` dentro de `pointers`; sumarlo otra vez en
  // `classifyVar` convertía `char s[]` en puntero y el dibujo perdía su carril.
  const { instrumented } = instrument(`
void	muestra(char s[])
{
\tint	i;

\ti = 0;
}
`)
  assert.match(instrumented, /__tr_str\("s"/)
})

test('un char no imprimible se escapa como JSON válido', () => {
  // El runtime emitía `"\\x00 (0)"`, que no es JSON: `JSON.parse` lanzaba y el
  // parser descartaba EN SILENCIO todo paso con un char no imprimible. En
  // `print_bits` eso era la mayoría de los pasos.
  const { instrumented } = instrument('int main(void)\n{\n\tchar\tc;\n\n\tc = 0;\n\treturn (0);\n}\n')
  assert.match(instrumented, /\\\\u%04x/, 'debe escapar con \\u00XX')
  assert.doesNotMatch(instrumented, /\\\\x%02x/, '\\xXX no es JSON válido')
})

test('una local sin inicializar no se sonda hasta que el código la escribe', () => {
  // Leer una variable declarada y aún sin asignar es comportamiento indefinido
  // en C: el número que sale no es estado del programa, es lo que hubiera en
  // esa memoria. Sondearla desde la declaración metía esa basura en la traza,
  // y de ahí al dibujo: en `tab_mult` fijaba la escala de las barras y dejaba
  // `n = 9` aplastada contra el suelo durante 222 pasos.
  const src = [
    'int main(void)',
    '{',
    '\tint n;',
    '\tint i = 0;',
    '',
    '\tn = 5;',
    '\twhile (i < n)',
    '\t\ti++;',
    '\treturn (0);',
    '}',
    '',
  ].join('\n')
  const { instrumented } = instrument(src)
  const sondas = instrumented.split('\n').filter((l) => l.includes('__tr_begin'))

  const enLinea = (n) => sondas.find((l) => l.includes(`__tr_begin(${n},`)) || ''
  // `i` trae inicializador: se sonda desde su propia línea.
  assert.ok(enLinea(4).includes('"i"'), '`i = 0` debería verse ya en su declaración')
  // `n` no: no aparece en la declaración (línea 3) y sí tras `n = 5` (línea 6).
  assert.ok(!enLinea(3).includes('"n"'), '`int n;` no debería reportar un valor indeterminado')
  assert.ok(enLinea(6).includes('"n"'), '`n` debería aparecer en cuanto se le asigna')
})

test('un array de char se lee acotado a su tamaño, no hasta encontrar un NUL', () => {
  const src = `int main(void)
{
\tchar\tbuf[8];
\tint\ti;

\ti = 0;
\twhile (i < 3)
\t{
\t\tbuf[i] = 'a' + i;
\t\ti++;
\t}
\tbuf[i] = 0;
\treturn (0);
}`
  const { instrumented } = instrument(src)
  // `__tr_str` busca el NUL hasta 256 bytes: sobre un array a medio llenar eso
  // lee fuera del array. `__tr_strn` se queda en los 8 bytes que son suyos.
  assert.ok(
    instrumented.includes('__tr_strn("buf", (buf), 8)'),
    'un `char buf[8]` debería sondearse acotado a 8'
  )
  assert.ok(
    !/__tr_str\("buf"/.test(instrumented),
    'no debería usarse la variante sin tope sobre un array'
  )
})

test('un array que no es de char se declara puntero, no entero', () => {
  const src = `int main(void)
{
\tint\ttab[4];

\ttab[0] = 1;
\treturn (0);
}`
  const { instrumented } = instrument(src)
  // Antes el `[]` se perdía y `int tab[4]` se sondeaba con `__tr_int`, que
  // imprimía la dirección del array en decimal: `tab = 140732949456368`.
  assert.ok(instrumented.includes('__tr_ptr("tab"'), 'debería sondearse como puntero')
  assert.ok(!/__tr_int\("tab"/.test(instrumented), 'no debería sondearse como entero')
})

test('un puntero liberado deja de sondearse', () => {
  const src = `int main(void)
{
\tchar\t*s;

\ts = malloc(4);
\ts[0] = 0;
\tfree(s);
\treturn (0);
}`
  const { instrumented } = instrument(src)
  const lineas = instrumented.split('\n')
  const trasFree = lineas.findIndex((l) => l.includes('free(s)'))
  assert.ok(trasFree !== -1)
  const antes = lineas.slice(0, trasFree).join('\n')
  const despues = lineas.slice(trasFree + 1).join('\n')
  assert.ok(antes.includes('__tr_str("s"'), '`s` debería verse mientras está viva')
  assert.ok(
    !despues.includes('__tr_str("s"'),
    'después de `free` el sondeo leería memoria liberada'
  )
})

test('una primera escritura dentro de una rama no sondea fuera de esa rama', () => {
  const src = `void sort(int *tab, unsigned int size)
{
\tunsigned int\ti;
\tint\ttemp;

\ti = 0;
\twhile (i < size - 1)
\t{
\t\tif (tab[i] > tab[i + 1])
\t\t{
\t\t\ttemp = tab[i];
\t\t\ttab[i] = tab[i + 1];
\t\t\ti = 0;
\t\t}
\t\telse
\t\t\ti++;
\t}
}`
  const { instrumented } = instrument(src)
  const lineas = instrumented.split('\n')
  // Dentro del `if`, después de la asignación, `temp` está escrita con certeza.
  const dentro = lineas.findIndex((l) => l.includes('tab[i] = tab[i + 1]'))
  // En el `else` no: si la rama nunca entró, `temp` es memoria sin inicializar
  // y su valor cambia en cada ejecución.
  const fuera = lineas.findIndex((l) => l.includes('i++'))
  assert.ok(dentro !== -1 && fuera !== -1)
  assert.ok(
    lineas.slice(0, dentro + 1).join('\n').includes('"temp"'),
    '`temp` debería verse dentro del bloque que la escribe'
  )
  assert.ok(
    !lineas.slice(fuera - 1, fuera + 2).join('\n').includes('"temp"'),
    '`temp` no debería sondearse en la rama que no la escribe'
  )
})

test('un array con su longitud al lado enseña su contenido, no su dirección', () => {
  const src = `void sort_int_tab(int *tab, unsigned int size)
{
\tunsigned int\ti;

\ti = 0;
\twhile (i < size)
\t{
\t\tif (tab[i] > 0)
\t\t\ttab[i] = 0;
\t\ti++;
\t}
}`
  const { instrumented } = instrument(src)
  // Hasta ahora `tab` era `__tr_ptr`: una dirección. En un ejercicio de
  // ordenación eso deja fuera del dibujo lo único que importa.
  assert.match(instrumented, /__tr_arr\("tab", \(tab\), \(long long\)\(size\), 16, 4\)/)
  assert.doesNotMatch(instrumented, /__tr_ptr\("tab"/)
})

test('no se lee como array lo que no lo es', () => {
  // Tres puertas, y cada una se cerró por un fallo real:
  //   · doble puntero  — `char **tab` es una tabla de punteros; leerla como
  //     enteros sería enseñar direcciones disfrazadas de datos.
  //   · longitud que no es entera — `flood_fill` tiene un `t_point size`
  //     pasado por valor, y darlo por bueno rompía la compilación.
  //   · sin longitud — sin nadie que diga cuántos elementos hay escritos, de
  //     un `int tab[1024]` se leerían 1021 valores de basura de la pila.
  const doble = instrument(`void f(char **tab, int size)
{
\tint i;

\ti = 0;
\ttab[0][0] = 'x';
}`).instrumented
  assert.doesNotMatch(doble, /__tr_arr\("tab"/, 'un doble puntero no es un array de escalares')

  const sinLargo = instrument(`void f(int *tab, int flag)
{
\tint i;

\ti = 0;
\ttab[0] = flag;
}`).instrumented
  assert.doesNotMatch(sinLargo, /__tr_arr\("tab"/, '`flag` no es una longitud')
})

test('un bloque que libera memoria deja de dibujar la lista', () => {
  // El arnés termina con `free(node->data); free(node);`. Tras ese free,
  // `node` apunta a un nodo vivo con carga muerta, y `tail` —que pasa por el
  // mismo nodo— lee lo mismo: salían enteros como -1463779232 disfrazados de
  // datos del alumno. No hay forma de saber desde el texto qué nombre es
  // alias de qué nodo, y una posición en el código no dice en qué iteración
  // vamos: el free de la primera vuelta ya ensució la línea de arriba en la
  // segunda. Así que la regla es de bloque, no de variable.
  const src = `typedef struct s_list
{
\tstruct s_list\t*next;
\tvoid\t\t\t*data;
}\tt_list;

void\tf(t_list *lst)
{
\tt_list\t*cur;

\tcur = lst;
\twhile (cur)
\t{
\t\tcur = cur->next;
\t}
\twhile (lst)
\t{
\t\tcur = lst;
\t\tlst = lst->next;
\t\tfree(cur->data);
\t\tfree(cur);
\t}
}`
  const { instrumented } = instrument(src)
  const lineas = instrumented.split('\n')
  const sondeos = lineas
    .map((l, i) => ({ i, l }))
    .filter(({ l }) => /__tr_list\(/.test(l))
  assert.ok(sondeos.length > 0, 'el primer bucle sí debe dibujar la lista')

  // Ningún sondeo de lista cae entre el `free` y el cierre de su bloque.
  const desde = lineas.findIndex((l) => /free\(cur->data\)/.test(l))
  const hasta = lineas.findIndex((l, i) => i > desde && /^\t\}/.test(l))
  const dentro = sondeos.filter((s) => s.i >= desde - 4 && s.i <= hasta)
  assert.deepEqual(dentro, [], 'el bloque que libera no dibuja listas')
})

test('una lista vacía se dice NULL, no array vacío', () => {
  // Una lista vacía ES un puntero nulo en C. Escribir `[]` o `""` en su sitio
  // haría creer que hay un contenedor donde no hay nada.
  const { instrumented } = instrument(`typedef struct s_list
{
\tstruct s_list\t*next;
\tvoid\t\t\t*data;
}\tt_list;

int\tf(t_list *lst)
{
\treturn (0);
}`)
  assert.ok(
    instrumented.includes('if (!head) { fputs("\\"NULL\\"", stderr); return; }'),
    'la cabeza nula se dice NULL'
  )
})
