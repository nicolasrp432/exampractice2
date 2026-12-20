// Flashcards técnicas de Rank 02 — Nivel 3 (15 ejercicios) y Nivel 4 (10 ejercicios)
// Cobertura 100% con 2-3 tarjetas por ejercicio enfocadas en algoritmos, heap, listas y trampas Moulinette.

export const RANK02_L3_L4_FLASHCARDS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // NIVEL 3 (15 ejercicios · 32 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── paramsum (2) ──
  {
    id: 'l3-paramsum-argc',
    exerciseId: 'paramsum',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'paramsum: Por qué imprimir `argc - 1` y manejar el 0',
    pregunta: '¿Qué número exacto debe imprimir `paramsum` y por qué `putnbr` debe contemplar `argc - 1 == 0`?',
    pista: '`argv[0]` es el propio ejecutable y NO cuenta como argumento del usuario.',
    codigoReto: `int main(int argc, char **argv) {
    (void)argv;
    putnbr(???);
    write(1, "\\n", 1);
}`,
    respuesta: 'Imprime `argc - 1` seguido de `\\n`. Sin argumentos (`./paramsum`), `argc` vale `1`, así que `argc - 1 == 0` y debe imprimirse `"0\\n"`.',
    codigoSolucion: `static void\tputnbr(int n)
{
\tchar\tc;

\tif (n >= 10)
\t\tputnbr(n / 10);
\tc = (n % 10) + '0';
\twrite(1, &c, 1);
}

int\tmain(int argc, char **argv)
{
\t(void)argv;
\tputnbr(argc - 1);
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: '`(void)argv;` silencia `-Wunused-parameter` bajo `-Wall -Wextra -Werror`. La función `putnbr` recursiva imprime `"0"` sin casos extra.',
    trampaMoulinette: 'Imprimir `argc` en vez de `argc - 1`, o usar un bucle `while (n > 0)` que no imprime nada cuando `n == 0`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-paramsum-unused-argv',
    exerciseId: 'paramsum',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'paramsum: Compilación limpia con `-Wall -Wextra -Werror`',
    pregunta: 'Si en `main(int argc, char **argv)` no usas `argv`, ¿por qué puede fallar la compilación en 42?',
    pista: 'El flag `-Wextra` activa `-Wunused-parameter`.',
    codigoReto: `int main(int argc, char **argv) {
    putnbr(argc - 1);
    return (0);
} // warning: unused parameter 'argv' [-Werror]`,
    respuesta: 'Añade `(void)argv;` al inicio de `main` para indicar explícitamente al compilador que el parámetro se ignora a propósito y evitar el error con `-Werror`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\t(void)argv;
\tputnbr(argc - 1);
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'En C estándar, `main` solo tiene dos firmas portables: `int main(void)` o `int main(int argc, char **argv)`; no existe `int main(int argc)`.',
    trampaMoulinette: 'Usar `printf` (prohibida en `paramsum`, solo se permite `write`) o dejar `argv` sin `(void)argv;`.',
    origen: 'predefinida',
  },

  // ── tab_mult (2) ──
  {
    id: 'l3-tab_mult-formato',
    exerciseId: 'tab_mult',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'tab_mult: Formato exacto con espacios alrededor de `x` y `=`',
    pregunta: '¿Qué formato exacto tiene cada una de las 9 líneas de `tab_mult` usando únicamente `write`?',
    pista: 'Ejemplo para 9: `1 x 9 = 9\\n` ... `9 x 9 = 81\\n`. Fíjate en los espacios.',
    codigoReto: `// i = 1..9
putnbr(i);
write(1, ???, 3);
putnbr(n);
write(1, ???, 3);
putnbr(i * n);
write(1, "\\n", 1);`,
    respuesta: 'Cada línea es `i`, luego `" x "` (3 bytes con espacios), luego `n`, luego `" = "` (3 bytes con espacios), luego `i * n` y `\\n`, para `i` de `1` a `9`. Si `argc != 2`, imprime solo `\\n`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\tn;
\tint\ti = 1;

\tif (argc != 2)
\t{
\t\twrite(1, "\\n", 1);
\t\treturn (0);
\t}
\tn = ft_atoi(argv[1]);
\twhile (i <= 9)
\t{
\t\tputnbr(i);
\t\twrite(1, " x ", 3);
\t\tputnbr(n);
\t\twrite(1, " = ", 3);
\t\tputnbr(i * n);
\t\twrite(1, "\\n", 1);
\t\ti++;
\t}
\treturn (0);
}`,
    porQue: 'En `tab_mult` NO están permitidos ni `printf` ni `atoi`; debes escribir tu propio `ft_atoi` mínimo y `putnbr` con `write`.',
    trampaMoulinette: 'Escribir `"*"` en vez de `" x "`, omitir los espacios alrededor de `x` y `=`, o llegar hasta `i <= 10` en lugar de `9`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-tab_mult-no-printf',
    exerciseId: 'tab_mult',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'tab_mult: Argumentos ausentes y salto de línea único',
    pregunta: '¿Por qué en `tab_mult` el `write(1, "\\n", 1)` del final NO debe duplicar un salto de línea cuando `argc == 2`?',
    pista: 'Cada una de las 9 líneas ya imprime su propio `\\n`.',
    codigoReto: `if (argc == 2) {
    // imprime 9 líneas terminadas en '\\n'
}
write(1, "\\n", 1); // ¡ERROR! Añadiría una décima línea vacía`,
    respuesta: 'Si pones un `write(1, "\\n", 1)` fuera del `if`, cuando `argc == 2` imprimirías 9 líneas + una línea en blanco extra. Debes imprimir `"\\n"` SOLO en la rama `else` (`argc != 2`).',
    codigoSolucion: `if (argc != 2)
\twrite(1, "\\n", 1);
else
\tprint_table(ft_atoi(argv[1]));`,
    porQue: 'A diferencia de `first_word` (que imprime en una sola línea), `tab_mult` imprime 9 líneas completas.',
    trampaMoulinette: 'Dejar un `\\n` suelto al final de `main` provocando una línea en blanco extra que falla el diff de Moulinette.',
    origen: 'predefinida',
  },

  // ── epur_str (2) ──
  {
    id: 'l3-epur_str-espaciado',
    exerciseId: 'epur_str',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'epur_str: Bandera de espacio diferido (sin trailing spaces)',
    pregunta: '¿Cuál es la técnica más limpia para separar palabras por exactamente 1 espacio sin imprimir espacios iniciales ni finales?',
    pista: 'Usa `int flag = 0;`: al ver espacios pon `flag = 1`, y SOLO imprime `" "` cuando llega el primer carácter de la SIGUIENTE palabra.',
    codigoReto: `// Si s = "   hola   mundo   ":
// ¿Cómo evitar escribir un espacio después de "mundo"?`,
    respuesta: 'Salta espacios/tabs iniciales. Luego recorre: si ves espacio/tab, pon `flag = 1`; si ves carácter de palabra, si `flag == 1` imprime `" "` y pon `flag = 0`, luego escribe el carácter.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;
\tint\tflag = 0;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\ti++;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\t\tflag = 1;
\t\t\telse
\t\t\t{
\t\t\t\tif (flag)
\t\t\t\t\twrite(1, " ", 1);
\t\t\t\tflag = 0;
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Diferir la escritura del espacio hasta confirmar que existe otra palabra hace imposible generar trailing spaces.',
    trampaMoulinette: 'Imprimir el espacio en cuanto aparece un delimitador: `"hola   "` produciría `"hola "` con espacio final y KO en Moulinette.',
    origen: 'predefinida',
  },
  {
    id: 'l3-epur_str-solo-espacios',
    exerciseId: 'epur_str',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'epur_str: Entrada con solo espacios o tabulaciones',
    pregunta: '¿Por qué es esencial el primer bucle de salto inicial antes de activar `flag = 1` en `epur_str`?',
    pista: '¿Qué pasaría con `"   hola"` si omitieras el primer `while`?',
    codigoReto: `// Sin primer bucle:
// i=0 (' ') -> flag=1 -> al llegar a 'h', escribiría " hola" (espacio inicial!)`,
    respuesta: 'Sin saltar los espacios iniciales primero, `flag` se pondría a `1` antes de la primera palabra e imprimiría un espacio líder (`" hola"`). Con el bucle previo, `"   hola"` imprime `"hola\\n"` y `"   "` imprime `"\\n"`.',
    codigoSolucion: `while (argv[1][i] == ' ' || argv[1][i] == '\\t')
\ti++;
// A partir de aquí, si hay palabra, es seguro activar flag tras ella.`,
    porQue: 'Un espacio solo es válido ENTRE dos palabras; nunca antes de la primera ni después de la última.',
    trampaMoulinette: 'Olvidar `\'\\t\'` como delimitador o dejar un espacio al inicio.',
    origen: 'predefinida',
  },

  // ── expand_str (2) ──
  {
    id: 'l3-expand_str-tres-espacios',
    exerciseId: 'expand_str',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'expand_str: Exactamente 3 espacios entre grupos de palabras',
    pregunta: '¿En qué única línea cambia `expand_str` respecto a `epur_str`?',
    pista: 'Cada grupo de espacios/tabs entre palabras se colapsa en exactamente `"   "` (3 bytes).',
    codigoReto: `if (flag)
    write(1, ???, ???);`,
    respuesta: 'Usa exactamente la misma máquina de estado con `flag` diferido que `epur_str`, cambiando `write(1, " ", 1)` por `write(1, "   ", 3)`. Varios espacios o tabs seguidos entre dos palabras siguen produciendo exactamente 3 espacios.',
    codigoSolucion: `if (flag)
\twrite(1, "   ", 3);
flag = 0;
write(1, &argv[1][i], 1);`,
    porQue: 'Colapsar el bloque de separadores en una sola bandera `flag = 1` garantiza que 1 espacio, 5 espacios o 3 tabs produzcan siempre exactamente 3 espacios.',
    trampaMoulinette: 'Reemplazar CADA carácter espacio por 3 espacios (5 espacios darían 15 en lugar de 3) o emitir 3 espacios al final.',
    origen: 'predefinida',
  },
  {
    id: 'l3-expand_str-una-palabra',
    exerciseId: 'expand_str',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'expand_str: Una sola palabra rodeada de espacios',
    pregunta: '¿Cuál es la salida exacta de `./expand_str "   42   "`?',
    pista: 'No hay segunda palabra, así que el separador de 3 espacios nunca debe emitirse.',
    codigoReto: `./expand_str "   42   " -> ???`,
    respuesta: 'Debe imprimir exactamente `"42\\n"`, sin espacios delante ni detrás. `flag` se activa en los espacios finales, pero como el bucle termina en `\'\\0\'` sin encontrar otra letra, los 3 espacios nunca se escriben.',
    codigoSolucion: `// Con "   42   ":
// 1. Salta "   " -> imprime "42"
// 2. Ve "   " -> flag = 1 -> fin de string -> imprime "\\n"`,
    porQue: 'El patrón de separador diferido resuelve 0 palabras, 1 palabra y N palabras de manera uniforme.',
    trampaMoulinette: 'Confundirlo con `epur_str` y escribir 1 espacio en lugar de 3.',
    origen: 'predefinida',
  },

  // ── add_prime_sum (2) ──
  {
    id: 'l3-add_prime_sum-is_prime',
    exerciseId: 'add_prime_sum',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'add_prime_sum: Función `is_prime` en O(√n) y casos base',
    pregunta: '¿Por qué en `is_prime(int n)` basta probar divisores hasta `i * i <= n`, y cuáles son los casos base?',
    pista: '0 y 1 NO son primos; 2 es el primer número primo.',
    codigoReto: `int is_prime(int n) {
    if (n <= 1) return (0);
    int i = 2;
    while (???) {
        if (n % i == 0) return (0);
        i++;
    }
    return (1);
}`,
    respuesta: 'Si `n <= 1` devuelve `0`. Luego prueba `i = 2` mientras `i * i <= n` (o `i <= n / i` para evitar overflow). Si `n` tiene algún factor > √n, necesariamente tiene otro factor ≤ √n que ya se habría detectado.',
    codigoSolucion: `static int\tis_prime(int n)
{
\tint\ti = 2;

\tif (n <= 1)
\t\treturn (0);
\twhile (i <= n / i)
\t{
\t\tif (n % i == 0)
\t\t\treturn (0);
\t\ti++;
\t}
\treturn (1);
}`,
    porQue: 'Iterar hasta √n reduce la complejidad de O(n) a O(√n) por número, y escribir `i <= n / i` evita desbordar `i * i` en enteros cercanos a `INT_MAX`.',
    trampaMoulinette: 'Considerar `1` como primo o no imprimir `"0\\n"` cuando `argc != 2` o el argumento es `<= 0`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-add_prime_sum-invalido',
    exerciseId: 'add_prime_sum',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'add_prime_sum: Salida `"0\\n"` ante argumentos inválidos o negativos',
    pregunta: '¿Qué debe imprimir `add_prime_sum` cuando recibe 0 argumentos, 2 argumentos o un número negativo como `"-5"`?',
    pista: 'A diferencia de otros programas que imprimen solo `\\n`, aquí se espera un número.',
    codigoReto: `./add_prime_sum       // -> ???
./add_prime_sum -5    // -> ???
./add_prime_sum 5     // -> 2 + 3 + 5 = 10`,
    respuesta: 'Si `argc != 2` o `n <= 0`, debe imprimir exactamente `"0\\n"`. Para `5`, incluye el propio `5` si es primo (`2 + 3 + 5 = 10\\n`).',
    codigoSolucion: `if (argc != 2 || ft_atoi(argv[1]) <= 0)
{
\twrite(1, "0\\n", 2);
\treturn (0);
}`,
    porQue: 'El subject dice: "If the number of arguments is not 1, the program displays 0 followed by a newline" y la suma incluye todos los primos inferiores o IGUALES al argumento.',
    trampaMoulinette: 'Imprimir solo `"\\n"` en vez de `"0\\n"` o hacer `while (k < n)` excluyendo `n` cuando `n` es primo.',
    origen: 'predefinida',
  },

  // ── ft_range (2) ──
  {
    id: 'l3-ft_range-calculo',
    exerciseId: 'ft_range',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'memoria_punteros',
    titulo: 'ft_range: Tamaño inclusivo y `malloc(len * sizeof(int))`',
    pregunta: 'En `ft_range(int start, int end)`, ¿cómo calcular el número de elementos y rellenar tanto ascendente como descendente?',
    pista: 'De `1` a `3` hay `3 - 1 + 1 = 3` elementos (`1, 2, 3`); de `3` a `1` también hay 3 (`3, 2, 1`).',
    codigoReto: `int *ft_range(int start, int end) {
    int len = (start <= end) ? (end - start + 1) : (start - end + 1);
    int *res = malloc(???);
    ...
}`,
    respuesta: 'Calcula `len = (start <= end) ? (end - start + 1) : (start - end + 1);`, reserva `malloc(len * sizeof(int))` y valida `if (!res) return (NULL);`. Luego rellena `res[i] = start` y avanza `start++` si `start <= end`, o `start--` si `start > end`.',
    codigoSolucion: `int\t*ft_range(int start, int end)
{
\tint\t*res;
\tint\tlen;
\tint\ti = 0;

\tlen = (start <= end) ? (end - start + 1) : (start - end + 1);
\tres = malloc(len * sizeof(int));
\tif (!res)
\t\treturn (NULL);
\twhile (i < len)
\t{
\t\tres[i] = start;
\t\tif (start <= end)
\t\t\tstart++;
\t\telse
\t\t\tstart--;
\t\ti++;
\t}
\treturn (res);
}`,
    porQue: 'Ambos extremos `start` y `end` son inclusivos (para `ft_range(0, 0)` devuelve `[0]` de longitud 1).',
    trampaMoulinette: 'Escribir `malloc(len)` olvidando `* sizeof(int)` (reserva solo 1/4 de los bytes necesarios y corrompe el heap).',
    origen: 'predefinida',
  },
  {
    id: 'l3-ft_range-extremos-negativos',
    exerciseId: 'ft_range',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'ft_range: Rangos con negativos y `start == end`',
    pregunta: '¿Qué array exacto devuelve `ft_range(0, -3)` y qué pasa con `ft_range(5, 5)`?',
    pista: 'Empieza siempre en `start` y camina de 1 en 1 hasta `end` inclusive.',
    codigoReto: `ft_range(0, -3) // -> ???
ft_range(5, 5)  // -> ???`,
    respuesta: '`ft_range(0, -3)` devuelve `[0, -1, -2, -3]` (4 elementos). `ft_range(5, 5)` devuelve `[5]` (1 elemento reservado con `malloc(sizeof(int))`).',
    codigoSolucion: `// Usar long para evitar overflow en (long)end - (long)start si hay valores muy lejanos:
long diff = (long)end - (long)start;
size_t len = (diff >= 0 ? diff : -diff) + 1;`,
    porQue: 'Calcular la diferencia en `long` evita overflow si `start` es negativo grande y `end` es positivo grande.',
    trampaMoulinette: 'No soportar `start > end` (devolviendo `NULL` cuando el subject exige llenar en orden decreciente).',
    origen: 'predefinida',
  },

  // ── ft_rrange (2) ──
  {
    id: 'l3-ft_rrange-diferencia',
    exerciseId: 'ft_rrange',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'memoria_punteros',
    titulo: 'ft_rrange: Sentido invertido desde `end` hacia `start`',
    pregunta: '¿Cuál es la diferencia exacta entre `ft_range` y `ft_rrange`, y cómo implementarlo sin errores de signo?',
    pista: '`ft_rrange(1, 3)` devuelve `[3, 2, 1]`; empieza en `end` y camina hacia `start`.',
    codigoReto: `// ft_rrange(1, 3)  -> [3, 2, 1]
// ft_rrange(0, -3) -> [-3, -2, -1, 0]`,
    respuesta: 'La longitud es idéntica (`abs(end - start) + 1`), pero el array se rellena empezando en `end`: `res[i] = end;` y en cada paso `end++` si `end < start`, o `end--` si `end > start`.',
    codigoSolucion: `int\t*ft_rrange(int start, int end)
{
\tint\t*res;
\tint\tlen;
\tint\ti = 0;

\tlen = (start <= end) ? (end - start + 1) : (start - end + 1);
\tres = malloc(len * sizeof(int));
\tif (!res)
\t\treturn (NULL);
\twhile (i < len)
\t{
\t\tres[i] = end;
\t\tif (end < start)
\t\t\tend++;
\t\telse if (end > start)
\t\t\tend--;
\t\ti++;
\t}
\treturn (res);
}`,
    porQue: 'Basta intercambiar el punto de partida (`end` hacia `start`) manteniendo el bucle `while (i < len)` para evitar condiciones de parada ambiguas.',
    trampaMoulinette: 'Confundir el sentido y entregar `ft_range` en vez de `ft_rrange`, o usar `while (end != start)` olvidando escribir el último elemento.',
    origen: 'predefinida',
  },
  {
    id: 'l3-ft_rrange-bucle-len',
    exerciseId: 'ft_rrange',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'ft_rrange: Por qué `while (i < len)` supera a `while (end >= start)`',
    pregunta: '¿Por qué falla un bucle `while (end >= start)` cuando `start > end`, como en `ft_rrange(0, -3)`?',
    pista: 'En `ft_rrange(0, -3)`, inicialmente `end` (-3) es MENOR que `start` (0).',
    codigoReto: `// start = 0, end = -3 -> ¡Debe ir SUBIENDO: -3, -2, -1, 0!`,
    respuesta: 'Cuando `end < start`, el recorrido es CRECIENTE (`-3, -2, -1, 0`). Controlar el bucle por `i < len` y decidir el paso con `end < start ? end++ : end--` funciona en ambas direcciones.',
    codigoSolucion: `while (i < len)
{
\tres[i++] = end;
\tend += (end < start) ? 1 : -1;
}`,
    porQue: 'Controlar las iteraciones con `i < len` desacopla la condición de parada del sentido de avance.',
    trampaMoulinette: 'Asumir siempre `start <= end` y dejar el array sin inicializar cuando `start > end`.',
    origen: 'predefinida',
  },

  // ── ft_list_size (2) ──
  {
    id: 'l3-ft_list_size-recorrido',
    exerciseId: 'ft_list_size',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'memoria_punteros',
    titulo: 'ft_list_size: Recorrido de nodos con `->next` hasta `NULL`',
    pregunta: '¿Cómo recorrer una lista enlazada `t_list *begin_list` para contar sus nodos sin perder el caso lista vacía?',
    pista: 'Avanza con `begin_list = begin_list->next` mientras `begin_list != NULL`.',
    codigoReto: `int ft_list_size(t_list *begin_list) {
    int count = 0;
    while (???) {
        count++;
        begin_list = ???;
    }
    return (count);
}`,
    respuesta: 'Inicializa `count = 0`. Mientras `begin_list` no sea `NULL`, incrementa `count++` y avanza `begin_list = begin_list->next`. Si `begin_list` es `NULL`, devuelve `0` sin desreferenciar nada.',
    codigoSolucion: `#include "ft_list.h"

int\tft_list_size(t_list *begin_list)
{
\tint\tcount = 0;

\twhile (begin_list)
\t{
\t\tcount++;
\t\tbegin_list = begin_list->next;
\t}
\treturn (count);
}`,
    porQue: 'El parámetro `begin_list` se pasa por valor (es una copia local del puntero), así que modificarlo dentro de la función no altera el puntero original del llamador.',
    trampaMoulinette: 'Escribir `while (begin_list->next)` (crashea si `begin_list == NULL` y devuelve `size - 1` en listas no vacías) u olvidar `#include "ft_list.h"`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-ft_list_size-header',
    exerciseId: 'ft_list_size',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'ft_list_size: Estructura exacta de `ft_list.h` en Rank 02',
    pregunta: '¿Cómo se define exactamente `t_list` en `ft_list.h` para los ejercicios de listas de Rank 02?',
    pista: 'Contiene `struct s_list *next` y `void *data` (¡cuidado: en Libft el campo se llama `content`, en Rank 02 se llama `data`!).',
    codigoReto: `typedef struct    s_list
{
    struct s_list *next;
    void          *???;
}                 t_list;`,
    respuesta: 'En Rank 02 (`ft_list_size`, `ft_list_foreach`, `ft_list_remove_if`), el campo de datos es `void *data;` y el puntero siguiente es `struct s_list *next;`, y debes entregar también `ft_list.h` si el subject lo pide.',
    codigoSolucion: `#ifndef FT_LIST_H
# define FT_LIST_H

typedef struct s_list
{
\tstruct s_list\t*next;
\tvoid\t\t\t*data;
}   t_list;

#endif`,
    porQue: 'Respetar exactamente los nombres de campos (`data` vs `content`) es obligatorio porque Moulinette compila tu archivo con su propio `main.c`.',
    trampaMoulinette: 'Entregar `t_list` con `void *content` (de Libft) en lugar de `void *data` (de Rank 02), provocando error de compilación.',
    origen: 'predefinida',
  },

  // ── hidenp (2) ──
  {
    id: 'l3-hidenp-logica',
    exerciseId: 'hidenp',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'hidenp: Detectar si `s1` está escondida en `s2` (salida `1` o `0`)',
    pregunta: '¿Cómo determina `hidenp` en O(n + m) si `argv[1]` es subsecuencia de `argv[2]`, y qué imprime en cada caso?',
    pista: 'Mismo algoritmo de dos punteros que `wdmatch`, pero imprime `"1"` si `!argv[1][i]` y `"0"` si no.',
    codigoReto: `while (argv[1][i] && argv[2][j]) {
    if (argv[1][i] == argv[2][j])
        i++;
    j++;
}
write(1, (!argv[1][i]) ? ??? : ???, 1);`,
    respuesta: 'Avanza `j` por `argv[2]` e incrementa `i` solo cuando `argv[1][i] == argv[2][j]`. Al final: si `!argv[1][i]` imprime `"1"`, si no imprime `"0"`. Fuera del `if (argc == 3)` imprime `\\n`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;
\tint\tj = 0;

\tif (argc == 3)
\t{
\t\twhile (argv[1][i] && argv[2][j])
\t\t{
\t\t\tif (argv[1][i] == argv[2][j])
\t\t\t\ti++;
\t\t\tj++;
\t\t}
\t\tif (!argv[1][i])
\t\t\twrite(1, "1", 1);
\t\telse
\t\t\twrite(1, "0", 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'El algoritmo es voraz (greedy) y óptimo: emparejar cada letra con su aparición más temprana en `s2` deja el máximo resto de `s2` disponible para las letras siguientes.',
    trampaMoulinette: 'Imprimir `argv[1]` (confundiéndolo con `wdmatch`) o imprimir `"0\\n"` cuando `argc != 3` (con `argc != 3` solo debe salir `"\\n"`).',
    origen: 'predefinida',
  },
  {
    id: 'l3-hidenp-vacio',
    exerciseId: 'hidenp',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'hidenp: El caso especial de `argv[1] == ""` (cadena vacía)',
    pregunta: 'Según el subject oficial de `hidenp`, ¿qué debe imprimir `./hidenp "" "abc"` y `./hidenp "" ""`?',
    pista: 'La cadena vacía está escondida dentro de CUALQUIER cadena.',
    codigoReto: `./hidenp "" "abc" // -> ???
./hidenp "" ""    // -> ???`,
    respuesta: 'Debe imprimir `"1\\n"` en ambos casos. Con el bucle `while (argv[1][i] && argv[2][j])`, `argv[1][0]` ya es `\'\\0\'`, el bucle no entra, `!argv[1][0]` es verdadero e imprime `"1\\n"` automáticamente.',
    codigoSolucion: `// No pongas if (!argv[1][0]) return;
// El bucle natural ya resuelve "" como "1\\n".`,
    porQue: 'El subject indica explícitamente: "The empty string is hidden in any string".',
    trampaMoulinette: 'Añadir un `if (!argv[1][0])` que imprima `"0"` rompiendo la regla del subject.',
    origen: 'predefinida',
  },

  // ── lcm (2) ──
  {
    id: 'l3-lcm-formula',
    exerciseId: 'lcm',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'lcm: Mínimo Común Múltiplo con Euclides sin overflow',
    pregunta: '¿Cómo calcular `unsigned int lcm(unsigned int a, unsigned int b)` evitando overflow en `a * b`?',
    pista: 'Divide ANTES de multiplicar: `(a / gcd(a, b)) * b`.',
    codigoReto: `unsigned int lcm(unsigned int a, unsigned int b) {
    if (a == 0 || b == 0)
        return (0);
    return (???);
}`,
    respuesta: 'Primero maneja `if (a == 0 || b == 0) return (0);`. Calcula el MCD (`gcd`) con el algoritmo de Euclides (`while (b) { tmp = a % b; a = b; b = tmp; }`) y devuelve `(a / gcd) * b`.',
    codigoSolucion: `static unsigned int\tgcd(unsigned int a, unsigned int b)
{
\tunsigned int\ttmp;

\twhile (b != 0)
\t{
\t\ttmp = a % b;
\t\ta = b;
\t\tb = tmp;
\t}
\treturn (a);
}

unsigned int\tlcm(unsigned int a, unsigned int b)
{
\tif (a == 0 || b == 0)
\t\treturn (0);
\treturn ((a / gcd(a, b)) * b);
}`,
    porQue: 'Como `gcd(a, b)` divide exactamente a `a`, `a / gcd(a, b)` es división exacta y evita que el producto intermedio `a * b` desborde 32 bits.',
    trampaMoulinette: 'Olvidar `if (a == 0 || b == 0) return (0);` (causaría división por cero `SIGFPE` si ambos son 0) o calcular `(a * b) / gcd` con overflow.',
    origen: 'predefinida',
  },
  {
    id: 'l3-lcm-cast-negativos',
    exerciseId: 'lcm',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'lcm: ¿Por qué el bucle ingenuo `n++` puede hacer timeout?',
    pregunta: '¿Qué problema tiene buscar el MCM incrementando `n` de 1 en 1 frente a usar Euclides?',
    pista: 'Prueba con dos primos grandes como `a = 99991, b = 99989`.',
    codigoReto: `// Fuerza bruta: O(a * b) -> ¡miles de millones de iteraciones!
// Euclides:     O(log(min(a, b))) -> < 30 iteraciones`,
    respuesta: 'La fuerza bruta tarda O(a · b) pasos y puede exceder el tiempo límite (TLE) con números grandes o coprimos. Euclides calcula el MCD en O(log(min(a, b))) pasos instantáneamente.',
    codigoSolucion: `// Euclides tarda como máximo ~45 pasos incluso cerca de UINT_MAX`,
    porQue: 'Cada dos pasos de Euclides el resto se reduce al menos a la mitad.',
    trampaMoulinette: 'Usar fuerza bruta `while (1) { if (n % a == 0 && n % b == 0) ...; n++; }` o olvidar `unsigned int` en el prototipo.',
    origen: 'predefinida',
  },

  // ── pgcd (2) ──
  {
    id: 'l3-pgcd-euclides',
    exerciseId: 'pgcd',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'pgcd: Algoritmo de Euclides con módulo (`%`)',
    pregunta: '¿Cómo implementar `pgcd` usando el algoritmo de Euclides con `atoi` y `printf` permitidos?',
    pista: 'Mientras `b != 0`: guarda `tmp = a % b`, `a = b`, `b = tmp`. Al salir, `a` es el MCD.',
    codigoReto: `int a = atoi(argv[1]);
int b = atoi(argv[2]);
while (b != 0) {
    // paso de Euclides
}
printf("%d", a);`,
    respuesta: 'Si `argc == 3`, convierte `a = atoi(argv[1])`, `b = atoi(argv[2])`. Si ambos son `> 0`, repite `tmp = a % b; a = b; b = tmp;` hasta que `b == 0` y haz `printf("%d", a)`. Al final imprime `printf("\\n")`.',
    codigoSolucion: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\tint\ta;
\tint\tb;
\tint\ttmp;

\tif (argc == 3)
\t{
\t\ta = atoi(argv[1]);
\t\tb = atoi(argv[2]);
\t\tif (a > 0 && b > 0)
\t\t{
\t\t\twhile (b != 0)
\t\t\t{
\t\t\t\ttmp = a % b;
\t\t\t\ta = b;
\t\t\t\tb = tmp;
\t\t\t}
\t\t\tprintf("%d", a);
\t\t}
\t}
\tprintf("\\n");
\treturn (0);
}`,
    porQue: 'Euclides por módulo funciona en O(log(min(a, b))) incluso si `a < b` (en la primera iteración los intercambia automáticamente).',
    trampaMoulinette: 'Olvidar la variable `tmp` (`a = b; b = a % b;` da siempre `b = 0`), o no comprobar `a > 0 && b > 0`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-pgcd-restas',
    exerciseId: 'pgcd',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'pgcd: Versión alternativa por restas sucesivas',
    pregunta: '¿Cómo funciona la versión clásica de Euclides por restas `while (a != b)` y cuándo es más lenta que el módulo?',
    pista: 'Resta el menor al mayor hasta que sean iguales.',
    codigoReto: `while (a != b) {
    if (a > b) a -= b;
    else b -= a;
}`,
    respuesta: 'Mientras `a != b`, si `a > b` haces `a -= b`, si no `b -= a`. Es ultra corta, pero si `a = 2000000000` y `b = 1` tarda 2 mil millones de pasos, mientras que `%` tarda 1 solo paso.',
    codigoSolucion: `// Prefiere siempre la versión con módulo:
while (b != 0)
{
\ttmp = a % b;
\ta = b;
\tb = tmp;
}`,
    porQue: 'La operación `%` equivale a hacer todas las restas posibles de una sola vez.',
    trampaMoulinette: 'Usar `while (a != b)` si `a <= 0` o `b <= 0` provoca bucle infinito.',
    origen: 'predefinida',
  },

  // ── print_hex (2) ──
  {
    id: 'l3-print_hex-base16',
    exerciseId: 'print_hex',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'print_hex: Recursión en base 16 con tabla `"0123456789abcdef"`',
    pregunta: '¿Cómo imprimir un entero positivo en hexadecimal en minúsculas usando solo `write` en 5 líneas?',
    pista: 'Divide entre 16 recursivamente y selecciona el dígito en `"0123456789abcdef"[n % 16]`.',
    codigoReto: `void put_hex(int n) {
    char *hex = "0123456789abcdef";
    if (n >= 16)
        put_hex(???);
    write(1, &hex[???], 1);
}`,
    respuesta: 'Si `n >= 16`, llama a `put_hex(n / 16)`. Luego escribe `&hex[n % 16]` con `write(1, &hex[n % 16], 1)`. Usa un `ft_atoi` propio porque `atoi` NO está permitido en `print_hex`.',
    codigoSolucion: `static void\tput_hex(int n)
{
\tchar\t*hex = "0123456789abcdef";

\tif (n >= 16)
\t\tput_hex(n / 16);
\twrite(1, &hex[n % 16], 1);
}`,
    porQue: 'Indexar un string literal `"0123456789abcdef"` evita `if/else` entre `0..9` y `a..f`, y maneja `n == 0` imprimiendo `"0"` de forma natural.',
    trampaMoulinette: 'Usar letras MAYÚSCULAS (`"0123456789ABCDEF"`), usar `atoi`/`printf` (prohibidas) u olvidar que `0` debe imprimir `"0\\n"`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-print_hex-atoi-propio',
    exerciseId: 'print_hex',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'print_hex: Funciones permitidas y conversión sin `atoi`',
    pregunta: '¿Qué funciones están permitidas en `print_hex` y cómo escribir la conversión decimal mínima para `argv[1]`?',
    pista: 'La ÚNICA función externa permitida es `write`.',
    codigoReto: `static int ft_atoi(char *s) {
    int n = 0;
    while (*s >= '0' && *s <= '9')
        n = n * 10 + (*s++ - '0');
    return (n);
}`,
    respuesta: 'Solo se permite `write`. Como el subject garantiza números positivos en base 10, un bucle `while (*s >= \'0\' && *s <= \'9\') n = n * 10 + (*s++ - \'0\');` convierte `argv[1]` limpiamente.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tif (argc == 2)
\t\tput_hex(ft_atoi(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Conocer las funciones permitidas de cada ejercicio evita un `forbidden function` (0 directo en Moulinette).',
    trampaMoulinette: 'Llamar a `atoi` de `<stdlib.h>` pensando que está permitida como en `do_op` o `pgcd`.',
    origen: 'predefinida',
  },

  // ── ft_atoi_base (2) ──
  {
    id: 'l3-ft_atoi_base-digitos',
    exerciseId: 'ft_atoi_base',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'sintaxis',
    titulo: 'ft_atoi_base: Mapeo de dígitos hex/alfanuméricos y validación `< str_base`',
    pregunta: '¿Cómo convertir un carácter `0-9`, `a-f` o `A-F` a su valor entero (0..15) y cuándo detener el bucle en `ft_atoi_base`?',
    pista: 'Si el dígito obtenido es `< 0` o `>= str_base`, el carácter no pertenece a la base y termina la conversión.',
    codigoReto: `int get_val(char c) {
    if (c >= '0' && c <= '9') return (c - '0');
    if (c >= 'a' && c <= 'f') return (???);
    if (c >= 'A' && c <= 'F') return (???);
    return (-1);
}`,
    respuesta: 'Minúsculas `a..f`: `c - \'a\' + 10`. Mayúsculas `A..F`: `c - \'A\' + 10`. En el bucle principal exige `(digit = get_val(*str)) >= 0 && digit < str_base`, acumulando `res = res * str_base + digit`.',
    codigoSolucion: `static int\tget_val(char c)
{
\tif (c >= '0' && c <= '9')
\t\treturn (c - '0');
\tif (c >= 'a' && c <= 'f')
\t\treturn (c - 'a' + 10);
\tif (c >= 'A' && c <= 'F')
\t\treturn (c - 'A' + 10);
\treturn (-1);
}

int\tft_atoi_base(const char *str, int str_base)
{
\tint\tsign = 1;
\tint\tres = 0;
\tint\tdigit;

\tif (!str || str_base < 2 || str_base > 16)
\t\treturn (0);
\twhile (*str == ' ' || (*str >= 9 && *str <= 13))
\t\tstr++;
\tif (*str == '-' || *str == '+')
\t{
\t\tif (*str == '-')
\t\t\tsign = -1;
\t\tstr++;
\t}
\twhile ((digit = get_val(*str)) >= 0 && digit < str_base)
\t{
\t\tres = res * str_base + digit;
\t\tstr++;
\t}
\treturn (res * sign);
}`,
    porQue: 'En base 8, el carácter `\'9\'` devuelve `digit = 9`, que falla `digit < 8` y detiene la lectura en el punto exacto.',
    trampaMoulinette: 'Olvidar comprobar `digit < str_base` (en base 2 `"10201"` debe devolver `2`, no seguir leyendo), o no aceptar tanto mayúsculas como minúsculas (`A-F` y `a-f`).',
    origen: 'predefinida',
  },
  {
    id: 'l3-ft_atoi_base-negativo',
    exerciseId: 'ft_atoi_base',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'ft_atoi_base: Manejo de signo negativo y base inválida',
    pregunta: '¿Qué debe hacer `ft_atoi_base` con `"-1a"` en base 16 y con un `str_base` fuera de `2..16`?',
    pista: 'En base 16, `1 * 16 + 10 = 26`, multiplicado por `-1` da `-26`.',
    codigoReto: `ft_atoi_base("-1a", 16) // -> ???
ft_atoi_base("101", 1)  // -> ???`,
    respuesta: '`ft_atoi_base("-1a", 16)` devuelve `-26`. Si `str_base < 2 || str_base > 16`, devuelve `0`. El signo `-` solo es válido como primer carácter (tras espacios si los hubiera).',
    codigoSolucion: `if (!str || str_base < 2 || str_base > 16)
\treturn (0);`,
    porQue: 'El subject de Rank 02 define `int ft_atoi_base(const char *str, int str_base)` para bases de 2 a 16 (a diferencia de la versión con `char *base` de Piscine).',
    trampaMoulinette: 'Multiplicar por 10 en vez de por `str_base` dentro del acumulador (`res = res * str_base + digit`).',
    origen: 'predefinida',
  },

  // ── str_capitalizer (2) ──
  {
    id: 'l3-str_capitalizer-multiargs',
    exerciseId: 'str_capitalizer',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'str_capitalizer: Primera letra en mayúscula y soporte de múltiples `argv`',
    pregunta: '¿Cómo capitalizar la PRIMERA letra de cada palabra y bajar el resto en TODOS los argumentos `argv[1..argc-1]`?',
    pista: 'Un carácter es inicio de palabra si `i == 0` o si `s[i - 1]` es espacio/tab. Además, recorre `arg = 1 .. argc - 1`.',
    codigoReto: `// Para cada s = argv[arg]:
// 1. Si s[i] es letra -> pasar a minúscula primero
// 2. Si es minúscula Y (i == 0 || is_sep(s[i - 1])) -> pasar a mayúscula`,
    respuesta: 'Itera por cada argumento desde `arg = 1` hasta `argc - 1`. En cada string: baja mayúsculas a minúsculas, y si el carácter es minúscula y (`i == 0 || s[i - 1] == \' \' || s[i - 1] == \'\\t\'`), súbelo a mayúscula (`-= 32`). Imprime `\\n` tras cada argumento.',
    codigoSolucion: `static void\tstr_cap(char *s)
{
\tint\t\ti = 0;
\tchar\tc;

\twhile (s[i])
\t{
\t\tc = s[i];
\t\tif (c >= 'A' && c <= 'Z')
\t\t\tc += 32;
\t\tif (c >= 'a' && c <= 'z' && (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\\t'))
\t\t\tc -= 32;
\t\twrite(1, &c, 1);
\t\ti++;
\t}
\twrite(1, "\\n", 1);
}`,
    porQue: 'Normalizar primero a minúscula y luego capitalizar solo los inicios de palabra evita ramas duplicadas para mayúsculas ya existentes.',
    trampaMoulinette: 'Procesar solo `argv[1]` (el subject exige procesar TODOS los argumentos cuando `argc > 1`) o modificar números/símbolos.',
    origen: 'predefinida',
  },
  {
    id: 'l3-str_capitalizer-numero-inicio',
    exerciseId: 'str_capitalizer',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'str_capitalizer: Palabra que empieza por dígito o símbolo (`"42paris"`)',
    pregunta: 'En `str_capitalizer`, ¿cómo debe salir `"42paris"` según la definición de palabra de 42?',
    pista: 'El primer carácter de la palabra es `\'4\'` (no es letra); `\'p\'` es el segundo carácter de la palabra.',
    codigoReto: `./str_capitalizer "42paris" // -> "42paris" o "42Paris"?`,
    respuesta: 'Debe salir `"42paris"`: la palabra empieza en `\'4\'`, así que `\'p\'` NO es el primer carácter de la palabra (`s[i - 1]` es `\'4\'`, no espacio/tab) y permanece en minúscula.',
    codigoSolucion: `// Comprobar (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\\t')
// cumple exactamente la definición de palabra delimitada por espacio/tab.`,
    porQue: 'En los subjects de 42, una palabra es una secuencia delimitada por espacios/tabs o inicio/fin de cadena, no solo secuencias alfabéticas.',
    trampaMoulinette: 'Capitalizar la primera LETRA tras un número (`"42Paris"`) cuando Moulinette espera `"42paris"`.',
    origen: 'predefinida',
  },

  // ── rstr_capitalizer (2) ──
  {
    id: 'l3-rstr_capitalizer-lookahead',
    exerciseId: 'rstr_capitalizer',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'resolucion',
    titulo: 'rstr_capitalizer: Lookahead `s[i + 1]` para la ÚLTIMA letra de cada palabra',
    pregunta: '¿Qué condición exacta detecta si `s[i]` es el último carácter de una palabra en `rstr_capitalizer`?',
    pista: 'Mira un paso hacia adelante: `s[i + 1]` debe ser espacio, tab o fin de cadena `\'\\0\'`.',
    codigoReto: `if (c >= 'a' && c <= 'z' && (???))
    c -= 32;`,
    respuesta: 'Comprueba `(s[i + 1] == \' \' || s[i + 1] == \'\\t\' || s[i + 1] == \'\\0\')`. Al estar dentro de `while (s[i])`, leer `s[i + 1]` siempre es seguro porque al menos existe el terminador `\'\\0\'`.',
    codigoSolucion: `static void\trstr_cap(char *s)
{
\tint\t\ti = 0;
\tchar\tc;

\twhile (s[i])
\t{
\t\tc = s[i];
\t\tif (c >= 'A' && c <= 'Z')
\t\t\tc += 32;
\t\tif (c >= 'a' && c <= 'z'
\t\t\t&& (s[i + 1] == ' ' || s[i + 1] == '\\t' || s[i + 1] == '\\0'))
\t\t\tc -= 32;
\t\twrite(1, &c, 1);
\t\ti++;
\t}
\twrite(1, "\\n", 1);
}`,
    porQue: 'Es el espejo exacto de `str_capitalizer`: en lugar de mirar hacia atrás (`i == 0 || is_sep(s[i - 1])`), miras un byte hacia adelante (`s[i + 1]`).',
    trampaMoulinette: 'Olvidar `s[i + 1] == \'\\0\'` (no capitalizaría la última palabra del string) o confundirlo con `str_capitalizer`.',
    origen: 'predefinida',
  },
  {
    id: 'l3-rstr_capitalizer-argc',
    exerciseId: 'rstr_capitalizer',
    bloque: 'rank02',
    nivel: 3,
    categoria: 'casos_limite',
    titulo: 'rstr_capitalizer: Múltiples argumentos y caso `argc == 1`',
    pregunta: '¿Qué debe hacer `rstr_capitalizer` cuando `argc == 1` frente a cuando recibe 3 argumentos?',
    pista: 'Sin argumentos imprime `"\\n"`; con 3 argumentos imprime 3 líneas, una por cada `argv[k]`.',
    codigoReto: `if (argc == 1)
    write(1, "\\n", 1);
else {
    int k = 1;
    while (k < argc)
        rstr_cap(argv[k++]);
}`,
    respuesta: 'Si `argc == 1`, escribe un único `\\n`. Si `argc > 1`, procesa cada `argv[1] .. argv[argc - 1]` en orden, imprimiendo cada resultado seguido de su `\\n`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 1;

\tif (argc == 1)
\t\twrite(1, "\\n", 1);
\twhile (i < argc)
\t{
\t\trstr_cap(argv[i]);
\t\ti++;
\t}
\treturn (0);
}`,
    porQue: 'Tanto `str_capitalizer` como `rstr_capitalizer` aceptan 1 o más parámetros y muestran un resultado por línea.',
    trampaMoulinette: 'Comprobar `if (argc == 2)` e ignorar cuando Moulinette pasa 2 o 3 cadenas.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // NIVEL 4 (10 ejercicios · 26 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── ft_itoa (2) ──
  {
    id: 'l4-ft_itoa-int_min',
    exerciseId: 'ft_itoa',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'ft_itoa: El peligro de `INT_MIN` (-2147483648)',
    pregunta: '¿Por qué hacer `if (n < 0) n = -n;` sobre un `int` provoca overflow en `ft_itoa(-2147483648)`?',
    pista: 'Un `int` de 32 bits solo llega hasta `+2147483647`.',
    codigoReto: `int n = -2147483648;
n = -n; // ¡Undefined behavior / sigue siendo negativo!`,
    respuesta: '`+2147483648` no cabe en `int` de 32 bits. Promociona a `long num = nbr;` antes de negar (`if (num < 0) num = -num;`), así `2147483648L` cabe sin desbordamiento.',
    codigoSolucion: `char\t*ft_itoa(int nbr)
{
\tlong\tn = nbr;
\tint\t\tlen = (n <= 0) ? 1 : 0;
\tlong\ttmp = (n < 0) ? -n : n;
\tchar\t*res;

\twhile (tmp > 0)
\t{
\t\ttmp /= 10;
\t\tlen++;
\t}
\tres = malloc((len + 1) * sizeof(char));
\tif (!res)
\t\treturn (NULL);
\tres[len] = '\\0';
\tif (n == 0)
\t\tres[0] = '0';
\tif (n < 0)
\t{
\t\tres[0] = '-';
\t\tn = -n;
\t}
\twhile (n > 0)
\t{
\t\tres[--len] = (n % 10) + '0';
\t\tn /= 10;
\t}
\treturn (res);
}`,
    porQue: 'Usar `long` elimina casos especiales frágiles y llenar desde `res[--len]` hacia la izquierda evita tener que invertir el string.',
    trampaMoulinette: 'Olvidar el caso `nbr == 0` (si `len` empieza en 0, devuelve `""` en vez de `"0"`), u olvidar el `+ 1` para `\'\\0\'`.',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_itoa-llenado-inverso',
    exerciseId: 'ft_itoa',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'ft_itoa: Contar longitud exacta y rellenar desde el final',
    pregunta: '¿Por qué `int len = (n <= 0) ? 1 : 0;` funciona tanto para `n == 0` como para cualquier `n < 0`?',
    pista: 'El `0` necesita 1 hueco para `\'0\'`; un negativo necesita 1 hueco extra para `\'-\'`.',
    codigoReto: `// n = 0   -> len empieza en 1, while (tmp > 0) no entra -> len = 1 ("0")
// n = -42 -> len empieza en 1, tmp = 42 suma 2          -> len = 3 ("-42")`,
    respuesta: 'Si `n == 0`, ese hueco inicial guarda `\'0\'`. Si `n < 0`, ese hueco extra reserva la posición `res[0]` para el signo `\'-\'`, mientras el `while (tmp > 0)` cuenta los dígitos absolutos.',
    codigoSolucion: `int\tlen = (n <= 0) ? 1 : 0;
// ...
res[len] = '\\0';
while (n > 0)
{
\tres[--len] = (n % 10) + '0';
\tn /= 10;
}`,
    porQue: 'Unifica los casos `0`, positivos y negativos en una sola fórmula de longitud exacta.',
    trampaMoulinette: 'Sobrescribir `res[0] = \'-\'` con un dígito por calcular mal `len`.',
    origen: 'predefinida',
  },

  // ── fprime (2) ──
  {
    id: 'l4-fprime-factores',
    exerciseId: 'fprime',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'fprime: Descomposición factorial sin función `is_prime`',
    pregunta: '¿Por qué no es necesario comprobar si `f` es primo en el bucle de `fprime`?',
    pista: 'Al dividir exhaustivamente por `2`, luego por `3`..., ¿puede `n` seguir siendo divisible por `4`, `6` o `9`?',
    codigoReto: `int f = 2;
while (f <= n) {
    if (n % f == 0) {
        printf("%d", f);
        if (n != f) printf("*");
        n /= f;
    } else
        f++;
}`,
    respuesta: 'Al agotar por completo cada factor menor antes de incrementar `f`, ningún número compuesto podrá dividir al `n` restante (sus factores primos menores ya fueron eliminados). Solo entran divisores primos.',
    codigoSolucion: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\tint\tn;
\tint\tf = 2;

\tif (argc == 2)
\t{
\t\tn = atoi(argv[1]);
\t\tif (n == 1)
\t\t\tprintf("1");
\t\twhile (f <= n)
\t\t{
\t\t\tif (n % f == 0)
\t\t\t{
\t\t\t\tprintf("%d", f);
\t\t\t\tif (n != f)
\t\t\t\t\tprintf("*");
\t\t\t\tn /= f;
\t\t\t}
\t\t\telse
\t\t\t\tf++;
\t\t}
\t}
\tprintf("\\n");
\treturn (0);
}`,
    porQue: '`if (n != f) printf("*");` imprime el asterisco solo si todavía quedan más factores después de dividir `n /= f`.',
    trampaMoulinette: 'Olvidar el caso `n == 1` (debe imprimir `"1\\n"`), imprimir un `*` sobrante al final o incrementar `f++` incluso cuando sí dividió (perdería factores repetidos como `2*2*2`).',
    origen: 'predefinida',
  },
  {
    id: 'l4-fprime-factores-repetidos',
    exerciseId: 'fprime',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'fprime: No incrementar `f` cuando `n % f == 0`',
    pregunta: '¿Qué saldría para `./fprime 12` si incrementaras `f++` en cada iteración en lugar de ponerlo en el `else`?',
    pista: '`12 = 2 * 2 * 3`: el factor `2` debe probarse dos veces seguidas.',
    codigoReto: `// Correcto para 12: 2*2*3
// Con f++ siempre: 12/2=6 -> f=3 -> 6/3=2 -> termina mal!`,
    respuesta: 'Si incrementas `f` tras dividir por `2`, pasarías a `f = 3` dejando un factor `2` atrapado que ya nunca volverás a probar (para 12 imprimiría `2*3` y omitiría un `2`). Solo debes hacer `f++` en el `else`.',
    codigoSolucion: `if (n % f == 0)
{
\tprintf("%d", f);
\tif (n != f)
\t\tprintf("*");
\tn /= f;
}
else
\tf++;`,
    porQue: 'Mantener `f` tras dividir garantiza extraer la multiplicidad completa de cada factor primo.',
    trampaMoulinette: 'Poner `f++` fuera del `else` o no usar `printf` cuando sí está permitido.',
    origen: 'predefinida',
  },

  // ── ft_split (3) ──
  {
    id: 'l4-ft_split-dos_pasadas',
    exerciseId: 'ft_split',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'ft_split: Las 4 fases infalibles de implementación',
    pregunta: '¿Cuáles son las 4 fases indispensables para implementar `char **ft_split(char *str)` en Rank 02?',
    pista: '1) Contar palabras, 2) `malloc((words + 1) * sizeof(char *))`, 3) Reservar y copiar cada palabra, 4) Terminar con `res[words] = NULL`.',
    codigoReto: `char **ft_split(char *str) {
    // Fase 1: count_words(str)
    // Fase 2: malloc((words + 1) * sizeof(char *))
    // Fase 3: para cada palabra, medir len, malloc(len + 1), copiar + '\\0'
    // Fase 4: res[words] = NULL;
}`,
    respuesta: '1) Cuenta palabras separadas por `\' \'`, `\'\\t\'`, `\'\\n\'`. 2) Reserva el array de punteros con `+ 1` para el `NULL` final. 3) Por cada palabra, salta separadores, mide `len`, reserva `len + 1` bytes, copia y cierra `\'\\0\'`. 4) Cierra el array con `res[i] = NULL`.',
    codigoSolucion: `static int\tis_sep(char c)
{
\treturn (c == ' ' || c == '\\t' || c == '\\n');
}

static int\tcount_words(char *s)
{
\tint\tcount = 0;

\twhile (*s)
\t{
\t\twhile (*s && is_sep(*s))
\t\t\ts++;
\t\tif (*s)
\t\t{
\t\t\tcount++;
\t\t\twhile (*s && !is_sep(*s))
\t\t\t\ts++;
\t\t}
\t}
\treturn (count);
}`,
    porQue: 'Usar exactamente la misma función `is_sep` al contar y al extraer garantiza que el número de palabras extraídas coincide 100% con el tamaño reservado.',
    trampaMoulinette: 'Olvidar `res[i] = NULL`, olvidar `res[i][len] = \'\\0\'` o reservar `sizeof(char)` en lugar de `sizeof(char *)` para el array principal.',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_split-memoria',
    exerciseId: 'ft_split',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'memoria_punteros',
    titulo: 'ft_split: `sizeof(char *)` vs `sizeof(char)` en doble puntero',
    pregunta: '¿Qué catástrofe ocurre si escribes `malloc((words + 1) * sizeof(char))` en vez de `sizeof(char *)` para `char **res`?',
    pista: 'En 64 bits un puntero `char *` mide 8 bytes, mientras que `char` mide 1 byte.',
    codigoReto: `char **res = malloc((words + 1) * sizeof(char)); // ❌ ¡8 veces menos memoria!`,
    respuesta: 'En arquitecturas de 64 bits `sizeof(char *) == 8`, pero `sizeof(char) == 1`. Reservarías 8 veces menos memoria de la necesaria, sobrescribiendo metadatos del heap al guardar los punteros `res[i]` y provocando SIGSEGV o SIGABRT.',
    codigoSolucion: `char\t**res = malloc((words + 1) * sizeof(char *));`,
    porQue: 'Cada celda de `char **res` almacena una dirección de 8 bytes (`char *`), no un carácter.',
    trampaMoulinette: 'Confundir `sizeof(char *)` para el array contenedor con `sizeof(char)` para cada palabra.',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_split-delimitadores',
    exerciseId: 'ft_split',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'ft_split: Diferencia entre Rank 02 (espacio/tab/newline) y Libft (`char c`)',
    pregunta: '¿Qué delimitadores separa `ft_split` en Exam Rank 02 frente a `ft_split` de Libft, y qué devuelve con `""`?',
    pista: 'En Rank 02 recibe solo `char *str` (sin `char c`); en Libft recibe `(char const *s, char c)`.',
    codigoReto: `// Rank 02: char **ft_split(char *str); -> separa por ' ', '\\t', '\\n'
// Con str = "   \\t\\n  " -> devuelve ???`,
    respuesta: 'En Rank 02 los separadores son `\' \'`, `\'\\t\'` y `\'\\n\'`. Si `str` está vacío o solo tiene separadores (`words == 0`), devuelve un array de 1 elemento en el heap cuyo único elemento es `res[0] = NULL` (NO devuelve `NULL`).',
    codigoSolucion: `// Si words == 0:
// malloc(1 * sizeof(char *)) -> res[0] = NULL; return (res);`,
    porQue: 'El llamador puede iterar `while (tab[i]) ...` de forma segura sin crashear y luego hacer `free(tab)`.',
    trampaMoulinette: 'Olvidar `\'\\n\'` en `is_sep` (en Rank 02 el subject exige espacio, tab Y salto de línea) o crear strings vacíos `""` entre separadores consecutivos.',
    origen: 'predefinida',
  },

  // ── sort_list (2) ──
  {
    id: 'l4-sort_list-swap_data',
    exerciseId: 'sort_list',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'memoria_punteros',
    titulo: 'sort_list: Intercambiar `data` vs reconectar punteros `next`',
    pregunta: 'En `sort_list(t_list *lst, int (*cmp)(int, int))`, ¿por qué conviene intercambiar `lst->data` en vez de relinkar nodos?',
    pista: 'El subject solo pide que la lista quede ordenada según `cmp`, preservando el puntero inicial `start`.',
    codigoReto: `if (!(*cmp)(lst->data, lst->next->data)) {
    // swap data y reiniciar cursor
}`,
    respuesta: 'Intercambiar `lst->data` con `lst->next->data` (usando `int tmp`) evita mantener punteros `prev`, evita perder la cabeza de la lista y reduce el algoritmo a 12 líneas infalibles. Tras un intercambio, reinicia `lst = start;`.',
    codigoSolucion: `t_list\t*sort_list(t_list *lst, int (*cmp)(int, int))
{
\tint\t\ttmp;
\tt_list\t*start;

\tstart = lst;
\twhile (lst && lst->next)
\t{
\t\tif ((*cmp)(lst->data, lst->next->data) == 0)
\t\t{
\t\t\ttmp = lst->data;
\t\t\tlst->data = lst->next->data;
\t\t\tlst->next->data = tmp;
\t\t\tlst = start;
\t\t}
\t\telse
\t\t\tlst = lst->next;
\t}
\treturn (start);
}`,
    porQue: '`cmp(a, b)` devuelve `0` cuando el par está desordenado y distinto de `0` cuando ya están en orden.',
    trampaMoulinette: 'Olvidar `lst = start;` tras un swap (la lista queda parcialmente desordenada) o comprobar `while (lst->next)` sin `lst &&` (Segfault en lista vacía).',
    origen: 'predefinida',
  },
  {
    id: 'l4-sort_list-cmp-semantica',
    exerciseId: 'sort_list',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'sort_list: Convención del puntero a función `cmp(a, b)`',
    pregunta: 'En `sort_list`, ¿cuándo debes intercambiar `a` y `b`: cuando `cmp(a, b) == 0` o cuando `cmp(a, b) > 0`?',
    pista: 'El ejemplo del subject es `int ascending(int a, int b) { return (a <= b); }`.',
    codigoReto: `int ascending(int a, int b) {
    return (a <= b); // 1 si ordenados, 0 si desordenados
}`,
    respuesta: 'Intercambias SOLO cuando `cmp(lst->data, lst->next->data) == 0`. Para elementos iguales (`a == b`), `ascending` devuelve `1` (no intercambia), lo que impide un bucle infinito con duplicados.',
    codigoSolucion: `if (cmp(lst->data, lst->next->data) == 0)
\t// intercambiar`,
    porQue: 'A diferencia de `strcmp` (que devuelve `<0, 0, >0`), el `cmp` de `sort_list` es booleano: `!= 0` significa "en orden", `0` significa "intercambiar".',
    trampaMoulinette: 'Confundir la semántica con `strcmp` y escribir `if (cmp(...) > 0)`, rompiendo el orden o generando bucle infinito.',
    origen: 'predefinida',
  },

  // ── rev_wstr (2) ──
  {
    id: 'l4-rev_wstr-retroceso',
    exerciseId: 'rev_wstr',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'rev_wstr: Imprimir palabras de derecha a izquierda sin `malloc`',
    pregunta: '¿Cómo recorrer `argv[1]` desde el final para imprimir cada palabra en orden inverso con exactamente 1 espacio entre ellas?',
    pista: 'Encuentra `[start, end]` de cada palabra desde atrás, escríbela, y si `start > 0` escribe `" "`.',
    codigoReto: `// i empieza en strlen(s) - 1
// while (i >= 0): marcar end = i, retroceder hasta separador -> start = i + 1
// escribir [start..end]; si aún quedan palabras a la izquierda -> write(1, " ", 1)`,
    respuesta: 'Empieza al final (`i = len - 1`). En cada paso: salta espacios hacia atrás, guarda `end = i`, retrocede la palabra hasta separador o `< 0`, escribe `argv[1][i + 1 .. end]`. Antes de imprimir una nueva palabra (excepto la primera), o si `i >= 0` tras saltar separadores, escribe `" "`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;
\tint\tend;
\tint\tfirst = 1;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t\ti++;
\t\ti--;
\t\twhile (i >= 0)
\t\t{
\t\t\twhile (i >= 0 && (argv[1][i] == ' ' || argv[1][i] == '\\t'))
\t\t\t\ti--;
\t\t\tif (i < 0)
\t\t\t\tbreak ;
\t\t\tend = i;
\t\t\twhile (i >= 0 && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t\t\ti--;
\t\t\tif (!first)
\t\t\t\twrite(1, " ", 1);
\t\t\twrite(1, &argv[1][i + 1], end - i);
\t\t\tfirst = 0;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'La bandera `first` garantiza un único espacio entre palabras y cero trailing spaces, sin usar `malloc` ni riesgo de leaks.',
    trampaMoulinette: 'Invertir las letras de cada palabra (confundiéndolo con `rev_print`) o dejar un espacio al final tras la primera palabra del input.',
    origen: 'predefinida',
  },
  {
    id: 'l4-rev_wstr-longitud-write',
    exerciseId: 'rev_wstr',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'sintaxis',
    titulo: 'rev_wstr: Cálculo de longitud de palabra `end - i`',
    pregunta: 'Si `end` es el índice del último carácter de la palabra e `i` quedó en el separador anterior (o `-1`), ¿cuántos bytes mide la palabra?',
    pista: 'La palabra ocupa `start = i + 1` hasta `end` inclusive: `end - start + 1`.',
    codigoReto: `// Ejemplo: "hola" -> start = 0 (i = -1), end = 3
// end - (i + 1) + 1 = end - i = 3 - (-1) = 4 ✓`,
    respuesta: 'La longitud es exactamente `end - i` bytes, empezando en `&argv[1][i + 1]`.',
    codigoSolucion: `write(1, &argv[1][i + 1], end - i);`,
    porQue: 'Incluso cuando `i == -1` (primera palabra de la cadena), `i + 1 == 0` y `end - (-1) == end + 1`.',
    trampaMoulinette: 'Escribir `end - i + 1` (escribiría 1 byte de más, incluyendo el espacio siguiente o el `\'\\0\'`).',
    origen: 'predefinida',
  },

  // ── rostring (2) ──
  {
    id: 'l4-rostring-rotacion',
    exerciseId: 'rostring',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'rostring: Guardar `[start, end]` de la primera palabra y emitirla al final',
    pregunta: '¿Cómo rotar las palabras una posición a la izquierda en `rostring` sin usar `malloc` y con espacios limpios?',
    pista: '1) Localiza `[start, end]` de la 1ª palabra. 2) Imprime las palabras restantes separadas por 1 espacio. 3) Imprime la 1ª palabra al final.',
    codigoReto: `// "  que la  lumiere  " -> "la lumiere que\\n"
// "   solo   "          -> "solo\\n"`,
    respuesta: 'Salta espacios iniciales y marca `start = i`, avanza la 1ª palabra y marca `end = i`. Imprime el resto de palabras con bandera de espacio, recordando `printed_other = 1`. Al acabar, si `printed_other` escribe `" "`, y luego `write(1, &s[start], end - start)`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0, start, end, printed = 0;

\tif (argc > 1)
\t{
\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\ti++;
\t\tstart = i;
\t\twhile (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t\ti++;
\t\tend = i;
\t\twhile (argv[1][i])
\t\t{
\t\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\t\ti++;
\t\t\tif (!argv[1][i])
\t\t\t\tbreak ;
\t\t\tif (printed)
\t\t\t\twrite(1, " ", 1);
\t\t\twhile (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t\t\twrite(1, &argv[1][i++], 1);
\t\t\tprinted = 1;
\t\t}
\t\tif (end > start)
\t\t{
\t\t\tif (printed)
\t\t\t\twrite(1, " ", 1);
\t\t\twrite(1, &argv[1][start], end - start);
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Funciona con 0, 1 o N palabras y colapsa múltiples espacios/tabs en exactamente un solo espacio.',
    trampaMoulinette: 'Comprobar `argc == 2` en vez de `argc > 1` (el subject de `rostring` especifica que con más de 1 argumento se procesa el primero), o dejar espacio delante si solo hay 1 palabra.',
    origen: 'predefinida',
  },
  {
    id: 'l4-rostring-argc-mayor-1',
    exerciseId: 'rostring',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'rostring: Trampa de `argc > 1` (múltiples argumentos)',
    pregunta: '¿Qué debe hacer `./rostring "hola mundo" "ignorado"` según el subject oficial de `rostring`?',
    pista: 'A diferencia de `first_word` o `epur_str`, `rostring` exige `argc > 1`, no `argc == 2`.',
    codigoReto: `// Subject: "If there is more than one argument, display only the first one rotated"
if (argc > 1) // ✓ NO argc == 2`,
    respuesta: 'Debe rotar e imprimir únicamente `argv[1]` (`"mundo hola\\n"`) ignorando los argumentos adicionales. Solo imprime `"\\n"` si `argc < 2` (0 argumentos).',
    codigoSolucion: `if (argc > 1)
{
\t// rotar argv[1]
}
write(1, "\\n", 1);`,
    porQue: 'Es una de las diferencias más traicioneras entre subjects de Rank 02: leer la cláusula de `argc` salva el ejercicio.',
    trampaMoulinette: 'Escribir `if (argc == 2)` por costumbre y fallar el test multi-argumento de Moulinette.',
    origen: 'predefinida',
  },

  // ── sort_int_tab (2) ──
  {
    id: 'l4-sort_int_tab-burbuja',
    exerciseId: 'sort_int_tab',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'sort_int_tab: Ordenación in-place segura para `size < 2`',
    pregunta: '¿Cómo implementar `void sort_int_tab(int *tab, unsigned int size)` evitando underflow cuando `size == 0`?',
    pista: 'Si `size == 0`, `size - 1` en `unsigned int` vale `4294967295` (`UINT_MAX`)! Protege `if (size < 2) return;`.',
    codigoReto: `void sort_int_tab(int *tab, unsigned int size) {
    unsigned int i = 0;
    // ¡PELIGRO si size == 0 y haces i < size - 1!
    while (i < size - 1) ...
}`,
    respuesta: 'Pon `if (size < 2) return ;` al inicio. Luego compara `tab[i] > tab[i + 1]`: si están desordenados, intercámbialos y reinicia `i = 0` (o usa bubble sort con doble bucle); si no, `i++`.',
    codigoSolucion: `void\tsort_int_tab(int *tab, unsigned int size)
{
\tunsigned int\ti = 0;
\tint\t\t\t\ttmp;

\tif (size < 2)
\t\treturn ;
\twhile (i < size - 1)
\t{
\t\tif (tab[i] > tab[i + 1])
\t\t{
\t\t\ttmp = tab[i];
\t\t\ttab[i] = tab[i + 1];
\t\t\ttab[i + 1] = tmp;
\t\t\ti = 0;
\t\t}
\t\telse
\t\t\ti++;
\t}
}`,
    porQue: 'Al proteger `size < 2`, `size - 1` nunca hace underflow y los arrays de 0 o 1 elemento ya están ordenados.',
    trampaMoulinette: 'No comprobar `size < 2` antes de `size - 1`, provocando Segfault inmediato en array vacío, o usar `>=` causando bucle infinito con duplicados.',
    origen: 'predefinida',
  },
  {
    id: 'l4-sort_int_tab-duplicados',
    exerciseId: 'sort_int_tab',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'sort_int_tab: Por qué `>=` provoca bucle infinito con duplicados',
    pregunta: '¿Qué ocurre si escribes `if (tab[i] >= tab[i + 1])` en la versión con `i = 0` de `sort_int_tab`?',
    pista: 'Prueba con `{3, 3}`.',
    codigoReto: `if (tab[i] >= tab[i + 1]) { // ❌ BUCLE INFINITO con duplicados!
    swap(&tab[i], &tab[i + 1]);
    i = 0;
}`,
    respuesta: 'Con dos elementos iguales (`3 >= 3`), intercambia `3` con `3` y reinicia `i = 0` eternamente, colgando el programa por TLE. La comparación DEBE ser estricta: `tab[i] > tab[i + 1]`.',
    codigoSolucion: `if (tab[i] > tab[i + 1])
{
\ttmp = tab[i];
\ttab[i] = tab[i + 1];
\ttab[i + 1] = tmp;
\ti = 0;
}`,
    porQue: 'El subject indica expresamente que los duplicados deben conservarse y el orden es ascendente (`<=`).',
    trampaMoulinette: 'Usar `>=` en lugar de `>` o eliminar duplicados.',
    origen: 'predefinida',
  },

  // ── ft_list_foreach (2) ──
  {
    id: 'l4-ft_list_foreach-callback',
    exerciseId: 'ft_list_foreach',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'memoria_punteros',
    titulo: 'ft_list_foreach: Aplicar puntero a función `(*f)(void *)` a cada nodo',
    pregunta: '¿Cómo implementar `ft_list_foreach(t_list *begin_list, void (*f)(void *))` de forma segura?',
    pista: 'Comprueba `if (!f) return;` y llama a `(*f)(begin_list->data)` antes de avanzar `begin_list = begin_list->next`.',
    codigoReto: `void ft_list_foreach(t_list *begin_list, void (*f)(void *)) {
    while (begin_list) {
        ???;
        begin_list = begin_list->next;
    }
}`,
    respuesta: 'Valida `if (!f) return;`. Luego recorre con `while (begin_list)`: ejecuta `(*f)(begin_list->data);` (o `f(begin_list->data);`) y avanza `begin_list = begin_list->next;`.',
    codigoSolucion: `#include "ft_list.h"

void\tft_list_foreach(t_list *begin_list, void (*f)(void *))
{
\tif (!f)
\t\treturn ;
\twhile (begin_list)
\t{
\t\t(*f)(begin_list->data);
\t\tbegin_list = begin_list->next;
\t}
}`,
    porQue: 'Pasar `begin_list->data` (y no `begin_list`) cumple exactamente la firma `void (*f)(void *)`.',
    trampaMoulinette: 'Pasar `begin_list` en vez de `begin_list->data`, olvidar avanzar `begin_list = begin_list->next` (bucle infinito), o usar `content` en vez de `data`.',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_list_foreach-orden',
    exerciseId: 'ft_list_foreach',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'sintaxis',
    titulo: 'ft_list_foreach: Sintaxis de puntero a función en C',
    pregunta: 'En C, ¿qué diferencia hay entre llamar a `(*f)(ptr)` y `f(ptr)`, y qué significa `void (*f)(void *)`?',
    pista: 'Los paréntesis alrededor de `(*f)` son obligatorios en la declaración para no declarar una función que devuelve `void *`.',
    codigoReto: `void (*f)(void *);  // puntero a función que recibe void* y devuelve void
void *f(void *);    // función que recibe void* y devuelve void*`,
    respuesta: 'Al declarar el parámetro, `void (*f)(void *)` declara un puntero a función. Al invocarlo, en C estándar tanto `(*f)(data)` como `f(data)` son equivalentes y completamente válidos.',
    codigoSolucion: `(*f)(begin_list->data); // o f(begin_list->data);`,
    porQue: 'Leer correctamente declaraciones de punteros a función es esencial para `ft_list_foreach`, `ft_list_remove_if`, `sort_list`, `ft_strmapi` y `ft_lstmap`.',
    trampaMoulinette: 'Olvidar los paréntesis en la firma (`void *f(void *)`), rompiendo el prototipo esperado.',
    origen: 'predefinida',
  },

  // ── ft_list_remove_if (3) ──
  {
    id: 'l4-ft_list_remove_if-doble-puntero',
    exerciseId: 'ft_list_remove_if',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'memoria_punteros',
    titulo: 'ft_list_remove_if: Por qué `begin_list` es `t_list **` (doble puntero)',
    pregunta: '¿Por qué `ft_list_remove_if` recibe `t_list **begin_list` y cómo actualizar la cabeza si el primer nodo coincide?',
    pista: 'Si el primer nodo se borra con `free`, el puntero del llamador debe pasar a apuntar al segundo nodo.',
    codigoReto: `void ft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)()) {
    if (!begin_list || !*begin_list)
        return ;
    t_list *cur = *begin_list;
    if (cmp(cur->data, data_ref) == 0) {
        *begin_list = ???;
        free(cur);
        ft_list_remove_if(begin_list, data_ref, cmp);
    } ...
}`,
    respuesta: 'Recibe `t_list **` porque borrar el primer nodo requiere modificar el puntero cabeza en el llamador (`*begin_list = cur->next`). Con recursión elegante o puntero a puntero (`t_list **pp`), el caso cabeza y el caso intermedio se unifican sin casos especiales.',
    codigoSolucion: `#include <stdlib.h>
#include "ft_list.h"

void\tft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)())
{
\tt_list\t*cur;

\tif (!begin_list || !*begin_list)
\t\treturn ;
\tcur = *begin_list;
\tif (cmp(cur->data, data_ref) == 0)
\t{
\t\t*begin_list = cur->next;
\t\tfree(cur);
\t\tft_list_remove_if(begin_list, data_ref, cmp);
\t}
\telse
\t\tft_list_remove_if(&cur->next, data_ref, cmp);
}`,
    porQue: 'Cuando borras `*begin_list`, el nuevo `*begin_list` pasa a ser el antiguo segundo nodo; volver a llamar con `begin_list` (no `&cur->next`) revisa también ese nuevo nodo por si hay coincidencias consecutivas.',
    trampaMoulinette: 'Leer `cur->next` DESPUÉS de `free(cur)` (use-after-free), o avanzar tras borrar saltándose dos nodos coincidentes seguidos.',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_list_remove_if-iterativa',
    exerciseId: 'ft_list_remove_if',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'ft_list_remove_if: Patrón iterativo con puntero a puntero (`t_list **`)',
    pregunta: '¿Cómo implementar `ft_list_remove_if` en versión iterativa O(1) en pila sin diferenciar cabeza vs resto?',
    pista: 'Mantén `t_list **curr = begin_list;` apuntando al puntero que enlaza al nodo actual.',
    codigoReto: `t_list **curr = begin_list;
while (*curr) {
    if (cmp((*curr)->data, data_ref) == 0) {
        t_list *tmp = *curr;
        *curr = tmp->next;
        free(tmp);
    } else
        curr = &(*curr)->next;
}`,
    respuesta: '`*curr` es el enlace actual (al principio `*begin_list`, luego `prev->next`). Si coincide: guarda `tmp = *curr`, reconecta `*curr = tmp->next` y haz `free(tmp)` SIN avanzar `curr`. Si no coincide: `curr = &(*curr)->next`.',
    codigoSolucion: `void\tft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)())
{
\tt_list\t**curr;
\tt_list\t*tmp;

\tif (!begin_list || !cmp)
\t\treturn ;
\tcurr = begin_list;
\twhile (*curr)
\t{
\t\tif (cmp((*curr)->data, data_ref) == 0)
\t\t{
\t\t\ttmp = *curr;
\t\t\t*curr = tmp->next;
\t\t\tfree(tmp);
\t\t}
\t\telse
\t\t\tcurr = &(*curr)->next;
\t}
}`,
    porQue: 'Es el célebre truco de Linus Torvalds: eliminar el "caso especial de la cabeza" operando sobre el enlace (`t_list **`) en vez de sobre el nodo.',
    trampaMoulinette: 'Hacer `free(tmp->data)` cuando el subject NO pide liberar `data` (podría ser memoria en stack o literales de solo lectura → SIGABRT).',
    origen: 'predefinida',
  },
  {
    id: 'l4-ft_list_remove_if-no-free-data',
    exerciseId: 'ft_list_remove_if',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'ft_list_remove_if: Solo se libera el nodo (`free(cur)`), NO `cur->data`',
    pregunta: '¿Debes llamar a `free(cur->data)` dentro de `ft_list_remove_if`?',
    pista: 'Observa que `ft_list_remove_if` NO recibe ninguna función `del` (a diferencia de `ft_lstclear`).',
    codigoReto: `free(cur->data); // ❌ ¡NUNCA! ¿Por qué?
free(cur);       // ✓ Solo el nodo t_list`,
    respuesta: 'NO. `cur->data` puede apuntar a literales de cadena (`"hola"`), enteros en el stack o structs estáticos. Hacer `free(cur->data)` provoca `Aborted (invalid pointer)` en Moulinette. Solo debes liberar el nodo `t_list` con `free(cur)`.',
    codigoSolucion: `*begin_list = cur->next;
free(cur);`,
    porQue: 'El llamador es dueño de `data`; la función solo libera la estructura de enlace `t_list` reservada para el nodo.',
    trampaMoulinette: 'Liberar `cur->data` o olvidar comprobar `cmp(...) == 0` (en `ft_list_remove_if`, `cmp` devuelve `0` cuando son IGUALES, como `strcmp`).',
    origen: 'predefinida',
  },

  // ── flood_fill (2) ──
  {
    id: 'l4-flood_fill-condiciones',
    exerciseId: 'flood_fill',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'resolucion',
    titulo: 'flood_fill: Condiciones de parada y orden `tab[y][x]` en DFS',
    pregunta: '¿Cuáles son las condiciones de parada obligatorias de `fill()` y en qué orden se indexa `tab`?',
    pista: '1) Límites de `size`, 2) Carácter distinto de `target` (incluye los ya pintados con `\'F\'`). En 2D: fila es `y`, columna es `x`.',
    codigoReto: `void fill(char **tab, t_point size, t_point cur, char target) {
    if (cur.x < 0 || cur.x >= size.x || cur.y < 0 || cur.y >= size.y)
        return ;
    if (tab[???][???] != target)
        return ;
    ...
}`,
    respuesta: '1) Si `cur.x < 0 || cur.x >= size.x || cur.y < 0 || cur.y >= size.y`, retorna. 2) Si `tab[cur.y][cur.x] != target`, retorna (evita también revisitar celdas ya pintadas si `target != \'F\'`). 3) Pinta `tab[cur.y][cur.x] = \'F\'` y recurre en los 4 vecinos cardinales (sin diagonales).',
    codigoSolucion: `static void\tfill(char **tab, t_point size, t_point cur, char target)
{
\tif (cur.x < 0 || cur.x >= size.x || cur.y < 0 || cur.y >= size.y)
\t\treturn ;
\tif (tab[cur.y][cur.x] != target)
\t\treturn ;
\ttab[cur.y][cur.x] = 'F';
\tfill(tab, size, (t_point){cur.x + 1, cur.y}, target);
\tfill(tab, size, (t_point){cur.x - 1, cur.y}, target);
\tfill(tab, size, (t_point){cur.x, cur.y + 1}, target);
\tfill(tab, size, (t_point){cur.x, cur.y - 1}, target);
}

void\tflood_fill(char **tab, t_point size, t_point begin)
{
\tchar\ttarget = tab[begin.y][begin.x];

\tif (target == 'F')
\t\treturn ;
\tfill(tab, size, begin, target);
}`,
    porQue: 'En un mapa `char **tab`, cada fila `tab[y]` es un string horizontal y `x` es la columna dentro de esa fila (`tab[y][x]`).',
    trampaMoulinette: 'Escribir `tab[cur.x][cur.y]` (Segfault en mapas rectangulares), incluir diagonales (el subject prohíbe diagonales) o entrar en recursión infinita cuando `target == \'F\'`.',
    origen: 'predefinida',
  },
  {
    id: 'l4-flood_fill-target-F',
    exerciseId: 'flood_fill',
    bloque: 'rank02',
    nivel: 4,
    categoria: 'casos_limite',
    titulo: 'flood_fill: Caso extremo `target == \'F\'` (Stack Overflow)',
    pregunta: '¿Qué pasa si la celda inicial `tab[begin.y][begin.x]` YA contiene el carácter `\'F\'` y no lo compruebas antes de llamar a `fill`?',
    pista: 'Pintas `\'F\'` sobre `\'F\'`, así que `tab[y][x] != target` nunca se volverá verdadero.',
    codigoReto: `// Si target == 'F':
tab[cur.y][cur.x] = 'F'; // ¡Sigue siendo igual a target! -> recursión infinita`,
    respuesta: 'Si `target == \'F\'`, marcar la celda con `\'F\'` no la distingue de las no visitadas: la recursión rebota infinitamente entre celdas vecinas hasta provocar Stack Overflow (`SIGSEGV`). Añadir `if (target == \'F\') return ;` al principio de `flood_fill` lo evita por completo.',
    codigoSolucion: `void\tflood_fill(char **tab, t_point size, t_point begin)
{
\tchar\ttarget;

\tif (begin.x < 0 || begin.x >= size.x || begin.y < 0 || begin.y >= size.y)
\t\treturn ;
\ttarget = tab[begin.y][begin.x];
\tif (target == 'F')
\t\treturn ;
\tfill(tab, size, begin, target);
}`,
    porQue: 'Validar también que `begin` esté dentro de `size` y que `target != \'F\'` hace la función 100% blindada ante cualquier tablero.',
    trampaMoulinette: 'No copiar `target = tab[begin.y][begin.x]` antes de pintar (o no proteger `target == \'F\'`).',
    origen: 'predefinida',
  },
]
