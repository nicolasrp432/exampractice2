// Flashcards técnicas de Fundamentos de C (22 lecciones · Módulos 00–05)
// y las 7 Herramientas Universales de Escuela 42.

export const FUNDAMENTOS_Y_HERRAMIENTAS_FLASHCARDS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 00 — DESDE CERO (6 lecciones)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-what-is-program',
    exerciseId: 'what-is-program',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · Ciclo de compilación C y `return (0)`',
    pregunta: '¿Qué hacen los flags `cc -Wall -Wextra -Werror` en 42 y qué indica `return (0);` al sistema operativo?',
    pista: '`0` significa salida sin errores; `-Werror` convierte cualquier warning en error fatal.',
    codigoReto: `cc -Wall -Wextra -Werror main.c -o prog
./prog ; echo $?  // -> 0 si return (0);`,
    respuesta: '`-Wall -Wextra` activan advertencias exhaustivas del compilador y `-Werror` impide generar el binario si aparece un solo warning. `return (0);` en `main` comunica al shell/Moulinette que el programa terminó con éxito (`exit status 0`).',
    codigoSolucion: `#include <unistd.h>

int\tmain(void)
{
\twrite(1, "42\\n", 3);
\treturn (0);
}`,
    porQue: 'Moulinette compila con `-Wall -Wextra -Werror` y verifica tanto `stdout` como el código de salida (`0`).',
    trampaMoulinette: 'Dejar variables sin usar o declaraciones implícitas: compilan sin flags pero fallan en 42 con `-Werror`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-variables-types',
    exerciseId: 'variables-types',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · Tamaños y rangos de `char`, `int`, `unsigned int`, `long`',
    pregunta: '¿Cuántos bytes ocupan en x86_64/ARM64 `char`, `int`, `long` y `void *`, y cuál es el rango de un `int` de 32 bits?',
    pista: '`char` = 1B, `int` = 4B (`-2147483648` a `2147483647`), `long` y punteros = 8B.',
    codigoReto: `sizeof(char)   == ???
sizeof(int)    == ???
sizeof(long)   == ???
sizeof(char *) == ???`,
    respuesta: 'En LP64 (Linux/macOS 64 bits): `char` = 1 byte (-128..127 o 0..255 si unsigned), `int` = 4 bytes (-2147483648..2147483647), `long` = 8 bytes y cualquier puntero (`char *`, `int *`, `void *`) = 8 bytes.',
    codigoSolucion: `// Usar siempre sizeof(tipo) en malloc:
int   *nums = malloc(n * sizeof(int));
char **tabs = malloc((words + 1) * sizeof(char *));`,
    porQue: 'Conocer los rangos explica por qué `-INT_MIN` desborda `int` y por qué `long` resuelve `ft_itoa` y `ft_putnbr_fd`.',
    trampaMoulinette: 'Asumir que `sizeof(char *) == 1` o que un `int` puede almacenar `2147483648`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-conditions-loops',
    exerciseId: 'conditions-loops',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Evaluación en cortocircuito (`&&` y `||`) en bucles',
    pregunta: '¿Por qué el orden en `while (i >= 0 && str[i] != \' \')` es vital y falla si lo inviertes?',
    pista: 'En `A && B`, si `A` es falso, C garantiza que `B` NUNCA se evalúa.',
    codigoReto: `// Seguro:    while (i >= 0 && str[i] != ' ')
// Peligroso: while (str[i] != ' ' && i >= 0) // ¿Por qué?`,
    respuesta: 'El operador `&&` evalúa de izquierda a derecha y hace cortocircuito. Poner el límite (`i >= 0`, `ptr != NULL`, `i < len`) SIEMPRE a la izquierda evita desreferenciar memoria inválida cuando el índice o puntero está fuera de rango.',
    codigoSolucion: `while (ptr && ptr->next)
\tptr = ptr->next;`,
    porQue: 'El estándar C garantiza secuencia de evaluación izquierda → derecha en `&&` y `||`.',
    trampaMoulinette: 'Escribir `while (lst->next && lst)` o `while (s[i] && i < len)` provocando lecturas fuera de límites.',
    origen: 'predefinida',
  },
  {
    id: 'fund-functions-return',
    exerciseId: 'functions-return',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Fundamentos · Paso por valor vs paso por puntero y marcos de pila',
    pregunta: '¿Por qué devolver la dirección de una variable local (`return (&local);`) es un error grave en C?',
    pista: 'Las variables locales viven en el stack frame de la función y desaparecen al ejecutar `return`.',
    codigoReto: `char *bad_str(void) {
    char buf[16] = "42";
    return (buf); // ❌ ¡Dangling pointer!
}`,
    respuesta: 'Al salir de la función, su stack frame se invalida y la memoria de `buf` se reutiliza en la siguiente llamada. Para devolver datos creados dentro de una función debes reservarlos en el heap con `malloc` o escribir en un buffer pasado por el llamador.',
    codigoSolucion: `char\t*good_str(void)
{
\tchar\t*buf = malloc(3);
\tif (!buf)
\t\treturn (NULL);
\tbuf[0] = '4';
\tbuf[1] = '2';
\tbuf[2] = '\\0';
\treturn (buf);
}`,
    porQue: 'El heap persiste hasta que alguien llame a `free()`, mientras que el stack es efímero por llamada.',
    trampaMoulinette: 'Devolver un array local `char res[12]` en `ft_itoa` en lugar de usar `malloc`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-arrays-indices',
    exerciseId: 'arrays-indices',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · Arrays contiguos, índices `0..n-1` y equivalencia `a[i] == *(a + i)`',
    pregunta: 'Si `int tab[5]` empieza en la dirección `0x1000` (con `sizeof(int) == 4`), ¿en qué dirección vive `tab[3]` y cuál es el último índice válido?',
    pista: 'En aritmética de punteros, `tab + 3` suma `3 * sizeof(int)` bytes.',
    codigoReto: `// tab en 0x1000, sizeof(int) = 4
// &tab[3] == ???
// Último índice válido de int tab[5]: ???`,
    respuesta: '`&tab[3]` está en `0x1000 + 3 * 4 = 0x100C`. El último índice válido de un array de 5 elementos es `4` (`n - 1`). Acceder a `tab[5]` es out-of-bounds.',
    codigoSolucion: `// Para un array de longitud n:
// índices válidos: 0 <= i < n
// equivalencia: tab[i] === *(tab + i)`,
    porQue: 'C no comprueba límites de arrays en tiempo de ejecución; exceder `n - 1` corrompe memoria silenciosamente o causa Segfault.',
    trampaMoulinette: 'Escribir `while (i <= len)` en vez de `while (i < len)` (off-by-one clásico).',
    origen: 'predefinida',
  },
  {
    id: 'fund-value-vs-pointer',
    exerciseId: 'value-vs-pointer',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Fundamentos · Diferencia exacta entre `x`, `&x`, `p` y `*p`',
    pregunta: 'Dada `int x = 42; int *p = &x;`, ¿qué representa cada expresión: `x`, `&x`, `p` y `*p`?',
    pista: '`&` obtiene la dirección ("address-of"); `*` accede al contenido de esa dirección ("dereference").',
    codigoReto: `int x = 42;
int *p = &x;
*p = 99;
// ¿Cuánto vale x ahora?`,
    respuesta: '`x` es el valor (42), `&x` es la dirección RAM de `x`, `p` almacena esa misma dirección (`p == &x`), y `*p` accede directamente a la celda de `x`. Tras `*p = 99;`, `x` pasa a valer `99`.',
    codigoSolucion: `int\tx = 42;
int\t*p = &x;

*p = 99; // modifica x directamente`,
    porQue: 'Entender `&` y `*` desbloquea `ft_swap`, `write(1, &c, 1)`, `ft_striteri` y dobles punteros `t_list **`.',
    trampaMoulinette: 'Desreferenciar un puntero no inicializado (`int *p; *p = 5;`) o `NULL` (`*NULL`).',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 01 — FUNDAMENTOS DE C (4 lecciones)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-big-o',
    exerciseId: 'big-o',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Complejidad Big-O en ejercicios de 42',
    pregunta: 'Compara la complejidad temporal de `inter` con doble bucle frente a `seen[256]`, y de `is_prime` hasta `n` frente a `√n`.',
    pista: 'Doble bucle anidado es O(n · m); tabla de 256 bytes es O(n + m).',
    codigoReto: `// inter doble bucle:  O(n * m)
// inter seen[256]:    O(???)
// is_prime i*i <= n:  O(???)`,
    respuesta: '`inter` con `seen[256]` baja de O(n · m) a O(n + m) usando O(1) espacio fijo (256 entradas). `is_prime` con `i <= n / i` baja de O(n) a O(√n), evitando timeouts en `add_prime_sum`.',
    codigoSolucion: `// O(1)      -> swap_bits, is_power_of_2, ft_lstadd_front
// O(log n)  -> pgcd (Euclides), ft_itoa, ft_putnbr_fd
// O(√n)     -> is_prime
// O(n)      -> ft_strlen, epur_str, inter/union con seen[256]
// O(n²)     -> sort_int_tab (bubble sort)`,
    porQue: 'Reconocer Big-O te permite elegir algoritmos que pasan Moulinette en milisegundos sin TLE.',
    trampaMoulinette: 'Usar O(n) en `is_prime` dentro de un bucle de `add_prime_sum` (se vuelve O(n²) y puede hacer timeout).',
    origen: 'predefinida',
  },
  {
    id: 'fund-memory-pointers',
    exerciseId: 'memory-pointers',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Fundamentos · Doble puntero (`**`) y modificación del puntero llamador',
    pregunta: '¿Cuándo necesitas pasar un doble puntero (`t_list **lst` o `char **`) a una función en C?',
    pista: 'Piensa en `ft_lstadd_front`, `ft_lstclear` y `ft_list_remove_if`.',
    codigoReto: `void reset_ptr(t_list **lst) {
    *lst = NULL; // modifica la variable puntero original del llamador
}`,
    respuesta: 'Necesitas un doble puntero cuando la función debe cambiar A DÓNDE APUNTA el puntero del llamador (por ejemplo, cambiar la cabeza de una lista o ponerla a `NULL` tras `free`), o cuando representas un array de cadenas (`char **argv`, retorno de `ft_split`).',
    codigoSolucion: `// Modificar valor de int        -> recibe int *
// Modificar valor de t_list *   -> recibe t_list **`,
    porQue: 'Como C siempre pasa parámetros por valor, para modificar cualquier variable de tipo `T` debes recibir `T *` (y si `T` ya es `t_list *`, recibes `t_list **`).',
    trampaMoulinette: 'Recibir `t_list *lst` y hacer `lst = NULL;` esperando que el puntero del llamador cambie.',
    origen: 'predefinida',
  },
  {
    id: 'fund-recursion',
    exerciseId: 'recursion',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Caso base, progreso y Call Stack en recursión',
    pregunta: '¿Qué dos componentes obligatorios impiden un Stack Overflow en cualquier función recursiva como `flood_fill` o `putnbr`?',
    pista: '1) Condición de parada garantizada, 2) Cada llamada reduce el problema acercándose al caso base.',
    codigoReto: `void putnbr(int n) {
    if (n >= 10)          // paso recursivo hacia el caso base (n < 10)
        putnbr(n / 10);
    ...
}`,
    respuesta: 'Toda recursión necesita: 1) Un caso base que retorne SIN volver a llamarse (ej. `n < 10` en `putnbr`, o fuera de límites / ya pintado en `flood_fill`). 2) Progreso estricto hacia ese caso base (`n / 10`, marcar celda con `\'F\'`).',
    codigoSolucion: `// En flood_fill: marcar tab[y][x] = 'F' ANTES de las 4 llamadas recursivas
// garantiza progreso y evita ciclos infinitos.`,
    porQue: 'Cada llamada apila un stack frame; sin caso base alcanzable, la pila se agota en ~100k llamadas y el SO mata el proceso con SIGSEGV.',
    trampaMoulinette: 'Poner la llamada recursiva ANTES de marcar la celda visitada en `flood_fill`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-stack-heap',
    exerciseId: 'stack-heap',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Fundamentos · Stack vs Heap: `malloc`, `free`, leaks y Valgrind',
    pregunta: '¿Cuáles son los 4 errores clásicos de memoria dinámica en el Heap que detecta Valgrind/AddressSanitizer?',
    pista: 'Piensa en olvidar `free`, hacer `free` dos veces, leer tras `free` y escribir fuera del bloque.',
    codigoReto: `char *p = malloc(10);
if (!p) return (NULL);
// ... usar p[0..9] ...
free(p);
p = NULL;`,
    respuesta: '1) **Memory leak**: perder el puntero sin hacer `free`. 2) **Double free**: liberar el mismo puntero dos veces (`SIGABRT`). 3) **Use-after-free**: leer/escribir tras `free(p)`. 4) **Heap buffer overflow**: escribir fuera de los bytes pedidos (ej. olvidar `+ 1` para `\'\\0\'`).',
    codigoSolucion: `free(ptr);
ptr = NULL; // buena práctica para evitar use-after-free y double free`,
    porQue: '`free(NULL)` es seguro por estándar C (no hace nada), así que poner `ptr = NULL` tras liberar previene double free.',
    trampaMoulinette: 'No comprobar `if (!ptr) return (NULL);` tras `malloc`, u olvidar liberar en rutas de error (como en `ft_split` y `ft_lstmap`).',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 02 — ARRAYS Y CADENAS (5 lecciones)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-strings-null',
    exerciseId: 'strings-null',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · El byte nulo `\'\\0\'` vs el carácter `\'0\'` y `NULL`',
    pregunta: '¿Cuál es la diferencia exacta entre `\'\\0\'`, `\'0\'` y `NULL` en C?',
    pista: 'Compara sus valores numéricos y tipos: `0` (char), `48` (char), y `(void *)0` (puntero).',
    codigoReto: `'\\0' == 0    // byte terminador de string (char)
'0'  == 48   // dígito imprimible cero (char)
NULL == (void *)0 // dirección de puntero nulo`,
    respuesta: '`\'\\0\'` es el carácter con valor `0` que cierra todo string C. `\'0\'` es el dígito ASCII `48` (`0x30`). `NULL` es una dirección nula para punteros (`char *p = NULL`), distinta de una cadena vacía `""` (puntero válido cuyo primer byte es `\'\\0\'`).',
    codigoSolucion: `char *a = NULL; // puntero inválido (NO desreferenciar!)
char *b = "";   // puntero válido con b[0] == '\\0'`,
    porQue: 'Confundir `NULL` con `""` lleva a crashear en `if (!s[0])` cuando `s` es `NULL`. Siempre comprueba `if (!s)` ANTES de leer `s[0]`.',
    trampaMoulinette: 'Escribir `str[i] = \'0\'` en vez de `str[i] = \'\\0\'` al cerrar una cadena.',
    origen: 'predefinida',
  },
  {
    id: 'fund-ascii-numbers',
    exerciseId: 'ascii-numbers',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · Cuatro fórmulas ASCII que resuelven medio Rank 02',
    pregunta: '¿Cuáles son las 4 conversiones ASCII clave que debes dominar de memoria para el examen?',
    pista: 'Dígito↔entero (`\'0\'`), minúscula↔mayúscula (`32`), índice en alfabeto (`\'a\'`), y espejo (`\'a\' + \'z\' - c`).',
    codigoReto: `// 1. char dígito -> int:    c - '0'
// 2. int 0..9 -> char:      n + '0'
// 3. minús <-> MAYÚS:       c - 32  /  c + 32
// 4. posición 1..26:        c - 'a' + 1`,
    respuesta: '1) `c - \'0\'` pasa `\'7\'` a `7` (`n + \'0\'` hace la inversa). 2) `c - 32` sube minúscula a mayúscula (`+ 32` baja). 3) `c - \'a\'` da índice `0..25`. 4) `((c - \'a\' + k) % 26) + \'a\'` rota `k` posiciones.',
    codigoSolucion: `// Ejemplos directos de Rank 02:
// ft_atoi:      res = res * 10 + (c - '0');
// ulstr:        c -= 32; / c += 32;
// repeat_alpha: count = c - 'a' + 1;
// rot_13:       c = ((c - 'a' + 13) % 26) + 'a';`,
    porQue: 'Memorizar las 4 expresiones con literales (`\'0\'`, `\'a\'`, `\'A\'`) elimina la necesidad de memorizar números mágicos.',
    trampaMoulinette: 'Restar `48` mentalmente equivocándose o usar `+ 32` para pasar a mayúsculas.',
    origen: 'predefinida',
  },
  {
    id: 'fund-two-pointers',
    exerciseId: 'two-pointers',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Patrón de Dos Punteros (convergentes y paralelo)',
    pregunta: '¿Qué dos variantes del patrón de Dos Punteros aparecen en Rank 02 y en qué ejercicios se usan?',
    pista: '1) Extremos convergentes (`left++ / right--`), 2) Lector/buscador en paralelo (`i` y `j`).',
    codigoReto: `// Variante 1 (extremos): while (left < right) { swap; left++; right--; }
// Variante 2 (paralelo): while (s1[i] && s2[j]) { if (s1[i]==s2[j]) i++; j++; }`,
    respuesta: 'Convergentes desde extremos: `ft_strrev` y `ft_strtrim` (O(n) tiempo, O(1) espacio). Dos cursores en paralelo: `wdmatch`, `hidenp`, `ft_strcmp`. Ambos evitan bucles cuadráticos innecesarios.',
    codigoSolucion: `while (left < right)
{
\ttmp = str[left];
\tstr[left++] = str[right];
\tstr[right--] = tmp;
}`,
    porQue: 'Es una de las técnicas más versátiles para manipular strings y arrays en tiempo lineal y memoria constante.',
    trampaMoulinette: 'Cruzar los punteros usando `left <= right` innecesariamente o no comprobar ambos extremos en `strtrim`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-sliding-window-flags',
    exerciseId: 'sliding-window-flags',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Banderas de estado en texto (`in_word`, `space_pending`)',
    pregunta: '¿Por qué una bandera entera (`int flag = 0`) simplifica drásticamente `epur_str`, `expand_str`, `rostring` y `count_words`?',
    pista: 'En vez de mirar varios caracteres hacia adelante o atrás, la bandera recuerda en qué estado venías.',
    codigoReto: `// Estado 0: fuera de palabra / sin espacio pendiente
// Estado 1: vimos separador -> si aparece otra letra, emitir separador antes`,
    respuesta: 'Las banderas modelan una máquina de 2 estados en O(1) memoria. En `epur_str`/`expand_str` evitan trailing spaces; en `ft_split` cuentan transiciones `0 → 1` (inicio de palabra) con exactitud.',
    codigoSolucion: `if (is_sep(s[i]))
\tspace_pending = 1;
else
{
\tif (space_pending)
\t\twrite(1, " ", 1);
\tspace_pending = 0;
\twrite(1, &s[i], 1);
}`,
    porQue: 'Reduce casos límite complejos (múltiples tabs, espacios al final, cadena vacía) a una regla única y limpia.',
    trampaMoulinette: 'Activar `space_pending = 1` antes de haber impreso la primera palabra.',
    origen: 'predefinida',
  },
  {
    id: 'fund-argc-argv',
    exerciseId: 'argc-argv',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · `argc` y `argv`: qué contiene cada posición',
    pregunta: 'Si ejecutas `./mi_prog "hola mundo" 42`, ¿cuánto vale `argc` y qué hay en `argv[0]`, `argv[1]`, `argv[2]` y `argv[3]`?',
    pista: '`argv[0]` es el nombre del ejecutable y `argv[argc]` siempre es `NULL`.',
    codigoReto: `./mi_prog "hola mundo" 42
// argc    == ???
// argv[0] == "./mi_prog"
// argv[1] == ???
// argv[2] == ???
// argv[3] == ???`,
    respuesta: '`argc == 3`. `argv[0]` es `"./mi_prog"`, `argv[1]` es `"hola mundo"` (un solo argumento gracias a las comillas), `argv[2]` es `"42"`, y `argv[3]` es `NULL`.',
    codigoSolucion: `// Para 1 argumento del usuario  -> if (argc == 2)
// Para 2 argumentos del usuario -> if (argc == 3)
// Para 3 argumentos del usuario -> if (argc == 4)`,
    porQue: 'Comprobar siempre `argc` ANTES de acceder a `argv[1]` o `argv[2]` evita desreferenciar `NULL` (Segfault).',
    trampaMoulinette: 'Acceder a `argv[1]` sin comprobar `if (argc == 2)` o confundir 1 argumento con `argc == 1`.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 03 — ESTRUCTURAS DE DATOS (3 lecciones)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-linked-lists',
    exerciseId: 'linked-lists',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Fundamentos · Listas enlazadas: acceso `->`, `NULL` y coste de operaciones',
    pregunta: '¿Qué significa la flecha `node->next` en C y cuál es la diferencia de coste entre insertar al principio vs al final en una lista simple?',
    pista: '`a->b` es azúcar sintáctico de `(*a).b`.',
    codigoReto: `// node->next === (*node).next
// Insertar al inicio (ft_lstadd_front): O(???)
// Insertar al final  (ft_lstadd_back):  O(???)`,
    respuesta: '`node->next` equivale a `(*node).next`. Insertar en cabeza (`ft_lstadd_front`) es O(1) porque solo cambia 2 punteros; insertar al final sin puntero `tail` (`ft_lstadd_back`) es O(n) porque hay que recorrer hasta `curr->next == NULL`.',
    codigoSolucion: `// Recorrido seguro:
while (curr)
{
\t// procesar curr->data / curr->content
\tcurr = curr->next;
}`,
    porQue: 'A diferencia de un array contiguo, una lista enlazada dispersa sus nodos por el heap y solo se navega siguiendo `->next`.',
    trampaMoulinette: 'Perder el puntero `head` al avanzar sobre la lista original o leer `curr->next` después de `free(curr)`.',
    origen: 'predefinida',
  },
  {
    id: 'fund-stacks-queues',
    exerciseId: 'stacks-queues',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Pilas (LIFO) vs Colas (FIFO) en C',
    pregunta: '¿Qué diferencia a una Pila (LIFO) de una Cola (FIFO) y cómo se relaciona con el Call Stack y el recorrido BFS/DFS?',
    pista: 'LIFO = último en entrar, primero en salir (como `putnbr` recursivo o DFS). FIFO = primero en entrar, primero en salir (BFS).',
    codigoReto: `// Pila (Stack, LIFO): push/pop en la cima  -> DFS, Call Stack, ft_lstadd_front
// Cola (Queue, FIFO): enqueue atrás, dequeue delante -> BFS`,
    respuesta: 'En una Pila (LIFO) se inserta y extrae por el mismo extremo (cima) en O(1); así funciona la pila de llamadas de C (y DFS recursivo como `flood_fill`). En una Cola (FIFO) se inserta por el final y se extrae por el frente en O(1) con punteros `head` y `tail` (usada en BFS).',
    codigoSolucion: `// Pila con lista simple:
// push = ft_lstadd_front(&top, node); // O(1)
// pop  = tmp = top; top = top->next;  // O(1)`,
    porQue: 'Comprender LIFO explica por qué `putnbr` imprime los dígitos en el orden correcto al deshacer la recursión.',
    trampaMoulinette: 'Confundir el orden de salida en recursión (hacer `write` antes vs después de la llamada recursiva).',
    origen: 'predefinida',
  },
  {
    id: 'fund-hashing-lookup',
    exerciseId: 'hashing-lookup',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Tabla de acceso directo `seen[256]` (hashing perfecto ASCII)',
    pregunta: '¿Por qué `unsigned char seen[256] = {0};` es un "hash map perfecto" de tiempo O(1) en C?',
    pista: 'Solo existen 256 valores posibles en un byte (`0..255`), así que el propio byte es su índice sin colisiones.',
    codigoReto: `unsigned char seen[256] = {0};
seen[(unsigned char)c] = 1; // inserción y consulta O(1), 0 colisiones`,
    respuesta: 'Como un `unsigned char` solo puede tomar 256 valores, un array de 256 entradas mapea cada byte directamente a su casilla en O(1) sin función hash ni colisiones, usando apenas 256 bytes en el stack.',
    codigoSolucion: `int\tseen[256] = {0};

if (!seen[(unsigned char)c])
{
\tseen[(unsigned char)c] = 1;
\twrite(1, &c, 1);
}`,
    porQue: 'Convierte problemas de pertenencia/duplicados (`inter`, `union`, anagramas, frecuencias) de O(n²) a O(n).',
    trampaMoulinette: 'Olvidar `= {0}` (el array en stack contendrá basura aleatoria) u olvidar `(unsigned char)`.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 04 — ALGORITMOS ESENCIALES (3 lecciones)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-sorting-searching',
    exerciseId: 'sorting-searching',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Bubble Sort (`sort_int_tab`) vs Búsqueda Binaria',
    pregunta: '¿Qué precondición exige la Búsqueda Binaria O(log n) y cómo evitar overflow al calcular el punto medio `mid`?',
    pista: 'El array debe estar ordenado, y `left + (right - left) / 2` nunca desborda `int`.',
    codigoReto: `// Peligro con índices grandes: mid = (left + right) / 2;
// Seguro sin overflow:         mid = ???;`,
    respuesta: 'La búsqueda binaria exige que el array esté ordenado; en cada paso descarta la mitad del rango (O(log n)). Calcula `mid = left + (right - left) / 2` para evitar que `left + right` desborde `INT_MAX`.',
    codigoSolucion: `while (left <= right)
{
\tmid = left + (right - left) / 2;
\tif (tab[mid] == target)
\t\treturn (mid);
\tif (tab[mid] < target)
\t\tleft = mid + 1;
\telse
\t\tright = mid - 1;
}`,
    porQue: 'En Bubble Sort (`sort_int_tab`, `sort_list`) el tiempo es O(n²) y espacio O(1); una vez ordenado, buscar pasa de O(n) a O(log n).',
    trampaMoulinette: 'Poner `left = mid` en vez de `left = mid + 1`, causando bucle infinito cuando quedan 2 elementos.',
    origen: 'predefinida',
  },
  {
    id: 'fund-divide-conquer',
    exerciseId: 'divide-conquer',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Divide y Vencerás y reducción logarítmica (Euclides)',
    pregunta: '¿Por qué el algoritmo de Euclides (`gcd(a, b) = gcd(b, a % b)`) pertenece a los algoritmos de reducción logarítmica O(log n)?',
    pista: 'En cada dos iteraciones, `a % b` es estrictamente menor que `a / 2`.',
    codigoReto: `// gcd(48, 18) -> gcd(18, 12) -> gcd(12, 6) -> gcd(6, 0) -> 6`,
    respuesta: 'Cada paso reemplaza `(a, b)` por `(b, a % b)` preservando el mismo máximo común divisor, y el resto se reduce exponencialmente (al menos a la mitad cada 2 pasos), logrando O(log(min(a, b))).',
    codigoSolucion: `while (b != 0)
{
\ttmp = a % b;
\ta = b;
\tb = tmp;
}`,
    porQue: 'Esta idea resuelve directamente `pgcd` y `lcm` en microsegundos para cualquier entero de 32/64 bits.',
    trampaMoulinette: 'Olvidar que `b == 0` es la condición de parada y dividir entre 0.',
    origen: 'predefinida',
  },
  {
    id: 'fund-graphs-flood-fill',
    exerciseId: 'graphs-flood-fill',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Fundamentos · Cuadrículas 2D como grafos implícitos (DFS / Flood Fill)',
    pregunta: 'En una cuadrícula 2D (`char **tab`), ¿por qué una celda `(x, y)` tiene como máximo 4 vecinos en `flood_fill` y cómo se evitan ciclos?',
    pista: 'Cada celda es un vértice conectado a `(x±1, y)` y `(x, y±1)`. Marcar la celda como visitada (`\'F\'`) rompe los ciclos.',
    codigoReto: `// 4 direcciones: derecha (x+1, y), izquierda (x-1, y), abajo (x, y+1), arriba (x, y-1)
// Marcado de visitado: tab[y][x] = 'F';`,
    respuesta: 'Una matriz 2D es un grafo implícito donde cada celda conecta con sus 4 vecinos ortogonales. Cambiar `tab[y][x] = \'F\'` antes de expandir sus vecinos actúa como conjunto `visited` en O(1) espacio extra, garantizando visitar cada celda como máximo una vez (O(ancho · alto)).',
    codigoSolucion: `tab[cur.y][cur.x] = 'F';
fill(tab, size, (t_point){cur.x + 1, cur.y}, target);
fill(tab, size, (t_point){cur.x - 1, cur.y}, target);
fill(tab, size, (t_point){cur.x, cur.y + 1}, target);
fill(tab, size, (t_point){cur.x, cur.y - 1}, target);`,
    porQue: 'El mismo patrón DFS en cuadrícula reaparece en `so_long` (verificar mapa jugable) y proyectos avanzados de 42.',
    trampaMoulinette: 'Confundir `tab[y][x]` con `tab[x][y]` o no validar `cur.x >= size.x` / `cur.y >= size.y`.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FUNDAMENTOS · MÓDULO 05 — BITS Y MÁSCARAS (1 lección)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fund-bits-masks',
    exerciseId: 'bits-masks',
    bloque: 'fundamentos',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Fundamentos · Operaciones con máscaras de bits: leer, encender, apagar e invertir',
    pregunta: 'Dado un entero sin signo `x` y una posición de bit `k` (0..7), ¿cómo leer, encender, apagar e invertir el bit `k`?',
    pista: 'Usa la máscara `(1U << k)` combinada con `&`, `|`, `& ~` y `^`.',
    codigoReto: `// Leer bit k:     (x >> k) & 1
// Encender bit k: x |= (1U << k)
// Apagar bit k:   x &= ???
// Invertir bit k: x ^= ???`,
    respuesta: 'Leer: `(x >> k) & 1`. Encender (poner a 1): `x |= (1U << k)`. Apagar (poner a 0): `x &= ~(1U << k)`. Invertir (toggle): `x ^= (1U << k)`.',
    codigoSolucion: `int bit_k = (octet >> k) & 1;   // leer
octet |= (1U << k);             // encender
octet &= ~(1U << k);            // apagar
octet ^= (1U << k);             // alternar`,
    porQue: 'Dominar estas 4 primitivas te permite resolver `print_bits`, `swap_bits`, `reverse_bits`, `is_power_of_2` y `minitalk`.',
    trampaMoulinette: 'Usar `&&` / `||` / `!` (lógicos) en vez de `&` / `|` / `~` (bit a bit), o usar `char` con signo al desplazar a la derecha.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LAS 7 HERRAMIENTAS UNIVERSALES DE 42 (7 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'herr-strings-patron',
    exerciseId: 'strings',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Herramienta 1 · Strings: Recorrido seguro y cierre `\'\\0\'`',
    pregunta: '¿Qué 3 invariantes debes comprobar siempre que manipulas strings en C en 42?',
    pista: '1) Condición `s[i] != \'\\0\'`, 2) Espacio `+ 1` al reservar, 3) Cerrar destino con `\'\\0\'`.',
    codigoReto: `// Invariante 1: parar en s[i] == '\\0'
// Invariante 2: malloc(len + 1)
// Invariante 3: dst[len] = '\\0'`,
    respuesta: '1) Nunca leer pasado `\'\\0\'` (comprobar `s[i]` antes de avanzar). 2) Toda copia en heap pide `len + 1` bytes. 3) Toda cadena nueva o copiada debe cerrarse explícitamente con `\'\\0\'`.',
    codigoSolucion: `while (src[i])
{
\tdst[i] = src[i];
\ti++;
}
dst[i] = '\\0';`,
    porQue: 'Casi el 70% de los ejercicios de Rank 02 y Libft giran alrededor de estos tres invariantes.',
    trampaMoulinette: 'Olvidar el `\'\\0\'` final al escribir en un buffer nuevo.',
    origen: 'predefinida',
  },
  {
    id: 'herr-ascii-patron',
    exerciseId: 'ascii',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Herramienta 2 · ASCII: Mapa mental rápido de rangos',
    pregunta: '¿Cuáles son los valores ASCII de referencia más útiles en C (`\'\\0\'`, `\' \'`, `\'0\'`, `\'A\'`, `\'a\'`)?',
    pista: '`\'\\0\' = 0`, `\' \' = 32`, `\'0\' = 48`, `\'A\' = 65`, `\'a\' = 97` (`\'a\' - \'A\' == 32`).',
    codigoReto: `'\\0' = 0  |  '\\t' = 9  |  '\\n' = 10  |  ' ' = 32
'0'  = 48 |  'A'  = 65 |  'a'  = 97`,
    respuesta: '`\'\\0\' = 0`, blancos `9..13` y `32`, dígitos `\'0\'..\'9\'` = `48..57`, mayúsculas `\'A\'..\'Z\'` = `65..90`, minúsculas `\'a\'..\'z\'` = `97..122`. En código escribe siempre el carácter entre comillas (`\'a\'`, `\'0\'`) para máxima claridad.',
    codigoSolucion: `// Prefiere siempre literales char:
if (c >= 'a' && c <= 'z')
\tc = c - 'a' + 'A';`,
    porQue: 'Escribir `c - \'a\' + \'A\'` es autodocumentado y hace imposible equivocarte en el signo de `±32`.',
    trampaMoulinette: 'Asumir que `\'A\'` y `\'a\'` son contiguos (hay 6 caracteres entre 90 y 97).',
    origen: 'predefinida',
  },
  {
    id: 'herr-argc-patron',
    exerciseId: 'argc',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Herramienta 3 · Plantilla universal `argc / argv` de Rank 02',
    pregunta: '¿Cuál es el esqueleto canónico de `main` para programas de Rank 02 que evita el 90% de los KOs por argumentos?',
    pista: 'Comprueba `argc`, ejecuta lógica dentro y emite `\\n` al final (salvo programas multi-línea como `tab_mult` o `str_capitalizer`).',
    codigoReto: `int main(int argc, char **argv) {
    if (argc == N + 1) {
        // lógica principal
    }
    write(1, "\\n", 1);
    return (0);
}`,
    respuesta: 'Valida exactamente la condición del subject (`argc == 2`, `argc == 3`, `argc == 4`, o `argc > 1` en `rostring`/`str_capitalizer`), protege strings vacíos `""` y asegúrate de retornar `0`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tif (argc == 2)
\t{
\t\t// procesar argv[1]
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Moulinette SIEMPRE lanza pruebas con 0 argumentos, demasiados argumentos y argumento vacío `""`.',
    trampaMoulinette: 'Devolver `1` cuando `argc != 2`, o no comprobar si el subject pide `"0\\n"` (`add_prime_sum`) en lugar de `"\\n"`.',
    origen: 'predefinida',
  },
  {
    id: 'herr-bandera-patron',
    exerciseId: 'bandera',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Herramienta 4 · Banderas y separadores de palabras (`\' \'` y `\'\\t\'`)',
    pregunta: '¿Qué caracteres se consideran separadores de palabras en los ejercicios de texto de Rank 02?',
    pista: 'Casi siempre `\' \'` y `\'\\t\'`; en `ft_split` se añade `\'\\n\'`; en `ft_atoi` son `\' \'` y `9..13`.',
    codigoReto: `// first_word, last_word, epur_str, expand_str, rev_wstr, rostring: ' ' y '\\t'
// ft_split (Rank 02): ' ', '\\t', '\\n'
// ft_atoi:            ' ' y 9..13 ('\\t','\\n','\\v','\\f','\\r')`,
    respuesta: 'Crea un pequeño helper `is_sep(char c)` adaptado al subject exacto: `\' \'` y `\'\\t\'` para ejercicios de una línea, más `\'\\n\'` en `ft_split`, y `9..13` + `32` en `ft_atoi`.',
    codigoSolucion: `static int\tis_space_tab(char c)
{
\treturn (c == ' ' || c == '\\t');
}`,
    porQue: 'Encapsular el predicado en una función de 1 línea evita olvidar `\'\\t\'` en uno de los varios bucles `while`.',
    trampaMoulinette: 'Comprobar solo `c == \' \'` y fallar todos los tests con tabulaciones.',
    origen: 'predefinida',
  },
  {
    id: 'herr-recursion-patron',
    exerciseId: 'recursion',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Herramienta 5 · Plantilla universal `putnbr_base` recursiva',
    pregunta: '¿Cómo una sola plantilla recursiva de 6 líneas sirve tanto para `fizzbuzz`/`paramsum`/`tab_mult` (base 10) como para `print_hex` (base 16)?',
    pista: 'Divide por `base` si `n >= base`, y escribe `&digits[n % base]`.',
    codigoReto: `void putnbr_base(unsigned int n, unsigned int base) {
    char *digits = "0123456789abcdef";
    if (n >= base)
        putnbr_base(n / base, base);
    write(1, &digits[n % base], 1);
}`,
    respuesta: 'Con `base = 10` imprime decimales y con `base = 16` imprime hexadecimales en minúscula. Maneja `n == 0` imprimiendo `"0"` sin ningún caso especial.',
    codigoSolucion: `static void\tput_base(unsigned int n, unsigned int base)
{
\tchar\t*d = "0123456789abcdef";

\tif (n >= base)
\t\tput_base(n / base, base);
\twrite(1, &d[n % base], 1);
}`,
    porQue: 'Memorizar un único patrón limpio de 6 líneas te cubre 5 ejercicios distintos del examen.',
    trampaMoulinette: 'Olvidar convertir a `long` o `unsigned int` cuando necesitas soportar enteros negativos incluyendo `INT_MIN`.',
    origen: 'predefinida',
  },
  {
    id: 'herr-bits-patron',
    exerciseId: 'bits',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Herramienta 6 · Bits: Regla de oro `unsigned` + paréntesis',
    pregunta: '¿Cuáles son las dos reglas de oro para no fallar nunca un ejercicio de bits en C?',
    pista: '1) Tipo sin signo (`unsigned char` / `unsigned int`), 2) Paréntesis alrededor de cada `&`, `|`, `^`, `<<`, `>>`.',
    codigoReto: `// Regla 1: unsigned evita sign-extension en >>
// Regla 2: ((octet >> i) & 1) y ((n & (n - 1)) == 0)`,
    respuesta: '1) Usa siempre tipos `unsigned` para que `>>` rellene con ceros y nunca extienda el bit de signo. 2) Envuelve siempre las operaciones bitwise entre paréntesis al combinarlas con `==`, `!=`, `+` o `-`, porque su precedencia en C es sorprendentemente baja.',
    codigoSolucion: `c = ((octet >> i) & 1) + '0';
res = (res << 1) | (octet & 1);
swapped = (octet >> 4) | (octet << 4);`,
    porQue: 'Evita los dos bugs más frecuentes y difíciles de ver a simple vista en C de bajo nivel.',
    trampaMoulinette: 'Desplazar un `signed char` negativo a la derecha o escribir `n & (n - 1) == 0` sin paréntesis.',
    origen: 'predefinida',
  },
  {
    id: 'herr-malloc-patron',
    exerciseId: 'malloc',
    bloque: 'herramientas',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Herramienta 7 · Heap: Checklist de 4 puntos tras cada `malloc`',
    pregunta: '¿Qué 4 verificaciones debes hacer mentalmente cada vez que escribes una llamada a `malloc` en 42?',
    pista: '1) `#include <stdlib.h>`, 2) `sizeof` correcto + terminador, 3) `if (!ptr) return (NULL);`, 4) Inicializar/cerrar todos los bytes.',
    codigoReto: `T *p = malloc(count * sizeof(T));
if (!p)
    return (NULL);
// inicializar o cerrar con '\\0' / NULL`,
    respuesta: '1) Incluir `<stdlib.h>`. 2) Multiplicar por el `sizeof` exacto del elemento (`sizeof(int)`, `sizeof(char *)`, `sizeof(t_list)`) sumando `+ 1` si lleva terminador `\'\\0\'` o `NULL`. 3) Comprobar `if (!p)` y liberar reservas previas si falla. 4) Escribir todos los bytes o el terminador final.',
    codigoSolucion: `char\t**arr = malloc((n + 1) * sizeof(char *));
if (!arr)
\treturn (NULL);
arr[n] = NULL;`,
    porQue: 'Seguir este checklist elimina Segfaults, heap overflows y memory leaks en `ft_strdup`, `ft_range`, `ft_itoa`, `ft_split` y toda Libft.',
    trampaMoulinette: 'Olvidar `* sizeof(int)` en `ft_range`, `* sizeof(char *)` en `ft_split` o no proteger `if (!ptr)`.',
    origen: 'predefinida',
  },
]
