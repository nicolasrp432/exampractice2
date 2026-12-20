// Flashcards técnicas de Rank 02 — Nivel 1 (12 ejercicios) y Nivel 2 (19 ejercicios)
// Cobertura 100% del temario con 2-3 tarjetas por ejercicio (sintaxis, resolución, punteros y trampas Moulinette).

export const RANK02_L1_L2_FLASHCARDS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // NIVEL 1 (12 ejercicios · 26 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── ft_strlen (2) ──
  {
    id: 'l1-ft_strlen-sintaxis',
    exerciseId: 'ft_strlen',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'ft_strlen: Conteo seguro de caracteres hasta \\0',
    pregunta: '¿Cuál es la forma más idiomática y segura de implementar ft_strlen sin librerías?',
    pista: 'Recorre con un entero hasta encontrar el carácter nulo.',
    codigoReto: `int ft_strlen(char *str) {
    int i = 0;
    while (???)
        i++;
    return (i);
}`,
    respuesta: 'Itera comprobando `while (str[i])` (equivalente a `str[i] != \'\\0\'`). Cuando el bucle termina, `i` ya vale exactamente el número de bytes previos al terminador nulo y se devuelve `i`.',
    codigoSolucion: `int\tft_strlen(char *str)
{
\tint\ti = 0;

\twhile (str[i])
\t\ti++;
\treturn (i);
}`,
    porQue: 'En C las cadenas terminan en byte 0 (`\'\\0\'`), que evalúa a falso. Así `while (str[i])` se detiene exactamente sobre el terminador sin contarlo.',
    trampaMoulinette: 'Devolver `i - 1` (off-by-one) o contar el `\'\\0\'` devolviendo `i + 1`. Con `""`, debe retornar exactamente `0`.',
    origen: 'predefinida',
  },
  {
    id: 'l1-ft_strlen-punteros',
    exerciseId: 'ft_strlen',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'memoria_punteros',
    titulo: 'ft_strlen: Versión con aritmética de punteros',
    pregunta: '¿Cómo calcular la longitud de un string con dos punteros sin usar un índice entero `i`?',
    pista: 'Guarda el puntero inicial, avanza una copia hasta `\'\\0\'` y réstalos.',
    codigoReto: `int ft_strlen(char *str) {
    char *start = str;
    while (*str)
        str++;
    return (???);
}`,
    respuesta: 'Al terminar `while (*str) str++;`, `str` apunta al byte `\'\\0\'`. La diferencia `str - start` devuelve en O(1) exactamente la cantidad de caracteres recorridos.',
    codigoSolucion: `int\tft_strlen(char *str)
{
\tchar\t*start = str;

\twhile (*str)
\t\tstr++;
\treturn (str - start);
}`,
    porQue: 'Restar dos punteros del mismo array `char *` devuelve la distancia en elementos `sizeof(char) == 1`.',
    trampaMoulinette: 'Escribir `while (str)` en vez de `while (*str)`: comprobarías la dirección y provocarías un Segmentation Fault al salirte de memoria.',
    origen: 'predefinida',
  },

  // ── ft_swap (2) ──
  {
    id: 'l1-ft_swap-punteros',
    exerciseId: 'ft_swap',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'memoria_punteros',
    titulo: 'ft_swap: Paso por referencia y desreferenciación',
    pregunta: '¿Por qué necesitamos usar el operador `*` (desreferenciación) dentro de `ft_swap(int *a, int *b)`?',
    pista: 'C pasa todos los argumentos por valor. ¿Qué pasaría si hicieras `a = b`?',
    codigoReto: `void ft_swap(int *a, int *b) {
    int tmp;
    tmp = a; // ¿Qué está mal aquí?
    a = b;
    b = tmp;
}`,
    respuesta: 'Si reasignas `a` y `b`, solo cambias las copias locales de las direcciones dentro de la función. Para intercambiar los enteros originales en memoria, debes leer y escribir con `*a` y `*b`.',
    codigoSolucion: `void\tft_swap(int *a, int *b)
{
\tint\ttmp;

\ttmp = *a;
\t*a = *b;
\t*b = tmp;
}`,
    porQue: '`a` guarda una dirección de memoria (ej. 0x7ffd...); `*a` accede al `int` almacenado en esa dirección. `tmp` debe ser `int`, no `int *`.',
    trampaMoulinette: 'Declarar `int *tmp` y desreferenciar `*tmp = *a` sin inicializar `tmp` produce Segfault instantáneo.',
    origen: 'predefinida',
  },
  {
    id: 'l1-ft_swap-aliasing',
    exerciseId: 'ft_swap',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'ft_swap: Por qué `tmp` gana al truco XOR cuando `a == b`',
    pregunta: '¿Qué fallo oculto tiene el "swap sin variable temporal" con XOR si alguien llama a `ft_swap(&x, &x)`?',
    pista: 'Evalúa `x ^ x` cuando ambos punteros apuntan a la misma dirección de memoria.',
    codigoReto: `*a ^= *b;
*b ^= *a;
*a ^= *b; // ¿Qué vale x tras llamar a ft_swap(&x, &x)?`,
    respuesta: 'Si `a == b`, `*a` y `*b` son la misma variable. La primera línea ejecuta `x ^= x`, poniendo `x` a `0` y destruyendo el valor original. Usar `int tmp` funciona incluso en aliasing (`a == b`).',
    codigoSolucion: `void\tft_swap(int *a, int *b)
{
\tint\ttmp = *a;

\t*a = *b;
\t*b = tmp;
}`,
    porQue: 'La variable temporal es O(1), inmune a aliasing, más legible y el compilador la optimiza directamente en registros.',
    trampaMoulinette: 'Usar trucos XOR o sumas/restas (`*a = *a + *b`) que además pueden provocar integer overflow con `INT_MAX`.',
    origen: 'predefinida',
  },

  // ── ft_putstr (2) ──
  {
    id: 'l1-ft_putstr-write',
    exerciseId: 'ft_putstr',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'ft_putstr: Parámetros de write en Unix',
    pregunta: '¿Cuáles son los 3 parámetros de `write()` y por qué debemos pasar `&str[i]` en vez de `str[i]`?',
    pista: 'Firma POSIX: `write(int fd, const void *buf, size_t count)`.',
    codigoReto: `write(1, str[i], 1); // ¿Por qué provoca Segfault?`,
    respuesta: '`write()` espera una dirección de memoria (`const void *`) como segundo parámetro. Pasar `str[i]` convierte el código ASCII (ej. 65 para \'A\') en una dirección inválida `0x41`, provocando Segmentation Fault.',
    codigoSolucion: `void\tft_putstr(char *str)
{
\tint\ti = 0;

\twhile (str[i])
\t{
\t\twrite(1, &str[i], 1);
\t\ti++;
\t}
}`,
    porQue: 'El descriptor `1` es `stdout`. `&str[i]` (o `str + i`) entrega la dirección exacta del carácter actual.',
    trampaMoulinette: 'Añadir un `\\n` al final: `ft_putstr` NO es `puts()`, nunca debe imprimir salto de línea extra.',
    origen: 'predefinida',
  },
  {
    id: 'l1-ft_putstr-header',
    exerciseId: 'ft_putstr',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'ft_putstr: Header obligatorio y una sola syscall',
    pregunta: '¿Qué header necesita `write()` y cómo emitir toda la cadena con una sola llamada al sistema?',
    pista: 'Primero mide la longitud y luego pasa el puntero base `str` con esa longitud.',
    codigoReto: `#include <???>

void ft_putstr(char *str) {
    int len = 0;
    while (str[len])
        len++;
    write(1, ???, ???);
}`,
    respuesta: '`write` está declarado en `<unistd.h>`. Midiendo `len` primero puedes hacer una única syscall `write(1, str, len);`, lo que evita llamadas redundantes al kernel.',
    codigoSolucion: `#include <unistd.h>

void\tft_putstr(char *str)
{
\tint\tlen = 0;

\tif (!str)
\t\treturn ;
\twhile (str[len])
\t\tlen++;
\twrite(1, str, len);
}`,
    porQue: 'En 42 se compila con `-Wall -Wextra -Werror`; olvidar `#include <unistd.h>` falla la compilación por declaración implícita.',
    trampaMoulinette: 'Usar `printf` (función prohibida) u olvidar `#include <unistd.h>`.',
    origen: 'predefinida',
  },

  // ── ft_strcpy (2) ──
  {
    id: 'l1-ft_strcpy-resolucion',
    exerciseId: 'ft_strcpy',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'ft_strcpy: Copia exacta con terminador nulo',
    pregunta: '¿Qué dos cosas fundamentales exige `ft_strcpy(char *s1, char *s2)` después de terminar el bucle de copia?',
    pista: 'Piensa en cómo sabe el llamador dónde acaba `s1` y qué valor devuelve la función.',
    codigoReto: `char *ft_strcpy(char *s1, char *s2) {
    int i = 0;
    while (s2[i]) {
        s1[i] = s2[i];
        i++;
    }
    // ¿Qué falta aquí?
}`,
    respuesta: 'Debes copiar explícitamente el terminador nulo `s1[i] = \'\\0\';` y retornar el puntero original `s1` (destino).',
    codigoSolucion: `char\t*ft_strcpy(char *s1, char *s2)
{
\tint\ti = 0;

\twhile (s2[i])
\t{
\t\ts1[i] = s2[i];
\t\ti++;
\t}
\ts1[i] = '\\0';
\treturn (s1);
}`,
    porQue: 'El bucle `while (s2[i])` se detiene ANTES de copiar `\'\\0\'`. Sin cerrarlo, `s1` queda sin terminador y leerlo después lee basura en memoria.',
    trampaMoulinette: 'Avanzar el puntero `s1++` y al final devolver `s1` (apuntando al final en vez del inicio) o invertir el orden `dest` / `src`.',
    origen: 'predefinida',
  },
  {
    id: 'l1-ft_strcpy-orden-parametros',
    exerciseId: 'ft_strcpy',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'ft_strcpy: Orden de parámetros `dest` vs `src`',
    pregunta: 'En `char *ft_strcpy(char *s1, char *s2)`, ¿cuál es el destino y cuál es el origen?',
    pista: 'Recuerda la asignación en C: `destino = origen` (izquierda recibe de derecha).',
    codigoReto: `// strcpy(???, ???);
// s1[i] = s2[i]  o  s2[i] = s1[i]?`,
    respuesta: 'El primer parámetro (`s1` / `dest`) es siempre el destino que se sobrescribe, y el segundo (`s2` / `src`) es la cadena origen que solo se lee.',
    codigoSolucion: `char\t*ft_strcpy(char *s1, char *s2)
{
\tint\ti = 0;

\twhile (s2[i])
\t{
\t\ts1[i] = s2[i];
\t\ti++;
\t}
\ts1[i] = '\\0';
\treturn (s1);
}`,
    porQue: 'Todas las funciones estándar de `<string.h>` (`strcpy`, `memcpy`, `strcat`) siguen la convención `(dest, src)`, idéntica a `dest = src`.',
    trampaMoulinette: 'Copiar de `s1` hacia `s2`: si `s2` es un literal de solo lectura (`"hola"`), escribir en él provoca Segmentation Fault.',
    origen: 'predefinida',
  },

  // ── fizzbuzz (2) ──
  {
    id: 'l1-fizzbuzz-orden',
    exerciseId: 'fizzbuzz',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'fizzbuzz: Orden de condiciones y putnbr sin printf',
    pregunta: '¿Por qué `i % 15 == 0` debe comprobarse antes que `i % 3 == 0` o `i % 5 == 0`?',
    pista: 'Si evalúas `i % 3 == 0` primero, 15 o 30 entrarán en la primera rama.',
    codigoReto: `if (i % 3 == 0)
    write(1, "fizz\\n", 5);
else if (i % 15 == 0) // Nunca se alcanza`,
    respuesta: 'Las ramas `if / else if` se evalúan en orden. Comprueba primero `i % 15 == 0` (múltiplo de 3 y 5 a la vez), luego `% 3`, luego `% 5`, y por último imprime el número con una función auxiliar basada en `write`.',
    codigoSolucion: `static void\twrite_num(int n)
{
\tchar\tc;

\tif (n >= 10)
\t\twrite_num(n / 10);
\tc = (n % 10) + '0';
\twrite(1, &c, 1);
}

int\tmain(void)
{
\tint\ti = 1;

\twhile (i <= 100)
\t{
\t\tif (i % 15 == 0)
\t\t\twrite(1, "fizzbuzz\\n", 9);
\t\telse if (i % 3 == 0)
\t\t\twrite(1, "fizz\\n", 5);
\t\telse if (i % 5 == 0)
\t\t\twrite(1, "buzz\\n", 5);
\t\telse
\t\t{
\t\t\twrite_num(i);
\t\t\twrite(1, "\\n", 1);
\t\t}
\t\ti++;
\t}
\treturn (0);
}`,
    porQue: '`i % 15 == 0` equivale a `i % 3 == 0 && i % 5 == 0`. Evaluarlo primero garantiza no emitir solo `"fizz"`.',
    trampaMoulinette: 'Empezar en `0`, parar en `99` o poner mayúsculas (`"Fizz"` en lugar de `"fizz"` en minúsculas).',
    origen: 'predefinida',
  },
  {
    id: 'l1-fizzbuzz-putnbr',
    exerciseId: 'fizzbuzz',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'fizzbuzz: Imprimir enteros del 1 al 100 con write',
    pregunta: '¿Cómo convertir un entero positivo `n` en dígitos ASCII usando solo `write`?',
    pista: 'Divide entre 10 recursivamente y extrae el último dígito con `n % 10 + \'0\'`.',
    codigoReto: `void putnbr(int n) {
    char c;
    if (n >= 10)
        putnbr(???);
    c = ???;
    write(1, &c, 1);
}`,
    respuesta: 'Si `n >= 10`, llama recursivamente a `putnbr(n / 10)`. Después calcula `c = (n % 10) + \'0\'` y escribe `&c`. La pila recursiva imprime primero las decenas y luego las unidades.',
    codigoSolucion: `void\tputnbr(int n)
{
\tchar\tc;

\tif (n >= 10)
\t\tputnbr(n / 10);
\tc = (n % 10) + '0';
\twrite(1, &c, 1);
}`,
    porQue: 'En ASCII los dígitos `\'0\'`..`\'9\'` son consecutivos (48..57), por lo que sumar `\'0\'` a un valor 0..9 da su carácter exacto.',
    trampaMoulinette: 'Imprimir `c` ANTES de la llamada recursiva: mostraría `42` al revés (`24`).',
    origen: 'predefinida',
  },

  // ── first_word (2) ──
  {
    id: 'l1-first_word-espacios',
    exerciseId: 'first_word',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'first_word: Dos bucles consecutivos para saltar e imprimir',
    pregunta: '¿Cómo estructurar los bucles en `first_word` para imprimir solo la primera palabra ignorando espacios iniciales?',
    pista: 'Primer bucle salta `\' \'` y `\'\\t\'`; segundo bucle imprime hasta `\'\\0\'`, `\' \'` o `\'\\t\'`.',
    codigoReto: `while (s[i] == ' ' || s[i] == '\\t')
    i++;
while (???) {
    write(1, &s[i], 1);
    i++;
}`,
    respuesta: 'Primero saltas todos los espacios y tabulaciones iniciales (`\' \'` y `\'\\t\'`). Luego imprimes mientras `s[i] && s[i] != \' \' && s[i] != \'\\t\'`. Al salir del `if (argc == 2)` imprimes siempre `\\n`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\ti++;
\t\twhile (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t{
\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Comprobar `argv[1][i]` primero en el segundo `while` evita desbordar el string si la cadena solo tiene espacios o una única palabra.',
    trampaMoulinette: 'Meter `write(1, "\\n", 1)` dentro del `if (argc == 2)` u olvidar la tabulación `\'\\t\'` como separador.',
    origen: 'predefinida',
  },
  {
    id: 'l1-first_word-casos-borde',
    exerciseId: 'first_word',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'first_word: Cadena vacía, solo espacios o argc != 2',
    pregunta: '¿Qué salida exacta espera Moulinette para `./first_word "   \\t  "` y para `./first_word` sin argumentos?',
    pista: 'En ambos casos no hay ninguna palabra válida, pero el programa termina con salto de línea.',
    codigoReto: `./first_word "   \\t  "   // -> ?
./first_word "a" "b"      // -> ?`,
    respuesta: 'En todos los casos sin palabra o con `argc != 2`, la salida debe ser únicamente un único byte `\\n` (sin espacios previos ni doble salto de línea).',
    codigoSolucion: `if (argc == 2)
{
\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\ti++;
\twhile (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\twrite(1, &argv[1][i++], 1);
}
write(1, "\\n", 1);`,
    porQue: 'Si la cadena es solo espacios, el primer bucle llega al `\'\\0\'`, el segundo no entra nunca y el `write(1, "\\n", 1)` final produce exactamente `"\\n"`.',
    trampaMoulinette: 'Añadir un `write(1, "\\n", 1)` extra cuando el string está vacío y acabar emitiendo `"\\n\\n"`.',
    origen: 'predefinida',
  },

  // ── rev_print (2) ──
  {
    id: 'l1-rev_print-indices',
    exerciseId: 'rev_print',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'rev_print: Recorrido inverso sin off-by-one',
    pregunta: 'Si `i` es la longitud de `argv[1]`, ¿cómo recorrer el string hacia atrás sin leer `\'\\0\'` ni perder `argv[1][0]`?',
    pista: 'Decrementa ANTES de imprimir (`while (i--)` o `i = len - 1; while (i >= 0)`).',
    codigoReto: `int i = 0;
while (argv[1][i])
    i++;
while (???)
    write(1, &argv[1][i], 1);`,
    respuesta: 'Al acabar el primer bucle, `i` apunta a `\'\\0\'`. Usa `while (i--) write(1, &argv[1][i], 1);` (o `i--; while (i >= 0)`): evalúa `i` antes de decrementar y escribe desde `len - 1` hasta `0` inclusive.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t\ti++;
\t\twhile (i--)
\t\t\twrite(1, &argv[1][i], 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Con `while (i--)`, si `len == 0` el bucle no se ejecuta; si `len == 3`, las iteraciones escriben índices 2, 1 y 0 en orden exacto.',
    trampaMoulinette: 'Escribir `while (i > 0)` después de `i = len - 1`, omitiendo el primer carácter `argv[1][0]`, o imprimir `argv[1][len]` (byte nulo `\\0`).',
    origen: 'predefinida',
  },
  {
    id: 'l1-rev_print-unsigned-trampa',
    exerciseId: 'rev_print',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'rev_print: El peligro de `while (i >= 0)` con `unsigned int`',
    pregunta: '¿Qué ocurre si declaras `unsigned int i` o `size_t i` y haces un bucle decreciente `while (i >= 0)`?',
    pista: 'Un entero sin signo nunca puede ser negativo.',
    codigoReto: `size_t i = len - 1;
while (i >= 0) { // ¡PELIGRO!
    write(1, &s[i], 1);
    i--;
}`,
    respuesta: 'Un `size_t` / `unsigned int` siempre es `>= 0`. Al hacer `i--` desde `0`, hace underflow a `SIZE_MAX` (18446744073709551615), generando bucle infinito y Segmentation Fault.',
    codigoSolucion: `size_t\ti = len;

while (i > 0)
{
\ti--;
\twrite(1, &s[i], 1);
}`,
    porQue: 'Comprobar `i > 0` y decrementar dentro del bucle (o usar `int` con `while (i--)`) es seguro tanto para `int` como para `size_t`, incluso cuando `len == 0`.',
    trampaMoulinette: 'Usar `size_t` con `i >= 0` o hacer `len - 1` cuando el string está vacío (`""`).',
    origen: 'predefinida',
  },

  // ── rotone (2) ──
  {
    id: 'l1-rotone-wrap',
    exerciseId: 'rotone',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'rotone: Desplazamiento +1 con envoltura z→a y Z→A',
    pregunta: '¿Cómo desplazar cada letra +1 en el alfabeto en `rotone` evitando que `\'z\'` se convierta en `\'{\'`?',
    pista: 'Trata `\'a\'..\'y\'` y `\'A\'..\'Y\'` con `+ 1`, y los casos límite `\'z\'` y `\'Z\'` con `- 25` (o asignación directa).',
    codigoReto: `if ((c >= 'a' && c <= 'y') || (c >= 'A' && c <= 'Y'))
    c += 1;
else if (???)
    c -= 25;`,
    respuesta: 'Si `c` está entre `\'a\'` y `\'y\'` (o `\'A\'` y `\'Y\'`), haz `c += 1`. Si `c == \'z\' || c == \'Z\'`, haz `c -= 25` (envuelve `z→a` y `Z→A`). Los demás caracteres no se modifican.',
    codigoSolucion: `char\tc = argv[1][i];

if ((c >= 'a' && c <= 'y') || (c >= 'A' && c <= 'Y'))
\tc += 1;
else if (c == 'z' || c == 'Z')
\tc -= 25;
write(1, &c, 1);`,
    porQue: 'En ASCII `\'z\'` es 122 y `\'a\'` es 97 (`122 - 25 = 97`); `\'Z\'` es 90 y `\'A\'` es 65 (`90 - 25 = 65`).',
    trampaMoulinette: 'Hacer `c + 1` para todo `a..z` sin envolver `z` (imprime `{`, ASCII 123) o convertir `Z` en `a` minúscula.',
    origen: 'predefinida',
  },
  {
    id: 'l1-rotone-modulo',
    exerciseId: 'rotone',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'rotone: Fórmula general con módulo 26',
    pregunta: '¿Cómo se expresa `rotone` con aritmética modular `% 26` igual que cualquier cifrado César?',
    pista: 'Normaliza restando la base (`\'a\'` o `\'A\'`), suma 1, aplica `% 26` y vuelve a sumar la base.',
    codigoReto: `if (c >= 'a' && c <= 'z')
    c = ???;`,
    respuesta: 'Para minúsculas: `c = ((c - \'a\' + 1) % 26) + \'a\'`. Para mayúsculas: `c = ((c - \'A\' + 1) % 26) + \'A\'`.',
    codigoSolucion: `if (c >= 'a' && c <= 'z')
\tc = ((c - 'a' + 1) % 26) + 'a';
else if (c >= 'A' && c <= 'Z')
\tc = ((c - 'A' + 1) % 26) + 'A';`,
    porQue: 'Restar `\'a\'` proyecta las letras al rango `0..25`. Con `\'z\'` (25): `(25 + 1) % 26 = 0`, y `0 + \'a\' = \'a\'`.',
    trampaMoulinette: 'Aplicar `% 26` antes de restar `\'a\'` (`(c + 1) % 26`), lo que produce caracteres de control en vez de letras.',
    origen: 'predefinida',
  },

  // ── rot_13 (2) ──
  {
    id: 'l1-rot_13-simetria',
    exerciseId: 'rot_13',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'rot_13: Dos mitades del alfabeto (±13) vs módulo 26',
    pregunta: '¿Cómo rotar 13 posiciones en `rot_13` manteniendo mayúsculas, minúsculas y símbolos intactos?',
    pista: 'Primera mitad `a..m` suma 13; segunda mitad `n..z` resta 13 (o usa `% 26`).',
    codigoReto: `if ((c >= 'a' && c <= 'm') || (c >= 'A' && c <= 'M'))
    c += 13;
else if (???)
    c -= 13;`,
    respuesta: 'Las 26 letras se parten exactamente en 13 + 13: `a..m` / `A..M` suman 13, y `n..z` / `N..Z` restan 13. Equivalentemente: `((c - \'a\' + 13) % 26) + \'a\'`.',
    codigoSolucion: `if ((c >= 'a' && c <= 'm') || (c >= 'A' && c <= 'M'))
\tc += 13;
else if ((c >= 'n' && c <= 'z') || (c >= 'N' && c <= 'Z'))
\tc -= 13;
write(1, &c, 1);`,
    porQue: 'Como 13 es exactamente la mitad de 26, `rot_13` es su propia inversa: aplicarlo dos veces devuelve el texto original.',
    trampaMoulinette: 'Poner `c <= \'n\'` en la primera mitad (superponiendo `\'n\'` y convirtiéndolo en `\'{\'`) o usar `c += 13` sin comprobar rango.',
    origen: 'predefinida',
  },
  {
    id: 'l1-rot_13-no-letras',
    exerciseId: 'rot_13',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'rot_13: Protección de dígitos, espacios y puntuación',
    pregunta: '¿Qué ocurre si pruebas `rot_13` con `"42! Zz_aA"` y cómo evitar tocar caracteres no alfabéticos?',
    pista: 'Los caracteres fuera de `a..z` y `A..Z` se imprimen tal cual con `write`.',
    codigoReto: `// Entrada: "42! Zz_aA"
// Salida esperada: ???`,
    respuesta: 'La salida es `"42! Mm_nN"`. Solo se transforman `a..z` y `A..Z`; los números (`4`, `2`), signos (`!`, `_`) y espacios pasan sin cambios al `write(1, &c, 1)` común.',
    codigoSolucion: `while (argv[1][i])
{
\tc = argv[1][i];
\tif (c >= 'a' && c <= 'z')
\t\tc = ((c - 'a' + 13) % 26) + 'a';
\telse if (c >= 'A' && c <= 'Z')
\t\tc = ((c - 'A' + 13) % 26) + 'A';
\twrite(1, &c, 1);
\ti++;
}`,
    porQue: 'Entre `\'Z\'` (90) y `\'a\'` (97) existen 6 símbolos ASCII (`[ \\ ] ^ _ \``). Nunca se debe comprobar `c >= \'A\' && c <= \'z\'`.',
    trampaMoulinette: 'Escribir `if (c >= \'A\' && c <= \'z\')`, lo que corrompe los símbolos `[ \\ ] ^ _ \``.',
    origen: 'predefinida',
  },

  // ── repeat_alpha (2) ──
  {
    id: 'l1-repeat_alpha-aritmetica',
    exerciseId: 'repeat_alpha',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'repeat_alpha: Cálculo exacto del número de repeticiones',
    pregunta: '¿Cuál es la fórmula aritmética exacta para obtener cuántas veces imprimir una letra (a=1, b=2 ... z=26)?',
    pista: 'Resta `\'a\'` o `\'A\'` y suma 1.',
    codigoReto: `int count = 1;
if (c >= 'a' && c <= 'z')
    count = ???;
else if (c >= 'A' && c <= 'Z')
    count = ???;`,
    respuesta: 'Para minúsculas: `count = c - \'a\' + 1`. Para mayúsculas: `count = c - \'A\' + 1`. Para cualquier otro carácter, `count` permanece en `1`.',
    codigoSolucion: `int\tcount = 1;

if (c >= 'a' && c <= 'z')
\tcount = c - 'a' + 1;
else if (c >= 'A' && c <= 'Z')
\tcount = c - 'A' + 1;
while (count--)
\twrite(1, &c, 1);`,
    porQue: 'En ASCII las letras son consecutivas: `\'b\' (98) - \'a\' (97) = 1`, más 1 da 2 repeticiones.',
    trampaMoulinette: 'Olvidar el `+ 1` (haciendo que `\'a\'` y `\'A\'` se impriman 0 veces) o no reiniciar `count = 1` en cada iteración del bucle.',
    origen: 'predefinida',
  },
  {
    id: 'l1-repeat_alpha-reset',
    exerciseId: 'repeat_alpha',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'repeat_alpha: Reinicio de contador con símbolos no alfabéticos',
    pregunta: 'Si declaras `int count` fuera del bucle `while (argv[1][i])`, ¿qué error ocurre tras leer `"d!"`?',
    pista: 'Cuando `c == \'!\'`, ninguno de los `if` de letras se ejecuta.',
    codigoReto: `int count = 1;
while (s[i]) {
    if (s[i] >= 'a' && s[i] <= 'z') count = s[i] - 'a' + 1;
    // falta else count = 1;
    while (count--) write(1, &s[i], 1);
    i++;
}`,
    respuesta: 'Al terminar `while (count--)`, `count` vale `-1`. Si el siguiente carácter es `\'!\'` y no reinicias `count = 1`, `while (count--)` entra en un bucle casi infinito (hasta overflow de `int`) escribiendo millones de `\'!\'`.',
    codigoSolucion: `while (argv[1][i])
{
\tcount = 1;
\tif (argv[1][i] >= 'a' && argv[1][i] <= 'z')
\t\tcount = argv[1][i] - 'a' + 1;
\telse if (argv[1][i] >= 'A' && argv[1][i] <= 'Z')
\t\tcount = argv[1][i] - 'A' + 1;
\twhile (count-- > 0)
\t\twrite(1, &argv[1][i], 1);
\ti++;
}`,
    porQue: 'Reiniciar `count = 1` al principio de cada iteración y usar `count-- > 0` elimina cualquier posibilidad de underflow.',
    trampaMoulinette: 'Dejar `count` en `-1` tras el primer carácter y colgar el proceso por timeout (TLE) en cuanto aparece un espacio o símbolo.',
    origen: 'predefinida',
  },

  // ── search_and_replace (2) ──
  {
    id: 'l1-search_and_replace-validacion',
    exerciseId: 'search_and_replace',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'search_and_replace: Validación estricta de argumentos de 1 carácter',
    pregunta: '¿Cómo verificar que `argv[2]` y `argv[3]` sean exactamente caracteres individuales (longitud 1) y no strings largos o vacíos?',
    pista: 'Comprueba que el primer byte exista (`!= \'\\0\'`) y el segundo sea `\'\\0\'`.',
    codigoReto: `if (argc == 4 && ??? && ???)`,
    respuesta: 'Comprueba `argc == 4 && argv[2][0] && !argv[2][1] && argv[3][0] && !argv[3][1]` (si `argv[2][1] == \'\\0\'` con `argv[2][0] != \'\\0\'`, su longitud es exactamente 1). Si no se cumple, solo imprime `\\n`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;

\tif (argc == 4 && argv[2][0] && !argv[2][1] && argv[3][0] && !argv[3][1])
\t{
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] == argv[2][0])
\t\t\t\twrite(1, &argv[3][0], 1);
\t\t\telse
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'El subject exige 3 argumentos (`argc == 4`) y que el 2º y 3º sean exactamente una letra/carácter; si alguno tiene longitud ≠ 1, solo se imprime `\\n`.',
    trampaMoulinette: 'Comprobar `argc == 3` olvidando que `argv[0]` es el nombre del programa, o no rechazar `argv[2] = "ab"` o `""`.',
    origen: 'predefinida',
  },
  {
    id: 'l1-search_and_replace-inmutabilidad',
    exerciseId: 'search_and_replace',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'resolucion',
    titulo: 'search_and_replace: Reemplazo al vuelo en una sola pasada',
    pregunta: '¿Por qué es preferible imprimir el carácter sustituido directamente con `write` sin modificar `argv[1]` o usar `malloc`?',
    pista: 'Recorre `argv[1][i]` y elige si pasas `&argv[3][0]` o `&argv[1][i]` a `write`.',
    codigoReto: `if (argv[1][i] == argv[2][0])
    write(1, ???, 1);
else
    write(1, ???, 1);`,
    respuesta: 'Una sola pasada O(n) con espacio O(1) evita reservar memoria y evita el riesgo de modificar buffers innecesariamente. Solo sustituyes al emitir a `stdout`.',
    codigoSolucion: `while (argv[1][i])
{
\tif (argv[1][i] == argv[2][0])
\t\twrite(1, &argv[3][0], 1);
\telse
\t\twrite(1, &argv[1][i], 1);
\ti++;
}`,
    porQue: 'Las únicas funciones permitidas en `search_and_replace` son `write` y `exit`; `malloc` está prohibido.',
    trampaMoulinette: 'Si `argv[2][0]` no aparece en `argv[1]`, el programa DEBE imprimir `argv[1]` sin cambios, no quedarse vacío.',
    origen: 'predefinida',
  },

  // ── ulstr (2) ──
  {
    id: 'l1-ulstr-ascii-32',
    exerciseId: 'ulstr',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'sintaxis',
    titulo: 'ulstr: Inversión de mayúsculas/minúsculas con ±32',
    pregunta: 'En ASCII, ¿sumas o restas 32 para convertir una minúscula en mayúscula y viceversa?',
    pista: '`\'A\'` = 65 y `\'a\'` = 97. Las minúsculas tienen código ASCII más alto.',
    codigoReto: `if (c >= 'a' && c <= 'z')
    c ??? 32; // minús -> MAYÚS
else if (c >= 'A' && c <= 'Z')
    c ??? 32; // MAYÚS -> minús`,
    respuesta: 'Minúscula a mayúscula: `c -= 32` (97 → 65). Mayúscula a minúscula: `c += 32` (65 → 97). Usar `else if` es vital para no revertir el cambio en la misma iteración.',
    codigoSolucion: `while (argv[1][i])
{
\tc = argv[1][i];
\tif (c >= 'a' && c <= 'z')
\t\tc -= 32;
\telse if (c >= 'A' && c <= 'Z')
\t\tc += 32;
\twrite(1, &c, 1);
\ti++;
}`,
    porQue: 'La diferencia `\'a\' - \'A\'` es exactamente 32 (el bit 5: `0x20`). Por eso también equivale a `c ^= 32` solo cuando ya sabes que es una letra.',
    trampaMoulinette: 'Escribir dos `if` consecutivos en lugar de `if / else if`: la minúscula sube a mayúscula y el segundo `if` la vuelve a bajar a minúscula.',
    origen: 'predefinida',
  },
  {
    id: 'l1-ulstr-else-if',
    exerciseId: 'ulstr',
    bloque: 'rank02',
    nivel: 1,
    categoria: 'casos_limite',
    titulo: 'ulstr: Por qué el `else if` es obligatorio',
    pregunta: '¿Qué salida produciría `"AbC"` si usaras dos `if` separados en lugar de `if` + `else if` en `ulstr`?',
    pista: 'Traza qué pasa con `\'b\'` cuando el primer `if` la convierte en `\'B\'`.',
    codigoReto: `if (c >= 'a' && c <= 'z') c -= 32;
if (c >= 'A' && c <= 'Z') c += 32; // ¡Bug!`,
    respuesta: 'Produciría `"abc"` (todo minúsculas): `\'b\'` se vuelve `\'B\'` en el primer `if` y acto seguido entra en el segundo `if` volviendo a `\'b\'`. Con `else if`, la salida correcta es `"aBc"`.',
    codigoSolucion: `if (c >= 'a' && c <= 'z')
\tc -= 32;
else if (c >= 'A' && c <= 'Z')
\tc += 32;`,
    porQue: '`else if` garantiza exclusión mutua: cada carácter se transforma como máximo una vez.',
    trampaMoulinette: 'Confundir el signo (`+32` en minúsculas da caracteres > 127 o basura; `-32` en mayúsculas da códigos de control).',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // NIVEL 2 (19 ejercicios · 42 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── alpha_mirror (2) ──
  {
    id: 'l2-alpha_mirror-formula',
    exerciseId: 'alpha_mirror',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'alpha_mirror: Fórmula espejo `\'a\' + \'z\' - c`',
    pregunta: '¿Cuál es la fórmula exacta en C para reflejar una letra en el alfabeto (a↔z, b↔y, m↔n)?',
    pista: 'La suma de cualquier pareja simétrica (`\'a\' + \'z\'`) es constante.',
    codigoReto: `if (c >= 'a' && c <= 'z')
    c = ???;
else if (c >= 'A' && c <= 'Z')
    c = ???;`,
    respuesta: 'Minúsculas: `c = \'z\' - (c - \'a\')` (equivalente a `\'a\' + \'z\' - c`, es decir `219 - c`). Mayúsculas: `c = \'Z\' - (c - \'A\')` (`\'A\' + \'Z\' - c`, es decir `155 - c`).',
    codigoSolucion: `if (c >= 'a' && c <= 'z')
\tc = 'z' - (c - 'a');
else if (c >= 'A' && c <= 'Z')
\tc = 'Z' - (c - 'A');
write(1, &c, 1);`,
    porQue: 'Si `c == \'a\'`, `c - \'a\' == 0`, así que `\'z\' - 0 == \'z\'`. Si `c == \'z\'`, `c - \'a\' == 25`, así que `\'z\' - 25 == \'a\'`.',
    trampaMoulinette: 'Confundir `alpha_mirror` con `rot_13` (en espejo `a→z`, en `rot_13` `a→n`) o aplicar la fórmula de minúsculas a mayúsculas.',
    origen: 'predefinida',
  },
  {
    id: 'l2-alpha_mirror-verificacion',
    exerciseId: 'alpha_mirror',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'alpha_mirror: Comprobación rápida de extremos en examen',
    pregunta: '¿Cómo verificar mentalmente en 5 segundos que tu fórmula de `alpha_mirror` no tiene off-by-one?',
    pista: 'Sustituye los dos extremos `c = \'a\'` y `c = \'m\'`.',
    codigoReto: `// Con c = 'a' -> 'z' - ('a' - 'a') = 'z' ✓
// Con c = 'm' -> 'z' - 12 = ?`,
    respuesta: 'Para `\'a\'` (índice 0) debe dar `\'z\'` (25); para `\'z\'` (25) debe dar `\'a\'` (0); para `\'m\'` (12) debe dar `\'n\'` (13). Además, la transformación es involutiva: aplicarla dos veces devuelve el original.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\t\ti = 0;
\tchar\tc;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t{
\t\t\tc = argv[1][i];
\t\t\tif (c >= 'a' && c <= 'z')
\t\t\t\tc = 'a' + 'z' - c;
\t\t\telse if (c >= 'A' && c <= 'Z')
\t\t\t\tc = 'A' + 'Z' - c;
\t\t\twrite(1, &c, 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Escribir `\'a\' + \'z\' - c` evita memorizar números mágicos como 219 o 155 y deja la intención obvia al releer en el examen.',
    trampaMoulinette: 'Olvidar el `write(1, "\\n", 1)` fuera del `if (argc == 2)` o transformar caracteres que no son letras.',
    origen: 'predefinida',
  },

  // ── camel_to_snake (2) ──
  {
    id: 'l2-camel_to_snake-logica',
    exerciseId: 'camel_to_snake',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'camel_to_snake: Detección de mayúsculas e inserción de `_`',
    pregunta: '¿Cómo convertir `lowerCamelCase` a `lower_camel_case` en una sola pasada sin necesitar `malloc`?',
    pista: 'Al detectar una mayúscula, escribe primero `"_"` y luego convierte la letra a minúscula (`+ 32`).',
    codigoReto: `if (c >= 'A' && c <= 'Z') {
    // 1. Escribir guion bajo
    // 2. Convertir a minúscula
}
write(1, &c, 1);`,
    respuesta: 'Recorres `argv[1]`. Si el carácter es mayúscula (`\'A\'..\'Z\'`), haces `write(1, "_", 1);` y `c += 32;`. Luego siempre haces `write(1, &c, 1);`. No necesitas `malloc` ni `realloc`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\t\ti = 0;
\tchar\tc;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t{
\t\t\tc = argv[1][i];
\t\t\tif (c >= 'A' && c <= 'Z')
\t\t\t{
\t\t\t\twrite(1, "_", 1);
\t\t\t\tc += 32;
\t\t\t}
\t\t\twrite(1, &c, 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Aunque `malloc`/`realloc` estén permitidos en el subject, emitir directamente a `stdout` es O(1) en memoria y cero riesgo de leaks.',
    trampaMoulinette: 'Restar 32 en vez de sumar 32 a las mayúsculas, u olvidar el `\\n` final.',
    origen: 'predefinida',
  },
  {
    id: 'l2-camel_to_snake-write',
    exerciseId: 'camel_to_snake',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'camel_to_snake: Literal `"_"` vs carácter `\'_\'` en `write`',
    pregunta: '¿Por qué `write(1, "_", 1)` es válido en C mientras que `write(1, \'_\', 1)` provoca un fallo grave?',
    pista: 'Un literal de string `"_"` decae a `const char *`; un literal de char `\'_\'` es un entero `95`.',
    codigoReto: `write(1, '_', 1); // ❌
write(1, "_", 1); // ✓ ¿Por qué?`,
    respuesta: '`"_" ` es un array estático de 2 bytes (`\'_\'`, `\'\\0\'`) cuya dirección se pasa como puntero válido a `write`. En cambio `\'_\'` es el número entero 95, que `write` intenta desreferenciar como dirección `0x5f` causando Segfault.',
    codigoSolucion: `write(1, "_", 1);`,
    porQue: 'En C las comillas dobles crean una dirección en memoria (`const char *`), mientras que las comillas simples son un código entero ASCII.',
    trampaMoulinette: 'Mezclar comillas simples y dobles en `write(1, \'\\n\', 1)` o `write(1, \'_\', 1)`.',
    origen: 'predefinida',
  },

  // ── do_op (2) ──
  {
    id: 'l2-do_op-operadores',
    exerciseId: 'do_op',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'do_op: Estructura con `atoi` y `printf` permitidos',
    pregunta: '¿Qué funciones estándar están permitidas en `do_op` y cómo despachar los 5 operadores `+ - * / %`?',
    pista: 'Comprueba `argc == 4`, convierte `argv[1]` y `argv[3]` con `atoi`, e inspecciona `argv[2][0]`.',
    codigoReto: `if (argc == 4) {
    int a = atoi(argv[1]);
    int b = atoi(argv[3]);
    char op = argv[2][0];
    // despachar + - * / %
}`,
    respuesta: '`do_op` permite `atoi`, `printf` y `write`. Convierte `a = atoi(argv[1])`, `b = atoi(argv[3])` y usa `if / else if` sobre `argv[2][0]` (`+`, `-`, `*`, `/`, `%`) imprimiendo con `printf("%d", res)`. Al final siempre imprime `\\n`.',
    codigoSolucion: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\tint\ta;
\tint\tb;

\tif (argc == 4)
\t{
\t\ta = atoi(argv[1]);
\t\tb = atoi(argv[3]);
\t\tif (argv[2][0] == '+')
\t\t\tprintf("%d", a + b);
\t\telse if (argv[2][0] == '-')
\t\t\tprintf("%d", a - b);
\t\telse if (argv[2][0] == '*')
\t\t\tprintf("%d", a * b);
\t\telse if (argv[2][0] == '/')
\t\t\tprintf("%d", a / b);
\t\telse if (argv[2][0] == '%')
\t\t\tprintf("%d", a % b);
\t}
\tprintf("\\n");
\treturn (0);
}`,
    porQue: 'Incluir `<stdlib.h>` para `atoi` y `<stdio.h>` para `printf` ahorra código y evita bugs con números negativos.',
    trampaMoulinette: 'Comprobar `argc == 3` en lugar de `argc == 4` o mezclar `printf` con `write` sin `fflush` (el buffer de `printf` puede salir DESPUÉS del `write("\\n")`).',
    origen: 'predefinida',
  },
  {
    id: 'l2-do_op-buffering',
    exerciseId: 'do_op',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'do_op: No mezclar `printf` y `write` sobre stdout',
    pregunta: '¿Por qué es peligroso imprimir el resultado con `printf("%d", res)` y el salto de línea final con `write(1, "\\n", 1)`?',
    pista: '`printf` usa un buffer en espacio de usuario; `write` escribe directo al kernel.',
    codigoReto: `printf("%d", a + b);
write(1, "\\n", 1); // ¿En qué orden sale cuando stdout está redirigido a un pipe?`,
    respuesta: 'Cuando Moulinette captura la salida con un pipe, `stdout` es fully-buffered: `write(1, "\\n", 1)` sale ANTES que el buffer de `printf`, imprimiendo `"\\n42"` en vez de `"42\\n"`. Usa `printf("\\n")` o `printf("%d\\n", ...)` de forma consistente.',
    codigoSolucion: `printf("%d", res);
// y al final:
printf("\\n");`,
    porQue: 'En terminales interactivos `stdout` es line-buffered, pero en pipes (como usa Moulinette) es block-buffered y no se vacía hasta `\\n`, `fflush` o `exit`.',
    trampaMoulinette: 'Mezclar `printf` y `write` en el mismo programa: en tu terminal parece ir bien, pero en Moulinette sale invertido y da KO.',
    origen: 'predefinida',
  },

  // ── max (2) ──
  {
    id: 'l2-max-negativos',
    exerciseId: 'max',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'max: Inicialización con `tab[0]` para soportar arrays negativos',
    pregunta: 'En `int max(int *tab, unsigned int len)`, ¿por qué inicializar `int res = 0;` falla con `{-5, -2, -10}`?',
    pista: 'Si todos los elementos son menores que 0, ¿cuál es el verdadero máximo?',
    codigoReto: `int max(int *tab, unsigned int len) {
    int res = 0; // ❌ Bug con negativos
    // ¿Cómo inicializar correctamente?
}`,
    respuesta: 'Primero verifica `if (len == 0) return (0);`. Después inicializa `int res = tab[0];` y recorre desde `i = 1` hasta `i < len`. Así con `{-5, -2, -10}` devolverá `-2`, no `0`.',
    codigoSolucion: `int\tmax(int *tab, unsigned int len)
{
\tunsigned int\ti;
\tint\t\t\t\tres;

\tif (len == 0)
\t\treturn (0);
\tres = tab[0];
\ti = 1;
\twhile (i < len)
\t{
\t\tif (tab[i] > res)
\t\t\tres = tab[i];
\t\ti++;
\t}
\treturn (res);
}`,
    porQue: '`tab[0]` es un elemento real del array, por lo que funciona con cualquier rango de `int`, incluido `INT_MIN`.',
    trampaMoulinette: 'Olvidar comprobar `len == 0` antes de leer `tab[0]` (puede causar Segfault si `tab == NULL`) o inicializar `res = 0`.',
    origen: 'predefinida',
  },
  {
    id: 'l2-max-signed-unsigned',
    exerciseId: 'max',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'max: Tipo del índice `unsigned int i` para evitar warnings con `-Werror`',
    pregunta: '¿Por qué debes declarar el índice `i` como `unsigned int` en `max(int *tab, unsigned int len)`?',
    pista: 'Recuerda los flags de compilación de 42: `-Wall -Wextra -Werror`.',
    codigoReto: `int i = 0;
while (i < len) // warning: comparison of integer expressions of different signedness`,
    respuesta: 'Comparar `int i` con `unsigned int len` dispara `-Wsign-compare`, que con `-Werror` aborta la compilación. Declarar `unsigned int i = 1;` elimina el warning.',
    codigoSolucion: `unsigned int\ti = 1;

while (i < len)
{
\tif (tab[i] > res)
\t\tres = tab[i];
\ti++;
}`,
    porQue: 'Emparejar el tipo del iterador con el tipo del parámetro `len` garantiza compilación limpia en cualquier versión de gcc/clang.',
    trampaMoulinette: 'Usar `int i` y que tu entrega no compile bajo `-Wall -Wextra -Werror`.',
    origen: 'predefinida',
  },

  // ── ft_atoi (2) ──
  {
    id: 'l2-ft_atoi-fases',
    exerciseId: 'ft_atoi',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'ft_atoi: Las 3 fases secuenciales del algoritmo',
    pregunta: '¿Cuáles son las 3 fases indispensables para implementar `ft_atoi(const char *str)` según la libc?',
    pista: '1) Blancos ASCII, 2) Un solo signo opcional, 3) Acumulador decimal.',
    codigoReto: `int ft_atoi(const char *str) {
    // Fase 1: Whitespaces: ' ', '\\t', '\\n', '\\v', '\\f', '\\r'
    // Fase 2: ¿Cuántos signos acepta?
    // Fase 3: ¿Fórmula de acumulación?
}`,
    respuesta: 'Fase 1: `while (*str == \' \' || (*str >= 9 && *str <= 13)) str++;`. Fase 2: UN solo signo (`if (*str == \'-\' || *str == \'+\') { if (*str == \'-\') sign = -1; str++; }`). Fase 3: `while (*str >= \'0\' && *str <= \'9\') res = res * 10 + (*str++ - \'0\');`. Devuelve `res * sign`.',
    codigoSolucion: `int\tft_atoi(const char *str)
{
\tint\tsign = 1;
\tint\tres = 0;

\twhile (*str == ' ' || (*str >= 9 && *str <= 13))
\t\tstr++;
\tif (*str == '-' || *str == '+')
\t{
\t\tif (*str == '-')
\t\t\tsign = -1;
\t\tstr++;
\t}
\twhile (*str >= '0' && *str <= '9')
\t{
\t\tres = res * 10 + (*str - '0');
\t\tstr++;
\t}
\treturn (res * sign);
}`,
    porQue: 'Los blancos de `isspace` son exactamente el espacio (32) y los códigos 9..13 (`\\t`, `\\n`, `\\v`, `\\f`, `\\r`).',
    trampaMoulinette: 'Aceptar múltiples signos con `while (*str == \'-\')` (propio de Piscine, pero NO del `atoi` de Rank 02 / Libft: `"--42"` debe devolver `0`).',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_atoi-acumulador',
    exerciseId: 'ft_atoi',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'ft_atoi: Caracteres no numéricos intermedios y `INT_MIN`',
    pregunta: '¿Qué debe devolver `ft_atoi("  -42abc99")` y qué pasa con el signo de `"-2147483648"`?',
    pista: 'Al encontrar `\'a\'` el bucle de dígitos se detiene inmediatamente.',
    codigoReto: `ft_atoi("  -42abc99")   // -> ?
ft_atoi("+-42")         // -> ?`,
    respuesta: '`ft_atoi("  -42abc99")` devuelve `-42` (se detiene en `\'a\'`). `ft_atoi("+-42")` devuelve `0` (el segundo signo rompe la lectura de dígitos).',
    codigoSolucion: `while (*str >= '0' && *str <= '9')
{
\tres = res * 10 + (*str - '0');
\tstr++;
}
return (res * sign);`,
    porQue: 'En cada iteración `res * 10` desplaza los dígitos ya acumulados una posición a la izquierda en base 10 antes de sumar las unidades.',
    trampaMoulinette: 'Multiplicar por 10 DESPUÉS de sumar el dígito o devolver error al encontrar letras tras el número.',
    origen: 'predefinida',
  },

  // ── ft_strcmp (2) ──
  {
    id: 'l2-ft_strcmp-unsigned',
    exerciseId: 'ft_strcmp',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'ft_strcmp: Por qué castear a `(unsigned char)`',
    pregunta: '¿Por qué la resta final en `ft_strcmp` debe ser `(unsigned char)s1[i] - (unsigned char)s2[i]`?',
    pista: '¿Qué signo tiene un byte `0xFF` si `char` es signed (-128..127)?',
    codigoReto: `return (s1[i] - s2[i]); // ¿Por qué puede fallar con bytes >= 128?`,
    respuesta: 'Si `char` tiene signo, `0xFF` vale `-1`, y `-1 - \'A\'` daría `-66` (negativo), cuando `255 > 65` exige un resultado positivo. El estándar C exige comparar cada byte como `unsigned char`.',
    codigoSolucion: `int\tft_strcmp(char *s1, char *s2)
{
\tint\ti = 0;

\twhile (s1[i] && s2[i] && s1[i] == s2[i])
\t\ti++;
\treturn ((unsigned char)s1[i] - (unsigned char)s2[i]);
}`,
    porQue: 'La especificación POSIX define el signo del retorno de `strcmp` a partir de la diferencia entre el primer par de bytes distintos interpretados como `unsigned char`.',
    trampaMoulinette: 'Olvidar `&& s1[i]` en el `while`: si dos strings son idénticos (`"abc"` y `"abc"`), `s1[i] == s2[i]` sigue siendo cierto en `\'\\0\' == \'\\0\'` y leerás más allá del fin de cadena hasta Segfault.',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_strcmp-prefijos',
    exerciseId: 'ft_strcmp',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'ft_strcmp: Comparación cuando una cadena es prefijo de otra',
    pregunta: '¿Qué ocurre en `ft_strcmp("ab", "abc")` al salir del bucle `while (s1[i] && s1[i] == s2[i])`?',
    pista: 'En el índice 2, `s1[2]` es `\'\\0\'` (0) y `s2[2]` es `\'c\'` (99).',
    codigoReto: `ft_strcmp("ab", "abc") // s1[2] = '\\0', s2[2] = 'c' -> ?`,
    respuesta: 'El bucle se detiene en `i = 2` porque `s1[2]` es `\'\\0\'`. La resta `(unsigned char)0 - (unsigned char)99` devuelve `-99` (< 0), indicando correctamente que `"ab" < "abc"`.',
    codigoSolucion: `while (s1[i] && s1[i] == s2[i])
\ti++;
return ((unsigned char)s1[i] - (unsigned char)s2[i]);`,
    porQue: 'No hace falta comprobar `s2[i]` por separado si compruebas `s1[i] && s1[i] == s2[i]`, porque si `s2[i] == \'\\0\'` y `s1[i] != \'\\0\'`, `s1[i] == s2[i]` ya es falso.',
    trampaMoulinette: 'Devolver solo `-1`, `0` o `1` si el tester compara el valor exacto, o seguir avanzando cuando ambos son `\'\\0\'`.',
    origen: 'predefinida',
  },

  // ── ft_strcspn (2) ──
  {
    id: 'l2-ft_strcspn-logica',
    exerciseId: 'ft_strcspn',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'ft_strcspn: Longitud del segmento inicial sin caracteres de `reject`',
    pregunta: '¿Qué calcula exactamente `ft_strcspn(const char *s, const char *reject)` y cuál es su doble bucle?',
    pista: 'La "c" significa *complementary*: cuenta cuántos caracteres iniciales de `s` NO aparecen en `reject`.',
    codigoReto: `size_t ft_strcspn(const char *s, const char *reject) {
    size_t i = 0;
    while (s[i]) {
        // buscar s[i] en reject; si está -> ???
        i++;
    }
    return (i);
}`,
    respuesta: 'Para cada índice `i` de `s`, recorre `reject` con `j`. En cuanto `s[i] == reject[j]`, devuelve inmediatamente `i`. Si termina `s` sin coincidencias, devuelve `i` (la longitud completa de `s`).',
    codigoSolucion: `size_t\tft_strcspn(const char *s, const char *reject)
{
\tsize_t\ti = 0;
\tsize_t\tj;

\twhile (s[i])
\t{
\t\tj = 0;
\t\twhile (reject[j])
\t\t{
\t\t\tif (s[i] == reject[j])
\t\t\t\treturn (i);
\t\t\tj++;
\t\t}
\t\ti++;
\t}
\treturn (i);
}`,
    porQue: 'El índice `i` del primer carácter prohibido coincide exactamente con la cantidad de caracteres válidos anteriores (`0..i-1`).',
    trampaMoulinette: 'Devolver `i + 1` en lugar de `i`, o olvidar reiniciar `j = 0` en cada iteración del bucle externo.',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_strcspn-casos-borde',
    exerciseId: 'ft_strcspn',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'ft_strcspn: Cuando `reject` está vacío o el primer char coincide',
    pregunta: '¿Qué debe devolver `ft_strcspn("42school", "")` y `ft_strcspn("42school", "4")`?',
    pista: 'Traza el índice `i` cuando `reject` no tiene caracteres o coincide en `i = 0`.',
    codigoReto: `ft_strcspn("42school", "")  // -> ?
ft_strcspn("42school", "4") // -> ?`,
    respuesta: 'Con `reject = ""`, ningún carácter es rechazado y devuelve `8` (`strlen("42school")`). Con `reject = "4"`, coincide en `i = 0` y devuelve `0`.',
    codigoSolucion: `// Si reject == "", el while(reject[j]) nunca entra y retorna strlen(s)
// Si s[0] está en reject, retorna 0 al instante`,
    porQue: 'El doble bucle estándar maneja ambos casos borde sin ningún `if` especial.',
    trampaMoulinette: 'Devolver `-1` cuando no encuentra coincidencias (el retorno es `size_t` y debe ser la longitud total de `s`).',
    origen: 'predefinida',
  },

  // ── ft_strdup (2) ──
  {
    id: 'l2-ft_strdup-malloc',
    exerciseId: 'ft_strdup',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'memoria_punteros',
    titulo: 'ft_strdup: Reserva `len + 1` y comprobación de `NULL`',
    pregunta: '¿Cuáles son los 4 pasos exactos para implementar `char *ft_strdup(char *src)` sin fugas ni desbordamientos?',
    pista: '1) Medir `len`, 2) `malloc(len + 1)`, 3) Validar `!dup`, 4) Copiar caracteres + `\'\\0\'`.',
    codigoReto: `char *ft_strdup(char *src) {
    int len = 0;
    while (src[len]) len++;
    char *dup = malloc(???);
    if (!dup) return (NULL);
    // copiar + '\\0'
}`,
    respuesta: 'Mide `len`, reserva `malloc((len + 1) * sizeof(char))`, devuelve `NULL` si `malloc` falla, copia cada byte `dup[i] = src[i]` y escribe `dup[len] = \'\\0\'`.',
    codigoSolucion: `#include <stdlib.h>

char\t*ft_strdup(char *src)
{
\tint\t\tlen = 0;
\tint\t\ti = 0;
\tchar\t*dup;

\twhile (src[len])
\t\tlen++;
\tdup = malloc((len + 1) * sizeof(char));
\tif (!dup)
\t\treturn (NULL);
\twhile (i < len)
\t{
\t\tdup[i] = src[i];
\t\ti++;
\t}
\tdup[i] = '\\0';
\treturn (dup);
}`,
    porQue: 'El `+ 1` reserva el byte para el terminador `\'\\0\'`. Escribir `dup[len] = \'\\0\'` con solo `malloc(len)` provoca heap buffer overflow.',
    trampaMoulinette: 'Olvidar `+ 1` en `malloc`, olvidar `if (!dup) return (NULL);` u olvidar `#include <stdlib.h>`.',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_strdup-vacia',
    exerciseId: 'ft_strdup',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'ft_strdup: Duplicar una cadena vacía `""`',
    pregunta: '¿Qué debe devolver `ft_strdup("")`: `NULL` o un puntero válido en el heap que se pueda liberar con `free()`?',
    pista: 'Una cadena vacía es un string válido de longitud 0 que ocupa 1 byte (`\'\\0\'`).',
    codigoReto: `char *p = ft_strdup("");
// p != NULL, p[0] == '\\0', y free(p) debe ser válido`,
    respuesta: 'Debe devolver un puntero válido reservado con `malloc(1)` cuyo único byte sea `\'\\0\'`. Nunca devuelvas `NULL` ni el literal `""` (no se podría hacer `free`).',
    codigoSolucion: `// Con len = 0: malloc(0 + 1) reserva 1 byte y dup[0] = '\\0';`,
    porQue: 'El contrato de `strdup` garantiza que todo resultado no nulo es memoria dinámica liberable con `free()`.',
    trampaMoulinette: 'Poner `if (!src[0]) return (NULL);` o `return ("");` — ambos rompen el contrato de `strdup`.',
    origen: 'predefinida',
  },

  // ── ft_strpbrk (2) ──
  {
    id: 'l2-ft_strpbrk-retorno',
    exerciseId: 'ft_strpbrk',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'memoria_punteros',
    titulo: 'ft_strpbrk: Devolver puntero a la primera coincidencia o `NULL`',
    pregunta: '¿En qué se diferencia `ft_strpbrk(const char *s1, const char *s2)` de `ft_strcspn`?',
    pista: '`strcspn` devuelve un índice (`size_t`); `strpbrk` devuelve un puntero (`char *`).',
    codigoReto: `if (s1[i] == s2[j])
    return (???); // ¿s1[i], &s1[i] o (char *)&s1[i]?`,
    respuesta: '`ft_strpbrk` busca el primer carácter de `s1` presente en `s2` y devuelve su dirección `(char *)&s1[i]` (o `(char *)s1` si avanzas el puntero). Si no hay coincidencia, devuelve `NULL` (`0`).',
    codigoSolucion: `char\t*ft_strpbrk(const char *s1, const char *s2)
{
\tint\ti = 0;
\tint\tj;

\twhile (s1[i])
\t{
\t\tj = 0;
\t\twhile (s2[j])
\t\t{
\t\t\tif (s1[i] == s2[j])
\t\t\t\treturn ((char *)&s1[i]);
\t\t\tj++;
\t\t}
\t\ti++;
\t}
\treturn (NULL);
}`,
    porQue: 'El cast `(char *)` es necesario porque el parámetro es `const char *s1` pero el prototipo estándar devuelve `char *`.',
    trampaMoulinette: 'Devolver `s1[i]` (el carácter en vez del puntero) o devolver `""` en lugar de `NULL` cuando no hay coincidencia.',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_strpbrk-const',
    exerciseId: 'ft_strpbrk',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'ft_strpbrk: Por qué se necesita `NULL` desde `<stddef.h>` o `0`',
    pregunta: 'Si no incluyes ningún header, ¿por qué `return (NULL);` falla al compilar y cómo evitarlo?',
    pista: '`NULL` es una macro definida en `<stddef.h>` o `<stdlib.h>`.',
    codigoReto: `// Sin #include:
return (NULL); // error: 'NULL' undeclared`,
    respuesta: 'Incluye `<stddef.h>` (o `<stdlib.h>`) para usar `NULL`, o devuelve `(0)` / `(void *)0`. En 42 es buena práctica incluir `<stddef.h>` cuando devuelves `NULL`.',
    codigoSolucion: `#include <stddef.h>

// Al no encontrar coincidencias:
return (NULL);`,
    porQue: 'En C, `NULL` no es una palabra reservada del lenguaje sino una macro de la librería estándar.',
    trampaMoulinette: 'Escribir `NULL` sin incluir `<stddef.h>` y suspender por error de compilación.',
    origen: 'predefinida',
  },

  // ── ft_strrev (2) ──
  {
    id: 'l2-ft_strrev-mitad',
    exerciseId: 'ft_strrev',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'ft_strrev: Inversión in-place con dos índices convergentes',
    pregunta: '¿Por qué el bucle de intercambio en `ft_strrev(char *str)` debe detenerse en `i < len / 2` (o `i < j`)?',
    pista: '¿Qué pasa si intercambias hasta `i < len`?',
    codigoReto: `int i = 0;
int j = len - 1;
while (???) {
    char tmp = str[i];
    str[i] = str[j];
    str[j] = tmp;
    i++;
    j--;
}`,
    respuesta: 'Si recorrieras hasta `len`, volverías a intercambiar los pares en la segunda mitad y dejarías el string exactamente igual que al inicio. Con `while (i < j)` cada par se intercambia una sola vez.',
    codigoSolucion: `char\t*ft_strrev(char *str)
{
\tint\t\ti = 0;
\tint\t\tj = 0;
\tchar\ttmp;

\twhile (str[j])
\t\tj++;
\tj--;
\twhile (i < j)
\t{
\t\ttmp = str[i];
\t\tstr[i] = str[j];
\t\tstr[j] = tmp;
\t\ti++;
\t\tj--;
\t}
\treturn (str);
}`,
    porQue: 'Invierte en tiempo O(n) y memoria O(1) sin `malloc`, dejando el `\'\\0\'` intacto en `str[len]`.',
    trampaMoulinette: 'Olvidar `return (str);`, usar `i < len` (doble inversión) o empezar `j = len` moviendo el `\'\\0\'` al índice 0.',
    origen: 'predefinida',
  },
  {
    id: 'l2-ft_strrev-nulo-movido',
    exerciseId: 'ft_strrev',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'ft_strrev: Cadena vacía o de 1 carácter y el `\'\\0\'`',
    pregunta: '¿Qué ocurre si `str` es `""` (longitud 0) en la versión con `j = len - 1; while (i < j)`?',
    pista: '`i` vale `0` y `j` vale `-1`.',
    codigoReto: `// str = "" -> len = 0 -> i = 0, j = -1
// ¿Entra en while (i < j)?`,
    respuesta: 'Como `0 < -1` es falso (siendo `i` y `j` de tipo `int`), el bucle no entra y devuelve `str` sin tocar memoria inválida. Si hubieras usado `unsigned int`, `j` habría hecho underflow.',
    codigoSolucion: `// Con int i = 0, j = len - 1:
// len == 0 -> i=0, j=-1 -> no entra
// len == 1 -> i=0, j=0  -> no entra`,
    porQue: 'Usar `int` para `i` y `j` hace seguros los casos `len == 0` y `len == 1` automáticamente.',
    trampaMoulinette: 'Hacer `j = len` sin restar 1: intercambias `str[0]` con `\'\\0\'` y el string resultante aparece vacío.',
    origen: 'predefinida',
  },

  // ── inter (2) ──
  {
    id: 'l2-inter-lookup-table',
    exerciseId: 'inter',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'inter: Tabla booleana ASCII de 256 entradas en O(n + m)',
    pregunta: '¿Cómo implementar `inter` en O(n + m) sin bucles anidados usando una tabla `seen[256]`?',
    pista: 'Marca los bytes de `argv[2]` con `1`; al recorrer `argv[1]`, si `seen[c] == 1`, imprímelo y cámbialo a `2`.',
    codigoReto: `int seen[256] = {0};
// Paso 1: marcar argv[2] -> seen[...] = 1
// Paso 2: recorrer argv[1] -> si seen[...] == 1 -> escribir y marcar 2`,
    respuesta: 'Paso 1: recorre `argv[2]` poniendo `seen[(unsigned char)argv[2][i]] = 1`. Paso 2: recorre `argv[1]`: si `seen[(unsigned char)argv[1][i]] == 1`, escribe el carácter y cambia su estado a `2` para no duplicarlo.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\tseen[256] = {0};
\tint\ti = 0;

\tif (argc == 3)
\t{
\t\twhile (argv[2][i])
\t\t\tseen[(unsigned char)argv[2][i++]] = 1;
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (seen[(unsigned char)argv[1][i]] == 1)
\t\t\t{
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t\tseen[(unsigned char)argv[1][i]] = 2;
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'La tabla de 256 posiciones da acceso O(1), preserva el orden exacto de `argv[1]` y garantiza cero duplicados.',
    trampaMoulinette: 'Indexar `seen[argv[1][i]]` sin cast `(unsigned char)`: bytes > 127 dan índices negativos y corrompen la pila.',
    origen: 'predefinida',
  },
  {
    id: 'l2-inter-orden',
    exerciseId: 'inter',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'inter: Orden de aparición y caracteres repetidos',
    pregunta: 'Con `./inter "padinton" "paqefwtdjetyiytjneytjoeyjnejeyj"`, ¿en qué orden deben salir los caracteres comunes?',
    pista: 'El orden lo dicta siempre el PRIMER argumento (`argv[1]`), nunca `argv[2]` ni orden alfabético.',
    codigoReto: `// argv[1] = "padinton"
// argv[2] = "paqefwtdjetyiytjneytjoeyjnejeyj"
// Salida esperada: ???`,
    respuesta: 'La salida es `"padinto"`: sigue el orden exacto de aparición en `argv[1]` y omite la segunda `\'n\'` porque ya fue impresa.',
    codigoSolucion: `// Recorrer argv[1] al imprimir garantiza el orden de argv[1]
// Marcar seen[c] = 2 evita imprimir la segunda 'n'`,
    porQue: 'El subject dice: "in the order they appear in the first one, without doubles".',
    trampaMoulinette: 'Imprimir mientras recorres `argv[2]` en vez de `argv[1]`, rompiendo el orden exigido.',
    origen: 'predefinida',
  },

  // ── is_power_of_2 (2) ──
  {
    id: 'l2-is_power_of_2-truco',
    exerciseId: 'is_power_of_2',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'is_power_of_2: Truco binario `n & (n - 1)` en O(1)',
    pregunta: '¿Por qué `(n > 0) && ((n & (n - 1)) == 0)` determina en O(1) si `n` es potencia de 2?',
    pista: 'En binario, una potencia de 2 tiene un único bit a 1 (ej. `8 = 1000`, `7 = 0111`).',
    codigoReto: `int is_power_of_2(unsigned int n) {
    return (???);
}`,
    respuesta: 'Toda potencia de 2 tiene un solo bit encendido (`1000₂`). Restar 1 apaga ese bit y enciende todos los inferiores (`0111₂`). Su AND bit a bit da exactamente `0`. Se añade `n > 0` porque `0` no es potencia de 2.',
    codigoSolucion: `int\tis_power_of_2(unsigned int n)
{
\tif (n == 0)
\t\treturn (0);
\treturn ((n & (n - 1)) == 0);
}`,
    porQue: 'Si un número tiene 2 o más bits a 1, `n - 1` solo altera desde el bit 1 más bajo hacia la derecha, dejando los bits altos intactos y haciendo `n & (n - 1) != 0`.',
    trampaMoulinette: 'Olvidar el caso `n == 0`: `0 & (0 - 1)` da `0`, lo que devolvería `1` falsamente. Recuerda además que `1` (2⁰) SÍ es potencia de 2.',
    origen: 'predefinida',
  },
  {
    id: 'l2-is_power_of_2-precedencia',
    exerciseId: 'is_power_of_2',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'is_power_of_2: Precedencia de `==` sobre `&` en C',
    pregunta: '¿Por qué `return (n & (n - 1) == 0);` SIN paréntesis extra alrededor del `&` está roto en C?',
    pista: 'En C, el operador `==` tiene MAYOR precedencia que `&`.',
    codigoReto: `// Sin paréntesis:
n & (n - 1) == 0   // El compilador lee: n & ((n - 1) == 0) !`,
    respuesta: 'En C, `==` liga más fuerte que `&`. Sin paréntesis se evalúa `n & ((n - 1) == 0)`, que solo devuelve `1` cuando `n == 1` y `0` para 2, 4, 8... Debes escribir `((n & (n - 1)) == 0)`.',
    codigoSolucion: `return (n > 0 && (n & (n - 1)) == 0);`,
    porQue: 'Es una de las trampas clásicas de precedencia heredadas de B/C: los operadores bitwise (`&`, `|`, `^`) tienen MENOR precedencia que `==` y `!=`.',
    trampaMoulinette: 'Omitir los paréntesis en `(n & (n - 1)) == 0` o devolver `0` para `n = 1` (1 = 2⁰ es potencia de 2).',
    origen: 'predefinida',
  },

  // ── last_word (2) ──
  {
    id: 'l2-last_word-retroceso',
    exerciseId: 'last_word',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'last_word: Estrategia de atrás hacia adelante en 3 pasos',
    pregunta: '¿Cuáles son los 3 pasos para localizar e imprimir la última palabra de `argv[1]` desde el final?',
    pista: '1) Ir al final, 2) Retroceder espacios finales para marcar `end`, 3) Retroceder la palabra para marcar `start`.',
    codigoReto: `// 1. i = strlen(s) - 1
// 2. saltar espacios finales -> end = i
// 3. retroceder palabra -> start = i + 1
// 4. escribir de start a end`,
    respuesta: 'Avanzas `i` hasta el final y haces `i--`. Saltas espacios/tabs hacia atrás (`while (i >= 0 && is_sep(s[i])) i--;`), guardas `end = i`. Retrocedes mientras sea letra (`while (i >= 0 && !is_sep(s[i])) i--;`). Imprimes desde `i + 1` hasta `end`.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\ti = 0;
\tint\tend;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t\ti++;
\t\ti--;
\t\twhile (i >= 0 && (argv[1][i] == ' ' || argv[1][i] == '\\t'))
\t\t\ti--;
\t\tend = i;
\t\twhile (i >= 0 && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t\ti--;
\t\ti++;
\t\twhile (i <= end)
\t\t\twrite(1, &argv[1][i++], 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Si la cadena está vacía o solo tiene espacios, `end` queda en `-1` e `i` en `0`, así que `while (i <= end)` no se ejecuta e imprime solo `\\n`.',
    trampaMoulinette: 'Poner `i > 0` en lugar de `i >= 0`: si la última palabra empieza en el índice 0 (una sola palabra en el string), pierdes su primera letra.',
    origen: 'predefinida',
  },
  {
    id: 'l2-last_word-espacios-finales',
    exerciseId: 'last_word',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'last_word: Espacios y tabs al final de la cadena',
    pregunta: '¿Por qué falla un algoritmo que guarda el índice del último espacio encontrado en `"hola mundo   "`?',
    pista: 'El último espacio está al final del string, después de `"mundo"`.',
    codigoReto: `// Entrada: "  lorem,ipsum  \\t "
// Salida esperada: "lorem,ipsum\\n"`,
    respuesta: 'Si solo buscas el último espacio, apuntarás al vacío posterior a `"lorem,ipsum"`. Hay que saltar primero los espacios finales (`\' \'` y `\'\\t\'`) o actualizar `(start, end)` solo cuando aparece un nuevo comienzo de palabra.',
    codigoSolucion: `// Comprobación de índices al retroceder:
// i >= 0 DEBE ir ANTES de argv[1][i] (cortocircuito &&)`,
    porQue: 'En `i >= 0 && argv[1][i] != \' \'`, la evaluación en cortocircuito impide leer `argv[1][-1]` cuando `i` llega a `-1`.',
    trampaMoulinette: 'Invertir el orden a `argv[1][i] != \' \' && i >= 0`, provocando lectura fuera de límites (`argv[1][-1]`).',
    origen: 'predefinida',
  },

  // ── print_bits (2) ──
  {
    id: 'l2-print_bits-operadores',
    exerciseId: 'print_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'print_bits: Desplazamiento a la derecha y máscara `& 1`',
    pregunta: '¿Cómo funciona `((octet >> i) & 1) + \'0\'` para imprimir los 8 bits de mayor a menor?',
    pista: 'Un bucle descendente desde `i = 7` (MSB) hasta `i = 0` (LSB).',
    codigoReto: `void print_bits(unsigned char octet) {
    int i = 7;
    while (i >= 0) {
        // aislar bit i y escribir '0' o '1'
        i--;
    }
}`,
    respuesta: '`octet >> i` coloca el bit `i` en la posición 0. `& 1` aísla exclusivamente ese bit (0 o 1). Sumar `\'0\'` lo convierte al carácter `\'0\'` o `\'1\'`.',
    codigoSolucion: `void\tprint_bits(unsigned char octet)
{
\tint\t\ti = 7;
\tchar\tc;

\twhile (i >= 0)
\t{
\t\tc = ((octet >> i) & 1) + '0';
\t\twrite(1, &c, 1);
\t\ti--;
\t}
}`,
    porQue: 'El bit más significativo de un byte es el bit 7 (2⁷ = 128) y el menos significativo es el bit 0 (2⁰ = 1).',
    trampaMoulinette: 'Iterar de 0 a 7 (imprime los bits invertidos) o imprimir un `\\n` al final: el subject prohíbe explícitamente añadir newline.',
    origen: 'predefinida',
  },
  {
    id: 'l2-print_bits-mascara-128',
    exerciseId: 'print_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'print_bits: Alternativa con máscara deslizante `bit = 128`',
    pregunta: '¿Cómo implementar `print_bits` desplazando una máscara desde `128` (`0x80`) hasta `0`?',
    pista: 'Empieza con `unsigned char mask = 128;` y haz `mask >>= 1;` en cada paso.',
    codigoReto: `unsigned char mask = 128;
while (mask > 0) {
    write(1, (octet & mask) ? "1" : "0", 1);
    mask >>= 1;
}`,
    respuesta: '`128` es `10000000₂`. En cada iteración `(octet & mask)` comprueba si ese bit está encendido; luego `mask >>= 1` pasa a 64, 32, 16, 8, 4, 2, 1 y finalmente 0.',
    codigoSolucion: `void\tprint_bits(unsigned char octet)
{
\tunsigned char\tmask = 128;

\twhile (mask)
\t{
\t\tif (octet & mask)
\t\t\twrite(1, "1", 1);
\t\telse
\t\t\twrite(1, "0", 1);
\t\tmask >>= 1;
\t}
}`,
    porQue: 'Evita usar índice `i` y es visualmente inmediato: un único bit `1` recorre las 8 posiciones de izquierda a derecha.',
    trampaMoulinette: 'Declarar `char mask = 128;` (con signo): `128` desborda a `-128` y `>>= 1` hace sign-extension quedándose atascado en `-1` (bucle infinito).',
    origen: 'predefinida',
  },

  // ── reverse_bits (2) ──
  {
    id: 'l2-reverse_bits-bucle',
    exerciseId: 'reverse_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'reverse_bits: Espejo completo de los 8 bits en un bucle de 8 pasos',
    pregunta: '¿Cómo invertir el orden de los 8 bits de un `unsigned char` paso a paso usando desplazamientos?',
    pista: 'En cada una de las 8 iteraciones: haz sitio en `res` (`<< 1`), copia el LSB de `octet` (`& 1`) y avanza `octet` (`>> 1`).',
    codigoReto: `unsigned char reverse_bits(unsigned char octet) {
    unsigned char res = 0;
    int i = 8;
    while (i--) {
        res = (res << 1) | (???);
        octet >>= 1;
    }
    return (res);
}`,
    respuesta: 'Inicializa `res = 0` e itera exactamente 8 veces: `res = (res << 1) | (octet & 1);` y luego `octet >>= 1;`. Cada bit que sale por la derecha de `octet` entra por la derecha de `res` y se va empujando hacia la izquierda.',
    codigoSolucion: `unsigned char\treverse_bits(unsigned char octet)
{
\tunsigned char\tres = 0;
\tint\t\t\t\ti = 8;

\twhile (i--)
\t{
\t\tres = (res << 1) | (octet & 1);
\t\toctet >>= 1;
\t}
\treturn (res);
}`,
    porQue: 'El bit 0 de `octet` se desplaza 7 veces a la izquierda en `res` (acabando en el bit 7), y el bit 7 de `octet` entra en la última iteración en el bit 0.',
    trampaMoulinette: 'Iterar `while (octet)` en lugar de 8 veces fijas: si `octet` es `00100000`, se detiene antes de desplazar los ceros finales y falla el espejo.',
    origen: 'predefinida',
  },
  {
    id: 'l2-reverse_bits-vs-swap',
    exerciseId: 'reverse_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'reverse_bits vs swap_bits: Diferencia exacta con un ejemplo',
    pregunta: 'Dado el octeto `0010 0110` (38), ¿qué devuelve `reverse_bits` frente a `swap_bits`?',
    pista: '`swap_bits` cambia los dos bloques de 4 bits sin invertirlos internamente; `reverse_bits` invierte los 8 bits uno a uno.',
    codigoReto: `// octet = 0010 0110
// swap_bits(octet)    -> ???
// reverse_bits(octet) -> ???`,
    respuesta: '`swap_bits(0010 0110)` devuelve `0110 0010` (intercambia los nibbles). `reverse_bits(0010 0110)` devuelve `0110 0100` (lee los 8 bits de derecha a izquierda).',
    codigoSolucion: `// reverse_bits: bit 7↔0, 6↔1, 5↔2, 4↔3
// swap_bits:    (octet >> 4) | (octet << 4)`,
    porQue: 'Distinguir espejo completo vs intercambio de nibbles evita escribir el algoritmo equivocado bajo presión del examen.',
    trampaMoulinette: 'Inicializar `res = 1` o iterar 7 veces en vez de 8.',
    origen: 'predefinida',
  },

  // ── swap_bits (2) ──
  {
    id: 'l2-swap_bits-nibbles',
    exerciseId: 'swap_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'sintaxis',
    titulo: 'swap_bits: Intercambio de nibbles en una sola expresión',
    pregunta: '¿Cuál es la expresión bitwise de una línea para intercambiar los 4 bits altos y los 4 bits bajos de un octeto?',
    pista: 'Desplaza 4 a la derecha y combina con OR (`|`) el desplazamiento de 4 a la izquierda.',
    codigoReto: `unsigned char swap_bits(unsigned char octet) {
    return (???);
}`,
    respuesta: '`return ((octet >> 4) | (octet << 4));`. Al desplazarse sobre `unsigned char`, los huecos se rellenan con ceros y `|` combina ambas mitades limpiamente.',
    codigoSolucion: `unsigned char\tswap_bits(unsigned char octet)
{
\treturn ((octet >> 4) | (octet << 4));
}`,
    porQue: 'Con `1010 0011`: `octet >> 4` da `0000 1010` y `octet << 4` (truncado a 8 bits al retornar `unsigned char`) da `0011 0000`; su OR da `0011 1010`.',
    trampaMoulinette: 'Usar `char` con signo: el desplazamiento a la derecha de un byte ≥ 128 hace sign-extension con unos y corrompe el nibble bajo.',
    origen: 'predefinida',
  },
  {
    id: 'l2-swap_bits-promocion',
    exerciseId: 'swap_bits',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'swap_bits: Promoción a `int` al desplazar a la izquierda',
    pregunta: 'En C, `(octet << 4)` se promociona temporalmente a `int` (32 bits). ¿Por qué el resultado final de `swap_bits` sigue siendo exacto?',
    pista: 'Observa el tipo de retorno de la función: `unsigned char`.',
    codigoReto: `unsigned char octet = 0xAB;
// octet << 4 en int vale 0x0AB0; al retornar unsigned char -> 0xB0`,
    respuesta: 'Al retornar `unsigned char`, el compilador descarta automáticamente los bits superiores (equivalente a `& 0xFF`), dejando únicamente los 8 bits bajos (`0xBA`). Si usaras la expresión dentro de un `int`, conviene enmascarar con `((octet << 4) & 0xF0)`.',
    codigoSolucion: `unsigned char\tswap_bits(unsigned char octet)
{
\treturn (((octet >> 4) & 0x0F) | ((octet << 4) & 0xF0));
}`,
    porQue: 'Entender la promoción entera (integer promotion) en C evita bugs sutiles cuando pasas resultados bitwise a `printf` o comparaciones.',
    trampaMoulinette: 'Usar `&&` o `||` (operadores lógicos) en lugar de `&` o `|` (operadores bit a bit).',
    origen: 'predefinida',
  },

  // ── union (2) ──
  {
    id: 'l2-union-diferencia',
    exerciseId: 'union',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'union: Diferencia clave con `inter` usando `seen[256]`',
    pregunta: '¿Cómo cambia la lógica de `seen[256]` al pasar de `inter` a `union`?',
    pista: 'En `union` imprimes todo carácter no visto de `argv[1]` y después todo carácter no visto de `argv[2]`, compartiendo el mismo array `seen`.',
    codigoReto: `int seen[256] = {0};
// Recorrer argv[1]: si !seen[c] -> write + seen[c] = 1
// Recorrer argv[2]: ???`,
    respuesta: 'Con un único `int seen[256] = {0};`, recorres `argv[1]` y luego `argv[2]` con la misma regla: si `!seen[(unsigned char)c]`, lo marcas a `1` y lo escribes.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\tseen[256] = {0};
\tint\ti = 0;

\tif (argc == 3)
\t{
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (!seen[(unsigned char)argv[1][i]])
\t\t\t{
\t\t\t\tseen[(unsigned char)argv[1][i]] = 1;
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t}
\t\t\ti++;
\t\t}
\t\ti = 0;
\t\twhile (argv[2][i])
\t\t{
\t\t\tif (!seen[(unsigned char)argv[2][i]])
\t\t\t{
\t\t\t\tseen[(unsigned char)argv[2][i]] = 1;
\t\t\t\twrite(1, &argv[2][i], 1);
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Compartir `seen[256]` entre los dos bucles impide repetir tanto duplicados internos como caracteres comunes entre `argv[1]` y `argv[2]`.',
    trampaMoulinette: 'No inicializar `seen[256] = {0}` (contendrá basura de la pila) o reiniciar `seen` antes del segundo bucle.',
    origen: 'predefinida',
  },
  {
    id: 'l2-union-cast-unsigned',
    exerciseId: 'union',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'memoria_punteros',
    titulo: 'union: Por qué `seen[(unsigned char)c]` previene corrupción de pila',
    pregunta: '¿Qué sucede si haces `seen[argv[1][i]]` sin cast y `argv[1]` contiene un byte extendido como `0xC3`?',
    pista: 'En x86_64/ARM donde `char` es signed, `0xC3` vale `-61`.',
    codigoReto: `int seen[256] = {0};
seen[argv[1][i]] = 1; // Si argv[1][i] == -61 -> ¡escribe fuera del array!`,
    respuesta: 'Un índice negativo escribe memoria anterior a `seen` en el stack frame, corrompiendo variables locales o la dirección de retorno. Castear a `(unsigned char)` garantiza índices en `0..255`.',
    codigoSolucion: `seen[(unsigned char)argv[1][i]] = 1;`,
    porQue: 'Un array de 256 posiciones cubre exactamente el rango de `unsigned char` (`0..255`).',
    trampaMoulinette: 'Crear `seen[128]` o no castear el índice a `(unsigned char)`.',
    origen: 'predefinida',
  },

  // ── wdmatch (2) ──
  {
    id: 'l2-wdmatch-dos-punteros',
    exerciseId: 'wdmatch',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'wdmatch: Subsecuencia con dos punteros en O(n + m)',
    pregunta: '¿Cómo comprobar si `argv[1]` se puede escribir respetando el orden con caracteres de `argv[2]`?',
    pista: 'El índice `i` (en `argv[1]`) SOLO avanza cuando coincide con `argv[2][j]`; `j` avanza siempre.',
    codigoReto: `while (argv[1][i] && argv[2][j]) {
    if (argv[1][i] == argv[2][j])
        i++;
    j++;
}
if (???) // ¿Cuándo hay match completo?`,
    respuesta: 'Recorres `argv[2]` con `j`. Cada vez que `argv[1][i] == argv[2][j]`, incrementas `i`. Al salir del bucle, hay coincidencia exacta si y solo si `argv[1][i] == \'\\0\'`; entonces imprimes `argv[1]` completo.',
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
\t\t\twrite(1, argv[1], i);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Como `i` ya vale `strlen(argv[1])` cuando `!argv[1][i]`, puedes imprimir la cadena entera con un único `write(1, argv[1], i);`.',
    trampaMoulinette: 'Imprimir caracteres dentro del `while` antes de saber si la palabra completa encaja: imprimirías prefijos parciales cuando no hay match.',
    origen: 'predefinida',
  },
  {
    id: 'l2-wdmatch-vs-hidenp',
    exerciseId: 'wdmatch',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'wdmatch vs hidenp: Qué imprimir cuando sí/no hay subsecuencia',
    pregunta: '¿Cuál es la diferencia exacta de salida entre `wdmatch` (Nivel 2) y `hidenp` (Nivel 3)?',
    pista: 'Ambos usan el mismo algoritmo de subsecuencia, pero difieren en lo que escriben.',
    codigoReto: `// wdmatch "faya" "fgvvfdxcacpolhyghbreda" -> ???
// wdmatch "faya" "fgvvfdxcacpolhyghbred"  -> ???`,
    respuesta: '`wdmatch` imprime `argv[1]` + `\\n` si hay subsecuencia, o SOLO `\\n` si no la hay. En cambio `hidenp` imprime `"1\\n"` si hay subsecuencia y `"0\\n"` si no la hay.',
    codigoSolucion: `// wdmatch:
if (!argv[1][i])
\twrite(1, argv[1], i);
write(1, "\\n", 1);`,
    porQue: 'Recordar esta diferencia evita entregar el comportamiento de `hidenp` cuando toca `wdmatch` (o viceversa).',
    trampaMoulinette: 'Imprimir `"0"` en `wdmatch` cuando no encaja, o imprimir `argv[2]` en vez de `argv[1]`.',
    origen: 'predefinida',
  },

  // ── snake_to_camel (2) ──
  {
    id: 'l2-snake_to_camel-logica',
    exerciseId: 'snake_to_camel',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'resolucion',
    titulo: 'snake_to_camel: Saltar `_` y capitalizar el siguiente carácter',
    pregunta: '¿Cómo transformar `here_is_a_snake_case_word` en `hereIsASnakeCaseWord` en una pasada segura?',
    pista: 'Al ver `\'_\'`, avanza `i++`, comprueba que `argv[1][i]` no sea `\'\\0\'` y pásalo a mayúscula (`- 32`).',
    codigoReto: `if (argv[1][i] == '_') {
    i++;
    if (argv[1][i] >= 'a' && argv[1][i] <= 'z')
        c = argv[1][i] - 32;
}`,
    respuesta: 'Cuando `argv[1][i] == \'_\'`, incrementa `i` para saltar el guion bajo. Si aún no llegaste a `\'\\0\'`, convierte la letra a mayúscula (`- 32`) y escríbela; si no era `\'_\'`, escribe el carácter tal cual.',
    codigoSolucion: `int\tmain(int argc, char **argv)
{
\tint\t\ti = 0;
\tchar\tc;

\tif (argc == 2)
\t{
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] == '_')
\t\t\t{
\t\t\t\ti++;
\t\t\t\tif (!argv[1][i])
\t\t\t\t\tbreak ;
\t\t\t\tc = argv[1][i];
\t\t\t\tif (c >= 'a' && c <= 'z')
\t\t\t\t\tc -= 32;
\t\t\t\twrite(1, &c, 1);
\t\t\t}
\t\t\telse
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}`,
    porQue: 'Verificar `if (!argv[1][i]) break;` protege contra un guion bajo al final del string (`"hola_"`) evitando saltar el `\'\\0\'` y leer basura.',
    trampaMoulinette: 'Hacer `i++` tras `\'_\'` sin comprobar si `argv[1][i] == \'\\0\'`, o hacer `argv[1][i] -= 32` directamente sobre un carácter no minúsculo.',
    origen: 'predefinida',
  },
  {
    id: 'l2-snake_to_camel-trampa-nulo',
    exerciseId: 'snake_to_camel',
    bloque: 'rank02',
    nivel: 2,
    categoria: 'casos_limite',
    titulo: 'snake_to_camel: Doble incremento `i++` sobre terminador nulo',
    pregunta: '¿Qué ocurre en `snake_to_camel` si el string termina en `"test_"` y haces `i++` dentro del `if` y otro `i++` al final del `while`?',
    pista: 'El primer `i++` te sitúa en `\'\\0\'`; el segundo `i++` te saca fuera del string.',
    codigoReto: `if (s[i] == '_') {
    i++;
    c = s[i] - 32; // ¡Si s[i] == '\\0', c = -32 y luego i++ salta el '\\0'!
}`,
    respuesta: 'Si `s` acaba en `\'_\'`, `i++` aterriza en `\'\\0\'`, `s[i] - 32` imprime basura, y el `i++` del final del bucle salta POR ENCIMA del `\'\\0\'`, leyendo memoria fuera del buffer hasta Segfault.',
    codigoSolucion: `if (argv[1][i] == '_')
{
\ti++;
\tif (!argv[1][i])
\t\tbreak ;
\t...
}`,
    porQue: 'Siempre que avances un índice manualmente dentro de un `while (s[i])`, debes verificar `!s[i]` antes de leer o volver a incrementar.',
    trampaMoulinette: 'Olvidar `write(1, "\\n", 1)` al final o no proteger el `\'_\'` final.',
    origen: 'predefinida',
  },
]
