/* ─────────────────────────────────────────────────────────────────────────────
   Harnesses reales en C (-Wall -Wextra -Werror) y casos de prueba para las
   43 funciones de 42 Libft.
   Sin imports con alias `@/` para poder ejecutarse desde `node --test`.
   ──────────────────────────────────────────────────────────────────────────── */

export const LIBFT_HEADER = `#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <string.h>
#include <limits.h>

typedef struct s_list
{
\tvoid\t\t\t*content;
\tstruct s_list\t*next;
}t_list;
`

const STATIC_HELPERS = {
  ft_strlen: `static size_t\tft_strlen(const char *s)
{
\tsize_t\ti;

\ti = 0;
\twhile (s[i])
\t\ti++;
\treturn (i);
}`,
  ft_memset: `static void\t*ft_memset(void *s, int c, size_t n)
{
\tunsigned char\t*p;

\tp = (unsigned char *)s;
\twhile (n-- > 0)
\t\t*p++ = (unsigned char)c;
\treturn (s);
}`,
  ft_memcpy: `static void\t*ft_memcpy(void *dest, const void *src, size_t n)
{
\tunsigned char\t*pdest;
\tunsigned char\t*psrc;

\tif (!dest && !src)
\t\treturn (NULL);
\tpdest = (unsigned char *)dest;
\tpsrc = (unsigned char *)src;
\twhile (n--)
\t\t*pdest++ = *psrc++;
\treturn (dest);
}`,
  ft_putchar_fd: `static void\tft_putchar_fd(char c, int fd)
{
\twrite(fd, &c, 1);
}`,
  ft_lstnew: `static t_list\t*ft_lstnew(void *content)
{
\tt_list\t*node;

\tnode = (t_list *)malloc(sizeof(t_list));
\tif (!node)
\t\treturn (NULL);
\tnode->content = content;
\tnode->next = NULL;
\treturn (node);
}`,
  ft_lstadd_back: `static void\tft_lstadd_back(t_list **lst, t_list *new_n)
{
\tt_list\t*curr;

\tif (!lst || !new_n)
\t\treturn ;
\tif (!*lst)
\t\t*lst = new_n;
\telse
\t{
\t\tcurr = *lst;
\t\twhile (curr->next)
\t\t\tcurr = curr->next;
\t\tcurr->next = new_n;
\t}
}`,
  ft_lstclear: `static void\tft_lstclear(t_list **lst, void (*del)(void *))
{
\tt_list\t*next;
\tt_list\t*current;

\tif (lst && del)
\t{
\t\tcurrent = *lst;
\t\twhile (current)
\t\t{
\t\t\tnext = current->next;
\t\t\tdel(current->content);
\t\t\tfree(current);
\t\t\tcurrent = next;
\t\t}
\t\t*lst = NULL;
\t}
}`,
}

const DEPS = {
  ft_strlcpy: ['ft_strlen'],
  ft_strlcat: ['ft_strlen'],
  ft_calloc: ['ft_memset'],
  ft_strdup: ['ft_strlen'],
  ft_substr: ['ft_strlen', 'ft_memcpy'],
  ft_strjoin: ['ft_strlen', 'ft_memcpy'],
  ft_strtrim: ['ft_strlen', 'ft_memcpy'],
  ft_strmapi: ['ft_strlen'],
  ft_putstr_fd: ['ft_strlen'],
  ft_putendl_fd: ['ft_strlen'],
  ft_putnbr_fd: ['ft_putchar_fd'],
  ft_lstmap: ['ft_lstnew', 'ft_lstadd_back', 'ft_lstclear'],
}

export const LIBFT_TESTS = {
  ft_isalpha: [
    { nombre: 'Minúscula y mayúscula', arg: '1', esperado: '1 1 1 1\n', descripcion: "a, z, A, Z deben devolver 1" },
    { nombre: 'Dígitos y huecos ASCII', arg: '2', esperado: '0 0 0 0\n', descripcion: "'0', '[', '@', '`' devuelven 0" },
    { nombre: 'EOF y no ASCII', arg: '3', esperado: '0 0\n', descripcion: '-1 y 200 devuelven 0' },
  ],
  ft_isdigit: [
    { nombre: 'Extremos 0 y 9', arg: '1', esperado: '1 1 1\n', descripcion: "'0', '5', '9' devuelven 1" },
    { nombre: 'Adyacentes / y :', arg: '2', esperado: '0 0 0\n', descripcion: "'/', ':' y 'a' devuelven 0" },
    { nombre: 'Entero 5 vs char', arg: '3', esperado: '0 0\n', descripcion: '5 y -1 devuelven 0' },
  ],
  ft_isalnum: [
    { nombre: 'Letras y dígitos', arg: '1', esperado: '1 1 1\n', descripcion: "'0', 'Z', 'm' devuelven 1" },
    { nombre: 'Símbolos fuera', arg: '2', esperado: '0 0 0\n', descripcion: "'_', '-', ' ' devuelven 0" },
  ],
  ft_isascii: [
    { nombre: 'Límites 0 y 127', arg: '1', esperado: '1 1 1\n', descripcion: '0, 65 y 127 están en 7 bits' },
    { nombre: 'Negativos y >= 128', arg: '2', esperado: '0 0 0\n', descripcion: '-1, 128 y 255 devuelven 0' },
  ],
  ft_isprint: [
    { nombre: 'Espacio y tilde ~', arg: '1', esperado: '1 1 1\n', descripcion: "32 (' '), 'A' y 126 ('~') son imprimibles" },
    { nombre: 'Control y DEL', arg: '2', esperado: '0 0 0\n', descripcion: '31, 127 (DEL) y 10 (\\n) devuelven 0' },
  ],
  ft_toupper: [
    { nombre: 'Minúsculas', arg: '1', esperado: 'A Z M\n', descripcion: "'a', 'z', 'm' pasan a mayúscula" },
    { nombre: 'Sin cambios', arg: '2', esperado: 'A 5 @\n', descripcion: "'A', '5', '@' quedan intactos" },
  ],
  ft_tolower: [
    { nombre: 'Mayúsculas', arg: '1', esperado: 'a z m\n', descripcion: "'A', 'Z', 'M' pasan a minúscula" },
    { nombre: 'Sin cambios', arg: '2', esperado: 'a 9 [\n', descripcion: "'a', '9', '[' quedan intactos" },
  ],
  ft_memset: [
    { nombre: 'Rellenar 4 bytes', arg: '1', esperado: '****ef\n', descripcion: "Rellena los 4 primeros bytes de 'abcdef' con '*'" },
    { nombre: 'n = 0 sin cambios', arg: '2', esperado: 'abc\n', descripcion: 'Con n = 0 no modifica el buffer y retorna s' },
    { nombre: 'Cast unsigned char', arg: '3', esperado: '255 255 65\n', descripcion: 'c = 255 (o 0x1ff) escribe byte 255' },
  ],
  ft_bzero: [
    { nombre: 'Poner 3 bytes a cero', arg: '1', esperado: '0 0 0 68\n', descripcion: "Primeros 3 bytes de 'ABCD' a 0, el 4º sigue 'D'(68)" },
    { nombre: 'n = 0 intacto', arg: '2', esperado: '42\n', descripcion: 'Con n = 0 no toca la memoria' },
  ],
  ft_memcpy: [
    { nombre: 'Copia con \\0 intermedio', arg: '1', esperado: '65 0 66 67\n', descripcion: 'No para en \\0: copia los 4 bytes completos' },
    { nombre: 'Retorno dest y n = 0', arg: '2', esperado: '1 xyz\n', descripcion: 'Devuelve el puntero dest original' },
    { nombre: 'Doble NULL', arg: '3', esperado: '1\n', descripcion: 'ft_memcpy(NULL, NULL, 3) devuelve NULL sin crash' },
  ],
  ft_memmove: [
    { nombre: 'Solape hacia derecha (dest > src)', arg: '1', esperado: 'ABABC\n', descripcion: "Mueve 'ABC' 2 posiciones a la derecha sin pisar 'C'" },
    { nombre: 'Solape hacia izquierda (dest < src)', arg: '2', esperado: 'CDEDE\n', descripcion: "Mueve 'CDE' 2 posiciones a la izquierda sobre 'abCDE'" },
    { nombre: 'Copia normal con \\0', arg: '3', esperado: '88 0 89\n', descripcion: 'Copia 3 bytes binarios incluyendo \\0' },
  ],
  ft_memchr: [
    { nombre: 'Encuentra después de \\0', arg: '1', esperado: '3\n', descripcion: "Encuentra 'Z' en índice 3 saltando el \\0 de índice 1" },
    { nombre: 'Fuera del límite n', arg: '2', esperado: 'NULL\n', descripcion: 'No debe leer más allá de n bytes' },
    { nombre: 'Cast unsigned char', arg: '3', esperado: '1\n', descripcion: 'c = 256 + \'b\' coincide con \'b\'' },
  ],
  ft_memcmp: [
    { nombre: 'Diferencia tras \\0', arg: '1', esperado: '-1\n', descripcion: '"a\\0b" vs "a\\0c" con n=3 debe devolver < 0' },
    { nombre: 'n = 0 y empate parcial', arg: '2', esperado: '0 0\n', descripcion: 'Con n=0 o n=2 en "abX"/"abY" devuelve 0' },
    { nombre: 'Bytes > 127 sin signo', arg: '3', esperado: '1\n', descripcion: '0x80 (128) debe ser mayor que 0x00 (0)' },
  ],
  ft_strlen: [
    { nombre: 'Cadena normal', arg: '1', esperado: '5\n', descripcion: '"libft" mide 5' },
    { nombre: 'Cadena vacía', arg: '2', esperado: '0\n', descripcion: '"" mide 0' },
    { nombre: 'Espacios y símbolos', arg: '3', esperado: '8\n', descripcion: '" 42  ab!" mide 8' },
  ],
  ft_strlcpy: [
    { nombre: 'Copia completa y retorno', arg: '1', esperado: '5 42lib\n', descripcion: 'size=10 copia "42lib" y devuelve 5' },
    { nombre: 'Truncado con \\0 garantizado', arg: '2', esperado: '5 42l\n', descripcion: 'size=4 copia 3 chars + \\0 y devuelve 5' },
    { nombre: 'size = 0 sin crash', arg: '3', esperado: '5 XYZ\n', descripcion: 'Con size=0 no escribe en dst y devuelve 5' },
  ],
  ft_strlcat: [
    { nombre: 'Concatenación completa', arg: '1', esperado: '5 hi42!\n', descripcion: 'size=10 da "hi42!" y retorna 5' },
    { nombre: 'Truncado respetando size', arg: '2', esperado: '5 hi4\n', descripcion: 'size=4 solo añade "4" + \\0 y retorna 5' },
    { nombre: 'size <= dest_len', arg: '3', esperado: '4 hi\n', descripcion: 'Con size=1 (< dest_len=2), no copia y retorna src_len + size = 4' },
  ],
  ft_strchr: [
    { nombre: 'Primera aparición', arg: '1', esperado: '1\n', descripcion: "En 'banana' encuentra la primera 'a' en índice 1" },
    { nombre: 'Buscar \\0 final', arg: '2', esperado: '6\n', descripcion: "Buscar '\\0' devuelve el puntero al terminador (índice 6)" },
    { nombre: 'No encontrada', arg: '3', esperado: 'NULL\n', descripcion: "Buscar 'z' devuelve NULL" },
  ],
  ft_strrchr: [
    { nombre: 'Última aparición', arg: '1', esperado: '5\n', descripcion: "En 'banana' encuentra la última 'a' en índice 5" },
    { nombre: 'Buscar \\0 final', arg: '2', esperado: '6\n', descripcion: "Buscar '\\0' devuelve índice 6" },
    { nombre: 'No encontrada', arg: '3', esperado: 'NULL\n', descripcion: "Buscar 'z' devuelve NULL" },
  ],
  ft_strncmp: [
    { nombre: 'Empate dentro de n', arg: '1', esperado: '0\n', descripcion: '"abc" vs "abd" con n=2 devuelve 0' },
    { nombre: 'Diferencia dentro de n', arg: '2', esperado: '-1\n', descripcion: '"abc" vs "abd" con n=3 devuelve -1' },
    { nombre: 'n = 0 y longitud distinta', arg: '3', esperado: '0 1\n', descripcion: 'n=0 devuelve 0; "ab\\0" vs "a" devuelve > 0' },
  ],
  ft_strnstr: [
    { nombre: 'Coincidencia dentro de len', arg: '1', esperado: '3\n', descripcion: 'Encuentra "baz" en "foobaz" con len=6 en índice 3' },
    { nombre: 'Cortado por len', arg: '2', esperado: 'NULL\n', descripcion: 'Con len=5 "baz" se sale de la ventana → NULL' },
    { nombre: 'little vacía', arg: '3', esperado: '0\n', descripcion: 'Si little == "", devuelve big (índice 0)' },
  ],
  ft_atoi: [
    { nombre: 'Espacios + signo negativo', arg: '1', esperado: '-42\n', descripcion: '"  \\t\\n-42abc" → -42' },
    { nombre: 'Signo doble inválido', arg: '2', esperado: '0\n', descripcion: '"--42" y "+-10" → 0' },
    { nombre: 'INT_MIN y cero', arg: '3', esperado: '-2147483648 0 2147483647\n', descripcion: 'Extremos de 32 bits' },
  ],
  ft_calloc: [
    { nombre: 'Memoria inicializada a 0', arg: '1', esperado: '0 0 0 0 0\n', descripcion: '5 bytes reservados y todos a 0x00' },
    { nombre: 'n = 0 devuelve puntero liberable', arg: '2', esperado: '1\n', descripcion: 'calloc(0, 4) no peta al liberar con free' },
  ],
  ft_strdup: [
    { nombre: 'Clon independiente', arg: '1', esperado: 'hola 1\n', descripcion: 'Copia "hola" en dirección distinta de la original' },
    { nombre: 'Cadena vacía', arg: '2', esperado: '0\n', descripcion: 'Duplica "" con longitud 0' },
  ],
  ft_substr: [
    { nombre: 'Subcadena normal', arg: '1', esperado: 'lib\n', descripcion: 'substr("42libft", 2, 3) → "lib"' },
    { nombre: 'len mayor que el resto', arg: '2', esperado: 'ft\n', descripcion: 'substr("42libft", 5, 100) → "ft"' },
    { nombre: 'start > strlen(s)', arg: '3', esperado: '0\n', descripcion: 'Devuelve "" (strlen 0) en heap, no NULL' },
  ],
  ft_strjoin: [
    { nombre: 'Unir dos strings', arg: '1', esperado: '42libft\n', descripcion: '"42" + "libft" → "42libft"' },
    { nombre: 'Cadena vacía', arg: '2', esperado: 'abc abc \n', descripcion: '"" + "abc" y "" + ""' },
  ],
  ft_strtrim: [
    { nombre: 'Recortar extremos', arg: '1', esperado: 'a-b\n', descripcion: 'strtrim("--a-b--", "-") → "a-b" (conserva el centro)' },
    { nombre: 'Todo en set o vacía', arg: '2', esperado: '0 0\n', descripcion: 'strtrim("---", "-") y strtrim("", "-") devuelven ""' },
    { nombre: 'Set múltiple', arg: '3', esperado: 'hola\n', descripcion: 'strtrim(" \\t\\nhola\\n ", " \\t\\n") → "hola"' },
  ],
  ft_split: [
    { nombre: 'Delimitadores múltiples', arg: '1', esperado: '42|ok|fin|NULL\n', descripcion: '",42,,ok,fin," por "," → 3 palabras + NULL' },
    { nombre: 'Solo delimitadores o vacía', arg: '2', esperado: '0 0\n', descripcion: '",,," y "" devuelven array con [0] == NULL' },
    { nombre: 'Sin delimitadores', arg: '3', esperado: 'hola|NULL\n', descripcion: '"hola" por "," → 1 palabra + NULL' },
  ],
  ft_itoa: [
    { nombre: 'Positivos, cero y negativos', arg: '1', esperado: '0 -42 12345\n', descripcion: 'Casos básicos con signo y 0' },
    { nombre: 'INT_MIN y INT_MAX', arg: '2', esperado: '-2147483648 2147483647\n', descripcion: 'Sobrevive al -2147483648 sin overflow' },
  ],
  ft_strmapi: [
    { nombre: 'Mayúsculas en índices pares', arg: '1', esperado: 'AbCd|abcd\n', descripcion: 'Nueva cadena "AbCd" sin modificar "abcd"' },
    { nombre: 'Cadena vacía', arg: '2', esperado: '0\n', descripcion: 'Devuelve "" nueva' },
  ],
  ft_striteri: [
    { nombre: 'Transforma in-place', arg: '1', esperado: 'AbCd\n', descripcion: 'Muta la cadena original en pares' },
    { nombre: 'NULL seguro', arg: '2', esperado: 'ok\n', descripcion: 'No crashea si s o f son NULL' },
  ],
  ft_putchar_fd: [
    { nombre: 'Escribe carácter en stdout', arg: '1', esperado: 'Z', descripcion: "write(1, &'Z', 1) imprime Z" },
  ],
  ft_putstr_fd: [
    { nombre: 'Escribe cadena en stdout', arg: '1', esperado: '42libft', descripcion: 'Imprime "42libft" sin \\0 ni salto extra' },
    { nombre: 'NULL sin crash', arg: '2', esperado: 'ok', descripcion: 'ft_putstr_fd(NULL, 1) no imprime ni crashea' },
  ],
  ft_putendl_fd: [
    { nombre: 'Escribe cadena + \\n', arg: '1', esperado: '42libft\n', descripcion: 'Añade \\n exactamente al final' },
  ],
  ft_putnbr_fd: [
    { nombre: 'Cero y negativo', arg: '1', esperado: '-42 0 987', descripcion: 'Imprime -42, 0 y 987' },
    { nombre: 'INT_MIN y INT_MAX', arg: '2', esperado: '-2147483648 2147483647', descripcion: 'Imprime los extremos de 32 bits' },
  ],
  ft_lstnew: [
    { nombre: 'Content y next == NULL', arg: '1', esperado: 'hola 1\n', descripcion: 'Crea nodo con content="hola" y next=NULL' },
    { nombre: 'Content NULL', arg: '2', esperado: '1 1\n', descripcion: 'Admite content NULL' },
  ],
  ft_lstadd_front: [
    { nombre: 'Insertar al frente', arg: '1', esperado: 'new A B\n', descripcion: 'new pasa a ser cabeza manteniendo A → B' },
    { nombre: 'Lista vacía', arg: '2', esperado: 'solo\n', descripcion: 'Si *lst == NULL, *lst = new' },
  ],
  ft_lstsize: [
    { nombre: 'Lista de 3 nodos', arg: '1', esperado: '3\n', descripcion: 'Cuenta A → B → C = 3' },
    { nombre: 'Lista vacía (NULL)', arg: '2', esperado: '0\n', descripcion: 'NULL tiene tamaño 0' },
  ],
  ft_lstlast: [
    { nombre: 'Último de 3 nodos', arg: '1', esperado: 'C\n', descripcion: 'Devuelve el nodo C cuyo next es NULL' },
    { nombre: 'Lista vacía', arg: '2', esperado: 'NULL\n', descripcion: 'Si lst == NULL devuelve NULL sin crash' },
  ],
  ft_lstadd_back: [
    { nombre: 'Añadir a lista existente', arg: '1', esperado: 'A B C\n', descripcion: 'Engancha C detrás de B' },
    { nombre: 'Añadir a lista vacía', arg: '2', esperado: 'A\n', descripcion: 'Si *lst == NULL, *lst = new' },
  ],
  ft_lstdelone: [
    { nombre: 'Libera content y nodo', arg: '1', esperado: 'freed\n', descripcion: 'Ejecuta del(content) antes de liberar el nodo' },
    { nombre: 'NULL seguro', arg: '2', esperado: 'ok\n', descripcion: 'No crashea si lst o del es NULL' },
  ],
  ft_lstclear: [
    { nombre: 'Borra 3 nodos y *lst = NULL', arg: '1', esperado: '3 1\n', descripcion: 'Llama del 3 veces y deja *lst == NULL' },
  ],
  ft_lstiter: [
    { nombre: 'Aplica f en orden', arg: '1', esperado: 'A B C\n', descripcion: 'Transforma los 3 nodos in-place' },
  ],
  ft_lstmap: [
    { nombre: 'Clona lista transformada', arg: '1', esperado: 'A B C|a b c\n', descripcion: 'Crea lista nueva [A,B,C] dejando [a,b,c] intacta' },
    { nombre: 'Lista vacía', arg: '2', esperado: 'NULL\n', descripcion: 'Devuelve NULL sin fugas' },
  ],
}

const MAINS = {
  ft_isalpha: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d %d %d %d\\n", !!ft_isalpha('a'), !!ft_isalpha('z'), !!ft_isalpha('A'), !!ft_isalpha('Z'));
\telse if (c == 2) printf("%d %d %d %d\\n", !!ft_isalpha('0'), !!ft_isalpha('['), !!ft_isalpha('@'), !!ft_isalpha('\`'));
\telse printf("%d %d\\n", !!ft_isalpha(-1), !!ft_isalpha(200));
\treturn (0);
}`,
  ft_isdigit: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d %d %d\\n", !!ft_isdigit('0'), !!ft_isdigit('5'), !!ft_isdigit('9'));
\telse if (c == 2) printf("%d %d %d\\n", !!ft_isdigit('/'), !!ft_isdigit(':'), !!ft_isdigit('a'));
\telse printf("%d %d\\n", !!ft_isdigit(5), !!ft_isdigit(-1));
\treturn (0);
}`,
  ft_isalnum: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d %d %d\\n", !!ft_isalnum('0'), !!ft_isalnum('Z'), !!ft_isalnum('m'));
\telse printf("%d %d %d\\n", !!ft_isalnum('_'), !!ft_isalnum('-'), !!ft_isalnum(' '));
\treturn (0);
}`,
  ft_isascii: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d %d %d\\n", !!ft_isascii(0), !!ft_isascii(65), !!ft_isascii(127));
\telse printf("%d %d %d\\n", !!ft_isascii(-1), !!ft_isascii(128), !!ft_isascii(255));
\treturn (0);
}`,
  ft_isprint: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d %d %d\\n", !!ft_isprint(' '), !!ft_isprint('A'), !!ft_isprint('~'));
\telse printf("%d %d %d\\n", !!ft_isprint(31), !!ft_isprint(127), !!ft_isprint('\\n'));
\treturn (0);
}`,
  ft_toupper: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%c %c %c\\n", ft_toupper('a'), ft_toupper('z'), ft_toupper('m'));
\telse printf("%c %c %c\\n", ft_toupper('A'), ft_toupper('5'), ft_toupper('@'));
\treturn (0);
}`,
  ft_tolower: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%c %c %c\\n", ft_tolower('A'), ft_tolower('Z'), ft_tolower('M'));
\telse printf("%c %c %c\\n", ft_tolower('a'), ft_tolower('9'), ft_tolower('['));
\treturn (0);
}`,
  ft_memset: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char b[10] = "abcdef"; printf("%s\\n", (char *)ft_memset(b, '*', 4)); }
\telse if (c == 2) { char b[10] = "abc"; void *r = ft_memset(b, 'x', 0); printf("%s\\n", (char *)r); }
\telse { unsigned char b[3] = {65, 65, 65}; ft_memset(b, 0x1ff, 2); printf("%u %u %u\\n", b[0], b[1], b[2]); }
\treturn (0);
}`,
  ft_bzero: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { unsigned char b[4] = {'A','B','C','D'}; ft_bzero(b, 3); printf("%d %d %d %d\\n", b[0], b[1], b[2], b[3]); }
\telse { unsigned char b[2] = {42, 42}; ft_bzero(b, 0); printf("%d\\n", b[0]); }
\treturn (0);
}`,
  ft_memcpy: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { unsigned char s[4] = {'A', 0, 'B', 'C'}; unsigned char d[4] = {1,1,1,1}; ft_memcpy(d, s, 4); printf("%d %d %d %d\\n", d[0], d[1], d[2], d[3]); }
\telse if (c == 2) { char d[8] = "xyz"; void *r = ft_memcpy(d, "abc", 0); printf("%d %s\\n", r == d, d); }
\telse { void *r = ft_memcpy(NULL, NULL, 3); printf("%d\\n", r == NULL); }
\treturn (0);
}`,
  ft_memmove: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char b[10] = "ABCxy"; ft_memmove(b + 2, b, 3); b[5] = 0; printf("%s\\n", b); }
\telse if (c == 2) { char b[10] = "abCDE"; ft_memmove(b, b + 2, 3); printf("%s\\n", b); }
\telse { unsigned char s[3] = {'X', 0, 'Y'}; unsigned char d[3] = {0,9,0}; ft_memmove(d, s, 3); printf("%d %d %d\\n", d[0], d[1], d[2]); }
\treturn (0);
}`,
  ft_memchr: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tchar b[6] = {'A', 0, 'B', 'Z', 'C', 0};
\tif (c == 1) { char *p = ft_memchr(b, 'Z', 5); printf("%ld\\n", p ? (long)(p - b) : -1L); }
\telse if (c == 2) { char *p = ft_memchr(b, 'Z', 3); printf("%s\\n", p ? "FOUND" : "NULL"); }
\telse { char *p = ft_memchr("abc", 256 + 'b', 3); printf("%ld\\n", p ? (long)(p - "abc") : -1L); }
\treturn (0);
}`,
  ft_memcmp: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char a[4] = {'a',0,'b',0}; char b[4] = {'a',0,'c',0}; int r = ft_memcmp(a, b, 3); printf("%d\\n", r < 0 ? -1 : (r > 0 ? 1 : 0)); }
\telse if (c == 2) printf("%d %d\\n", ft_memcmp("abX", "abY", 0), ft_memcmp("abX", "abY", 2));
\telse { unsigned char x[1] = {0x80}; unsigned char y[1] = {0x00}; printf("%d\\n", ft_memcmp(x, y, 1) > 0 ? 1 : 0); }
\treturn (0);
}`,
  ft_strlen: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%zu\\n", ft_strlen("libft"));
\telse if (c == 2) printf("%zu\\n", ft_strlen(""));
\telse printf("%zu\\n", ft_strlen(" 42  ab!"));
\treturn (0);
}`,
  ft_strlcpy: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char d[16] = "xxx"; size_t r = ft_strlcpy(d, "42lib", 10); printf("%zu %s\\n", r, d); }
\telse if (c == 2) { char d[16] = "xxxxxxxx"; size_t r = ft_strlcpy(d, "42lib", 4); printf("%zu %s\\n", r, d); }
\telse { char d[8] = "XYZ"; size_t r = ft_strlcpy(d, "42lib", 0); printf("%zu %s\\n", r, d); }
\treturn (0);
}`,
  ft_strlcat: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char d[16] = "hi"; size_t r = ft_strlcat(d, "42!", 10); printf("%zu %s\\n", r, d); }
\telse if (c == 2) { char d[16] = "hi"; size_t r = ft_strlcat(d, "42!", 4); printf("%zu %s\\n", r, d); }
\telse { char d[16] = "hi"; size_t r = ft_strlcat(d, "42!", 1); printf("%zu %s\\n", r, d); }
\treturn (0);
}`,
  ft_strchr: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tconst char *s = "banana";
\tif (c == 1) { char *p = ft_strchr(s, 'a'); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\telse if (c == 2) { char *p = ft_strchr(s, '\\0'); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\telse { char *p = ft_strchr(s, 'z'); printf("%s\\n", p ? "FOUND" : "NULL"); }
\treturn (0);
}`,
  ft_strrchr: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tconst char *s = "banana";
\tif (c == 1) { char *p = ft_strrchr(s, 'a'); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\telse if (c == 2) { char *p = ft_strrchr(s, '\\0'); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\telse { char *p = ft_strrchr(s, 'z'); printf("%s\\n", p ? "FOUND" : "NULL"); }
\treturn (0);
}`,
  ft_strncmp: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d\\n", ft_strncmp("abc", "abd", 2));
\telse if (c == 2) { int r = ft_strncmp("abc", "abd", 3); printf("%d\\n", r < 0 ? -1 : (r > 0 ? 1 : 0)); }
\telse printf("%d %d\\n", ft_strncmp("abc", "xyz", 0), ft_strncmp("ab", "a", 5) > 0 ? 1 : 0);
\treturn (0);
}`,
  ft_strnstr: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tconst char *s = "foobaz";
\tif (c == 1) { char *p = ft_strnstr(s, "baz", 6); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\telse if (c == 2) { char *p = ft_strnstr(s, "baz", 5); printf("%s\\n", p ? "FOUND" : "NULL"); }
\telse { char *p = ft_strnstr(s, "", 0); printf("%ld\\n", p ? (long)(p - s) : -1L); }
\treturn (0);
}`,
  ft_atoi: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) printf("%d\\n", ft_atoi("  \\t\\n-42abc"));
\telse if (c == 2) printf("%d\\n", ft_atoi("--42") + ft_atoi("+-10"));
\telse printf("%d %d %d\\n", ft_atoi("-2147483648"), ft_atoi("0"), ft_atoi("+2147483647"));
\treturn (0);
}`,
  ft_calloc: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tunsigned char *p = (unsigned char *)ft_calloc(5, 1);
\t\tprintf("%d %d %d %d %d\\n", p[0], p[1], p[2], p[3], p[4]);
\t\tfree(p);
\t} else {
\t\tvoid *p = ft_calloc(0, 4);
\t\tprintf("%d\\n", 1);
\t\tfree(p);
\t}
\treturn (0);
}`,
  ft_strdup: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tconst char *orig = "hola";
\t\tchar *dup = ft_strdup(orig);
\t\tprintf("%s %d\\n", dup, dup != orig);
\t\tfree(dup);
\t} else {
\t\tchar *dup = ft_strdup("");
\t\tprintf("%zu\\n", strlen(dup));
\t\tfree(dup);
\t}
\treturn (0);
}`,
  ft_substr: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tchar *r;
\tif (c == 1) { r = ft_substr("42libft", 2, 3); printf("%s\\n", r); free(r); }
\telse if (c == 2) { r = ft_substr("42libft", 5, 100); printf("%s\\n", r); free(r); }
\telse { r = ft_substr("42libft", 20, 5); printf("%zu\\n", strlen(r)); free(r); }
\treturn (0);
}`,
  ft_strjoin: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tchar *r;
\tif (c == 1) { r = ft_strjoin("42", "libft"); printf("%s\\n", r); free(r); }
\telse {
\t\tchar *a = ft_strjoin("", "abc");
\t\tchar *b = ft_strjoin("abc", "");
\t\tchar *z = ft_strjoin("", "");
\t\tprintf("%s %s %s\\n", a, b, z);
\t\tfree(a); free(b); free(z);
\t}
\treturn (0);
}`,
  ft_strtrim: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { char *r = ft_strtrim("--a-b--", "-"); printf("%s\\n", r); free(r); }
\telse if (c == 2) {
\t\tchar *a = ft_strtrim("---", "-");
\t\tchar *b = ft_strtrim("", "-");
\t\tprintf("%zu %zu\\n", strlen(a), strlen(b));
\t\tfree(a); free(b);
\t} else { char *r = ft_strtrim(" \\t\\nhola\\n ", " \\t\\n"); printf("%s\\n", r); free(r); }
\treturn (0);
}`,
  ft_split: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tchar **sp;
\tint i = 0;
\tif (c == 1) {
\t\tsp = ft_split(",42,,ok,fin,", ',');
\t\twhile (sp[i]) { printf("%s|", sp[i]); free(sp[i]); i++; }
\t\tprintf("NULL\\n"); free(sp);
\t} else if (c == 2) {
\t\tchar **a = ft_split(",,,", ',');
\t\tchar **b = ft_split("", ',');
\t\tprintf("%d %d\\n", a[0] != NULL, b[0] != NULL);
\t\tfree(a); free(b);
\t} else {
\t\tsp = ft_split("hola", ',');
\t\twhile (sp[i]) { printf("%s|", sp[i]); free(sp[i]); i++; }
\t\tprintf("NULL\\n"); free(sp);
\t}
\treturn (0);
}`,
  ft_itoa: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tchar *a = ft_itoa(0); char *b = ft_itoa(-42); char *d = ft_itoa(12345);
\t\tprintf("%s %s %s\\n", a, b, d);
\t\tfree(a); free(b); free(d);
\t} else {
\t\tchar *mn = ft_itoa(INT_MIN); char *mx = ft_itoa(INT_MAX);
\t\tprintf("%s %s\\n", mn, mx);
\t\tfree(mn); free(mx);
\t}
\treturn (0);
}`,
  ft_strmapi: `static char\tf_even_up(unsigned int i, char c)
{
\tif (i % 2 == 0 && c >= 'a' && c <= 'z')
\t\treturn (c - 32);
\treturn (c);
}
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tchar src[] = "abcd";
\t\tchar *r = ft_strmapi(src, f_even_up);
\t\tprintf("%s|%s\\n", r, src);
\t\tfree(r);
\t} else {
\t\tchar *r = ft_strmapi("", f_even_up);
\t\tprintf("%zu\\n", strlen(r));
\t\tfree(r);
\t}
\treturn (0);
}`,
  ft_striteri: `static void\tf_iter_up(unsigned int i, char *c)
{
\tif (i % 2 == 0 && *c >= 'a' && *c <= 'z')
\t\t*c -= 32;
}
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tchar src[] = "abcd";
\t\tft_striteri(src, f_iter_up);
\t\tprintf("%s\\n", src);
\t} else {
\t\tft_striteri(NULL, f_iter_up);
\t\tprintf("ok\\n");
\t}
\treturn (0);
}`,
  ft_putchar_fd: `int main(void) {
\tft_putchar_fd('Z', 1);
\treturn (0);
}`,
  ft_putstr_fd: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) ft_putstr_fd("42libft", 1);
\telse { ft_putstr_fd(NULL, 1); ft_putstr_fd("ok", 1); }
\treturn (0);
}`,
  ft_putendl_fd: `int main(void) {
\tft_putendl_fd("42libft", 1);
\treturn (0);
}`,
  ft_putnbr_fd: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { ft_putnbr_fd(-42, 1); write(1, " ", 1); ft_putnbr_fd(0, 1); write(1, " ", 1); ft_putnbr_fd(987, 1); }
\telse { ft_putnbr_fd(INT_MIN, 1); write(1, " ", 1); ft_putnbr_fd(INT_MAX, 1); }
\treturn (0);
}`,
  ft_lstnew: `int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) { t_list *n = ft_lstnew("hola"); printf("%s %d\\n", (char *)n->content, n->next == NULL); free(n); }
\telse { t_list *n = ft_lstnew(NULL); printf("%d %d\\n", n->content == NULL, n->next == NULL); free(n); }
\treturn (0);
}`,
  ft_lstadd_front: `static t_list *mk(void *v) { t_list *n = malloc(sizeof(t_list)); n->content = v; n->next = NULL; return n; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *a = mk("A"); a->next = mk("B"); t_list *nw = mk("new");
\t\tft_lstadd_front(&a, nw);
\t\tprintf("%s %s %s\\n", (char *)a->content, (char *)a->next->content, (char *)a->next->next->content);
\t\tfree(a->next->next); free(a->next); free(a);
\t} else {
\t\tt_list *h = NULL; t_list *nw = mk("solo");
\t\tft_lstadd_front(&h, nw);
\t\tprintf("%s\\n", (char *)h->content);
\t\tfree(h);
\t}
\treturn (0);
}`,
  ft_lstsize: `static t_list *mk(void *v) { t_list *n = malloc(sizeof(t_list)); n->content = v; n->next = NULL; return n; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *a = mk("A"); a->next = mk("B"); a->next->next = mk("C");
\t\tprintf("%d\\n", ft_lstsize(a));
\t\tfree(a->next->next); free(a->next); free(a);
\t} else { printf("%d\\n", ft_lstsize(NULL)); }
\treturn (0);
}`,
  ft_lstlast: `static t_list *mk(void *v) { t_list *n = malloc(sizeof(t_list)); n->content = v; n->next = NULL; return n; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *a = mk("A"); a->next = mk("B"); a->next->next = mk("C");
\t\tprintf("%s\\n", (char *)ft_lstlast(a)->content);
\t\tfree(a->next->next); free(a->next); free(a);
\t} else { printf("%s\\n", ft_lstlast(NULL) ? "NONULL" : "NULL"); }
\treturn (0);
}`,
  ft_lstadd_back: `static t_list *mk(void *v) { t_list *n = malloc(sizeof(t_list)); n->content = v; n->next = NULL; return n; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *a = mk("A"); a->next = mk("B");
\t\tft_lstadd_back(&a, mk("C"));
\t\tprintf("%s %s %s\\n", (char *)a->content, (char *)a->next->content, (char *)a->next->next->content);
\t\tfree(a->next->next); free(a->next); free(a);
\t} else {
\t\tt_list *h = NULL;
\t\tft_lstadd_back(&h, mk("A"));
\t\tprintf("%s\\n", (char *)h->content);
\t\tfree(h);
\t}
\treturn (0);
}`,
  ft_lstdelone: `static int g_del = 0;
static void del_mark(void *p) { free(p); g_del = 1; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *n = malloc(sizeof(t_list));
\t\tn->content = strdup("hola"); n->next = NULL;
\t\tft_lstdelone(n, del_mark);
\t\tprintf("%s\\n", g_del ? "freed" : "fail");
\t} else {
\t\tft_lstdelone(NULL, del_mark);
\t\tprintf("ok\\n");
\t}
\treturn (0);
}`,
  ft_lstclear: `static int g_cnt = 0;
static void del_cnt(void *p) { free(p); g_cnt++; }
static t_list *mk(const char *s) { t_list *n = malloc(sizeof(t_list)); n->content = strdup(s); n->next = NULL; return n; }
int main(void) {
\tt_list *a = mk("1"); a->next = mk("2"); a->next->next = mk("3");
\tft_lstclear(&a, del_cnt);
\tprintf("%d %d\\n", g_cnt, a == NULL);
\treturn (0);
}`,
  ft_lstiter: `static void up_str(void *p) { char *s = (char *)p; if (*s >= 'a' && *s <= 'z') *s -= 32; }
static t_list *mk(const char *s) { t_list *n = malloc(sizeof(t_list)); n->content = strdup(s); n->next = NULL; return n; }
int main(void) {
\tt_list *a = mk("a"); a->next = mk("b"); a->next->next = mk("c");
\tft_lstiter(a, up_str);
\tprintf("%s %s %s\\n", (char *)a->content, (char *)a->next->content, (char *)a->next->next->content);
\tfree(a->next->next->content); free(a->next->next);
\tfree(a->next->content); free(a->next);
\tfree(a->content); free(a);
\treturn (0);
}`,
  ft_lstmap: `static void *up_dup(void *p) { char *s = strdup((char *)p); if (*s >= 'a' && *s <= 'z') *s -= 32; return s; }
static void del_p(void *p) { free(p); }
static t_list *mk(const char *s) { t_list *n = malloc(sizeof(t_list)); n->content = strdup(s); n->next = NULL; return n; }
int main(int argc, char **argv) {
\tint c = argc > 1 ? atoi(argv[1]) : 1;
\tif (c == 1) {
\t\tt_list *a = mk("a"); a->next = mk("b"); a->next->next = mk("c");
\t\tt_list *m = ft_lstmap(a, up_dup, del_p);
\t\tprintf("%s %s %s|%s %s %s\\n",
\t\t\t(char *)m->content, (char *)m->next->content, (char *)m->next->next->content,
\t\t\t(char *)a->content, (char *)a->next->content, (char *)a->next->next->content);
\t\tft_lstclear(&m, del_p);
\t\tft_lstclear(&a, del_p);
\t} else {
\t\tprintf("%s\\n", ft_lstmap(NULL, up_dup, del_p) ? "NONULL" : "NULL");
\t}
\treturn (0);
}`,
}

function stripLibftInclude(code) {
  return String(code || '').replace(/^\s*#\s*include\s*"libft\.h"\s*$/gm, '')
}

function tieneDefinicion(code, fn) {
  const re = new RegExp(`\\b${fn}\\s*\\([^;]*\\)\\s*\\n?\\s*\\{`)
  return re.test(code)
}

export function buildLibftUnit(id, userCode) {
  const cleanUser = stripLibftInclude(userCode)
  const deps = DEPS[id] || []
  const helpers = deps
    .filter((dep) => dep !== id && STATIC_HELPERS[dep] && !tieneDefinicion(cleanUser, dep))
    .map((dep) => STATIC_HELPERS[dep])
    .join('\n\n')
  const main = MAINS[id] || 'int main(void) { return (0); }'

  return [LIBFT_HEADER, helpers, cleanUser, main].filter(Boolean).join('\n\n')
}

export function skeletonLibftDe(ficha) {
  if (!ficha) return ''
  const sig = ficha.prototipo.replace(/;$/, '')
  return `#include "libft.h"\n\n${sig}\n{\n\t\n}\n`
}
