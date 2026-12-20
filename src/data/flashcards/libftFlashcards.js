// Flashcards técnicas de 42 Libft — Cobertura completa de las 43 funciones
// (23 Parte 1 Libc + 11 Parte 2 Adicionales + 9 Bonus Listas t_list).

export const LIBFT_FLASHCARDS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // PARTE 1: CARACTERES (ctype.h) — 7 funciones
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'libft-ft_isalpha-rangos',
    exerciseId: 'ft_isalpha',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_isalpha: Rangos ASCII y firma `int`',
    pregunta: '¿Por qué `ft_isalpha(int c)` recibe `int` en lugar de `char` y qué rangos exactos comprueba?',
    pista: 'Las funciones `<ctype.h>` deben admitir `EOF` (-1) además de `0..255`.',
    codigoReto: `int ft_isalpha(int c) {
    return (???);
}`,
    respuesta: 'Recibe `int` para aceptar tanto cualquier `unsigned char` como `EOF` (-1). Comprueba `(c >= \'a\' && c <= \'z\') || (c >= \'A\' && c <= \'Z\')` devolviendo distinto de 0 (1) o 0.',
    codigoSolucion: `int\tft_isalpha(int c)
{
\treturn ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));
}`,
    porQue: 'Entre `\'Z\'` (90) y `\'a\'` (97) hay 6 símbolos (`[ \\ ] ^ _ \``); comprobar dos rangos separados evita falsos positivos.',
    trampaMoulinette: 'Comprobar `c >= \'A\' && c <= \'z\'` incluyendo el guion bajo y corchetes.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_isdigit-rango',
    exerciseId: 'ft_isdigit',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_isdigit: Carácter `\'0\'..\'9\'` vs entero `0..9`',
    pregunta: '¿Qué diferencia crítica existe entre `c >= \'0\' && c <= \'9\'` y `c >= 0 && c <= 9` en `ft_isdigit`?',
    pista: 'En ASCII, el dígito `\'0\'` tiene valor numérico 48, no 0.',
    codigoReto: `int ft_isdigit(int c) {
    return (c >= '0' && c <= '9'); // 48..57 en ASCII
}`,
    respuesta: '`0..9` son caracteres de control ASCII (NUL, BEL, TAB...), mientras que `\'0\'..\'9\'` son los códigos 48..57 que representan los dígitos imprimibles.',
    codigoSolucion: `int\tft_isdigit(int c)
{
\treturn (c >= '0' && c <= '9');
}`,
    porQue: 'Los literales con comillas simples representan el código ASCII del carácter.',
    trampaMoulinette: 'Comprobar `c >= 0 && c <= 9` sin comillas simples.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_isalnum-composicion',
    exerciseId: 'ft_isalnum',
    bloque: 'libft',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Libft · ft_isalnum: Composición limpia con `ft_isalpha` y `ft_isdigit`',
    pregunta: '¿Cómo implementar `ft_isalnum(int c)` reutilizando tus funciones anteriores sin repetir lógica?',
    pista: 'Un carácter es alfanumérico si es letra O dígito.',
    codigoReto: `int ft_isalnum(int c) {
    return (???);
}`,
    respuesta: '`return (ft_isalpha(c) || ft_isdigit(c));`. En C el operador `||` devuelve exactamente `1` o `0`.',
    codigoSolucion: `int\tft_isalnum(int c)
{
\treturn (ft_isalpha(c) || ft_isdigit(c));
}`,
    porQue: 'Reutilizar `ft_isalpha` y `ft_isdigit` mantiene la librería modular y con un único punto de verdad.',
    trampaMoulinette: 'Incluir `\'_\'` como alfanumérico (el guion bajo NO es alfanumérico según `isalnum`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_isascii-limites',
    exerciseId: 'ft_isascii',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_isascii: Rango exacto de 7 bits (0..127)',
    pregunta: '¿Qué valores exactos considera válidos `ft_isascii(int c)` y qué ocurre con `128` o `-1`?',
    pista: 'ASCII estándar es un código de 7 bits: `0x00` a `0x7F`.',
    codigoReto: `ft_isascii(0)   // -> 1
ft_isascii(127) // -> 1
ft_isascii(128) // -> ???
ft_isascii(-1)  // -> ???`,
    respuesta: 'Devuelve `1` solo para `c >= 0 && c <= 127` (0 y 127 incluidos). Para `128` (ASCII extendido) o `-1` (`EOF`), devuelve `0`.',
    codigoSolucion: `int\tft_isascii(int c)
{
\treturn (c >= 0 && c <= 127);
}`,
    porQue: 'Los 128 valores `0..127` corresponden exactamente a `(c & ~0x7F) == 0`.',
    trampaMoulinette: 'Aceptar hasta `255` (eso es 8 bits / Latin-1, no ASCII) o excluir `0` o `127`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_isprint-limites',
    exerciseId: 'ft_isprint',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_isprint: Del espacio (32) a `\'~\'` (126)',
    pregunta: '¿El espacio `\' \'` (32) y `DEL` (127) son imprimibles según `ft_isprint(int c)`?',
    pista: '`\' \'` (32) SÍ es imprimible; `0..31` (incluyendo `\\t`, `\\n`) y `127` (DEL) NO lo son.',
    codigoReto: `int ft_isprint(int c) {
    return (c >= ??? && c <= ???);
}`,
    respuesta: 'Sí para `32` (`\' \'`) y NO para `127` (`DEL`). El rango exacto es `c >= 32 && c <= 126` (`\' \'` hasta `\'~\'`).',
    codigoSolucion: `int\tft_isprint(int c)
{
\treturn (c >= 32 && c <= 126);
}`,
    porQue: 'Los códigos `0..31` son caracteres de control (como `\\n = 10`, `\\t = 9`) y `127` es `DEL`.',
    trampaMoulinette: 'Empezar en `33` (excluyendo el espacio `\' \'`) o incluir `127` (`DEL`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_toupper-retorno',
    exerciseId: 'ft_toupper',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_toupper: Transformar solo `a..z` y devolver `c` intacto el resto',
    pregunta: '¿Qué debe devolver `ft_toupper(int c)` cuando recibe una mayúscula, un dígito o `EOF` (-1)?',
    pista: 'Nunca devuelvas `0`: devuelve siempre `c` sin modificar si no es minúscula.',
    codigoReto: `int ft_toupper(int c) {
    if (c >= 'a' && c <= 'z')
        return (c - 32);
    return (???);
}`,
    respuesta: 'Si `c` está en `\'a\'..\'z\'`, devuelve `c - 32`. Para cualquier otro valor (mayúsculas, símbolos, `EOF`), devuelve `c` exactamente igual.',
    codigoSolucion: `int\tft_toupper(int c)
{
\tif (c >= 'a' && c <= 'z')
\t\treturn (c - 32);
\treturn (c);
}`,
    porQue: 'La libc define `toupper` como la función identidad fuera del rango de minúsculas.',
    trampaMoulinette: 'Sumar 32 en vez de restar 32, o devolver `0` cuando no es letra.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_tolower-retorno',
    exerciseId: 'ft_tolower',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_tolower: Sumar 32 solo en `A..Z`',
    pregunta: '¿Cuál es la implementación exacta de `ft_tolower(int c)`?',
    pista: 'Comprueba `c >= \'A\' && c <= \'Z\'` y suma 32; en otro caso devuelve `c`.',
    codigoReto: `int ft_tolower(int c) {
    if (c >= 'A' && c <= 'Z')
        return (???);
    return (c);
}`,
    respuesta: 'Devuelve `c + 32` si `c >= \'A\' && c <= \'Z\'`, y `c` sin cambios para cualquier otro valor.',
    codigoSolucion: `int\tft_tolower(int c)
{
\tif (c >= 'A' && c <= 'Z')
\t\treturn (c + 32);
\treturn (c);
}`,
    porQue: 'En ASCII `\'A\'` es 65 y `\'a\'` es 97 (`65 + 32 = 97`).',
    trampaMoulinette: 'Modificar caracteres fuera de `A..Z` o restar 32.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PARTE 1: MEMORIA CRUDA (mem*) — 6 funciones (8 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'libft-ft_memset-byte',
    exerciseId: 'ft_memset',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_memset: Por qué castear `void *` a `unsigned char *`',
    pregunta: '¿Por qué no puedes desreferenciar `void *s` directamente en `ft_memset` y por qué `c` se convierte a `(unsigned char)c`?',
    pista: '`void *` no tiene tamaño de elemento; `memset` escribe bytes individuales.',
    codigoReto: `void *ft_memset(void *s, int c, size_t n) {
    unsigned char *p = (unsigned char *)s;
    while (n--)
        *p++ = (unsigned char)c;
    return (???);
}`,
    respuesta: 'En C estándar no se puede desreferenciar ni incrementar un `void *`. Se castea a `unsigned char *p` para avanzar byte a byte, se escribe `(unsigned char)c` en cada byte, y se retorna el puntero original `s` (NO `p`, que avanzó hasta el final).',
    codigoSolucion: `void\t*ft_memset(void *s, int c, size_t n)
{
\tunsigned char\t*p = (unsigned char *)s;

\twhile (n--)
\t\t*p++ = (unsigned char)c;
\treturn (s);
}`,
    porQue: 'Devolver `s` permite encadenar llamadas igual que la `memset` de libc.',
    trampaMoulinette: 'Devolver `p` (ya movido al final del bloque) o detenerse al encontrar un `\'\\0\'` (`memset` ignora nulos y siempre escribe exactamente `n` bytes).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_bzero-memset',
    exerciseId: 'ft_bzero',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_bzero: Poner a cero exactamente `n` bytes',
    pregunta: '¿Cómo implementar `ft_bzero(void *s, size_t n)` en una línea reutilizando `ft_memset`?',
    pista: '`bzero(s, n)` equivale exactamente a rellenar `n` bytes con `0`.',
    codigoReto: `void ft_bzero(void *s, size_t n) {
    ???;
}`,
    respuesta: '`ft_memset(s, 0, n);`. Pone a `0x00` los primeros `n` bytes sin devolver nada (`void`). Si `n == 0`, no toca memoria.',
    codigoSolucion: `void\tft_bzero(void *s, size_t n)
{
\tft_memset(s, 0, n);
}`,
    porQue: 'Delegar en `ft_memset` evita duplicar código y hereda el manejo seguro de `n == 0`.',
    trampaMoulinette: 'Poner el carácter `\'0\'` (ASCII 48 = 0x30) en vez del entero `0` (`0x00`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_memcpy-null',
    exerciseId: 'ft_memcpy',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_memcpy: Copia byte a byte y caso `dest == NULL && src == NULL`',
    pregunta: '¿Qué comprobación de seguridad conviene hacer en `ft_memcpy(void *dest, const void *src, size_t n)` antes del bucle?',
    pista: 'Si `!dest && !src`, devolver `NULL` evita Segfault cuando ambos son nulos (test clásico de Francinette/War Machine).',
    codigoReto: `void *ft_memcpy(void *dest, const void *src, size_t n) {
    if (!dest && !src)
        return (NULL);
    // copiar n bytes como unsigned char *
}`,
    respuesta: 'Si `!dest && !src` devuelve `NULL` (y si `n == 0`, el bucle no toca memoria). Luego castea a `unsigned char *` y `const unsigned char *`, copia `n` bytes y devuelve `dest`.',
    codigoSolucion: `void\t*ft_memcpy(void *dest, const void *src, size_t n)
{
\tunsigned char\t\t*d;
\tconst unsigned char\t*s;
\tsize_t\t\t\t\ti = 0;

\tif (!dest && !src)
\t\treturn (NULL);
\td = (unsigned char *)dest;
\ts = (const unsigned char *)src;
\twhile (i < n)
\t{
\t\td[i] = s[i];
\t\ti++;
\t}
\treturn (dest);
}`,
    porQue: 'Si solo UNO de los punteros es `NULL` con `n > 0`, la libc original sí hace Segfault; proteger `!dest && !src` coincide con el comportamiento esperado por los testers de 42.',
    trampaMoulinette: 'Detenerse al ver un byte `0` (`\'\\0\'`) como si fuera `strcpy`, corrompiendo structs o arrays de enteros.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_memmove-solapamiento',
    exerciseId: 'ft_memmove',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_memmove: Por qué copiar hacia atrás cuando `dest > src`',
    pregunta: 'Si `dest` y `src` se solapan en memoria con `dest > src`, ¿por qué `memcpy` corrompe los datos y cómo lo resuelve `ft_memmove`?',
    pista: 'Al copiar de izquierda a derecha, sobrescribes los bytes de `src` antes de llegar a leerlos.',
    codigoReto: `// Buffer: "ABCDEF", src = buf + 0, dest = buf + 2, n = 4
// Copia adelante -> "ABABAB" (¡corrupto!)
// Copia atrás    -> "ABABCD" (✓)`,
    respuesta: 'Cuando `dest > src` (zona solapada a la derecha), `ft_memmove` copia de ATRÁS hacia delante (`while (n--) d[n] = s[n];`). Cuando `dest < src`, copia hacia delante (`0 .. n-1`). Así nunca pisas bytes de `src` sin leer.',
    codigoSolucion: `void\t*ft_memmove(void *dest, const void *src, size_t n)
{
\tunsigned char\t\t*d = (unsigned char *)dest;
\tconst unsigned char\t*s = (const unsigned char *)src;

\tif (!dest && !src)
\t\treturn (NULL);
\tif (d > s)
\t{
\t\twhile (n--)
\t\t\td[n] = s[n];
\t}
\telse
\t\tft_memcpy(dest, src, n);
\treturn (dest);
}`,
    porQue: 'Elegir la dirección de copia resuelve cualquier solapamiento en O(1) de memoria auxiliar sin usar `malloc`.',
    trampaMoulinette: 'Invertir la condición (`d < s` hacia atrás) o usar `malloc` (prohibido en `ft_memmove`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_memchr-nulo',
    exerciseId: 'ft_memchr',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_memchr: Buscar byte crudo sin detenerse en `\\0`',
    pregunta: '¿Qué dos diferencias clave separan `ft_memchr(const void *s, int c, size_t n)` de `ft_strchr`?',
    pista: '1) Límite estricto `n` bytes, 2) NO se detiene al encontrar `\'\\0\'`.',
    codigoReto: `// buf = {'a', '\\0', 'b'}, n = 3, c = 'b'
// ft_strchr -> NULL
// ft_memchr -> ???`,
    respuesta: '`ft_memchr` compara cada byte como `(unsigned char)` durante exactamente `n` bytes, sin detenerse en `\'\\0\'`. En `{\'a\', \'\\0\', \'b\'}` con `n = 3` y `c = \'b\'`, devuelve `&buf[2]`.',
    codigoSolucion: `void\t*ft_memchr(const void *s, int c, size_t n)
{
\tconst unsigned char\t*p = (const unsigned char *)s;
\tsize_t\t\t\t\ti = 0;

\twhile (i < n)
\t{
\t\tif (p[i] == (unsigned char)c)
\t\t\treturn ((void *)&p[i]);
\t\ti++;
\t}
\treturn (NULL);
}`,
    porQue: 'Sirve para buscar bytes en datos binarios arbitrarios que pueden contener ceros intermedios.',
    trampaMoulinette: 'No castear `c` a `(unsigned char)c` (si te pasan `c = 256 + \'a\'`, debe coincidir con `\'a\'`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_memcmp-diferencia',
    exerciseId: 'ft_memcmp',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_memcmp: Comparación binaria exacta hasta `n` bytes',
    pregunta: '¿Qué devuelve `ft_memcmp(s1, s2, 0)` y cómo difiere de `ft_strncmp` ante un `\'\\0\'` intermedio?',
    pista: 'Si `n == 0` siempre devuelve `0`. Y `memcmp` sigue comparando tras `\'\\0\'`.',
    codigoReto: `// s1 = "a\\0b", s2 = "a\\0c", n = 3
// ft_strncmp -> 0 (para en '\\0')
// ft_memcmp  -> ???`,
    respuesta: 'Si `n == 0`, devuelve `0`. Con `"a\\0b"` y `"a\\0c"` (`n = 3`), `ft_memcmp` NO para en `\'\\0\'`: llega al índice 2 y devuelve `(unsigned char)\'b\' - (unsigned char)\'c\' == -1`.',
    codigoSolucion: `int\tft_memcmp(const void *s1, const void *s2, size_t n)
{
\tconst unsigned char\t*p1 = (const unsigned char *)s1;
\tconst unsigned char\t*p2 = (const unsigned char *)s2;
\tsize_t\t\t\t\ti = 0;

\twhile (i < n)
\t{
\t\tif (p1[i] != p2[i])
\t\t\treturn (p1[i] - p2[i]);
\t\ti++;
\t}
\treturn (0);
}`,
    porQue: 'Comparar `p1[i]` y `p2[i]` ya como `unsigned char` garantiza el signo correcto incluso para bytes `0x80..0xFF`.',
    trampaMoulinette: 'Añadir `&& p1[i]` en el `while`, rompiendo la comparación de buffers binarios con bytes cero.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PARTE 1: STRINGS & HEAP — 10 funciones (11 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'libft-ft_strlen-sizet',
    exerciseId: 'ft_strlen',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_strlen: Prototipo oficial con `size_t` y `const char *`',
    pregunta: '¿Qué cambia en la firma de `ft_strlen` de Libft respecto a la de Exam Rank 02?',
    pista: 'Observa el tipo de retorno y el calificador `const`.',
    codigoReto: `// Rank 02: int    ft_strlen(char *str);
// Libft:   ???    ft_strlen(??? s);`,
    respuesta: 'En Libft la firma estándar de `<string.h>` es `size_t ft_strlen(const char *s);`. Usar `size_t` evita desbordamiento en cadenas > 2 GB y `const` promete no modificar `s`.',
    codigoSolucion: `size_t\tft_strlen(const char *s)
{
\tsize_t\ti = 0;

\twhile (s[i])
\t\ti++;
\treturn (i);
}`,
    porQue: 'Todas las longitudes de memoria y strings en `<string.h>` usan `size_t` (definido en `<stddef.h>`).',
    trampaMoulinette: 'Devolver `int` en Libft, lo que genera mismatch de prototipo con `libft.h`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strlcpy-retorno',
    exerciseId: 'ft_strlcpy',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_strlcpy: Siempre retorna `strlen(src)` incluso si `size == 0`',
    pregunta: 'En `ft_strlcpy(char *dst, const char *src, size_t size)`, ¿cuántos caracteres copia como máximo y qué devuelve cuando `size == 0`?',
    pista: 'Reserva 1 byte para el `\'\\0\'` si `size > 0`, pero el retorno SIEMPRE es la longitud total que intentó crear.',
    codigoReto: `// src = "hello", size = 0 -> NO toca dst, devuelve ???
// src = "hello", size = 3 -> dst = "he\\0", devuelve ???`,
    respuesta: 'Si `size > 0`, copia como máximo `size - 1` bytes y siempre escribe `dst[i] = \'\\0\'`. Si `size == 0`, NO escribe en `dst`. En TODOS los casos devuelve `ft_strlen(src)` (5 en el ejemplo) para que el llamador detecte truncamiento (`ret >= size`).',
    codigoSolucion: `size_t\tft_strlcpy(char *dst, const char *src, size_t size)
{
\tsize_t\ti = 0;

\tif (size > 0)
\t{
\t\twhile (src[i] && i < size - 1)
\t\t{
\t\t\tdst[i] = src[i];
\t\t\ti++;
\t\t}
\t\tdst[i] = '\\0';
\t}
\treturn (ft_strlen(src));
}`,
    porQue: 'Devolver `strlen(src)` permite al llamador detectar truncamiento en un solo `if (ft_strlcpy(dst, src, sz) >= sz)`.',
    trampaMoulinette: 'Escribir `dst[0] = \'\\0\'` cuando `size == 0` (buffer overflow / Segfault) o devolver el número de bytes copiados en vez de `ft_strlen(src)`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strlcat-retorno',
    exerciseId: 'ft_strlcat',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_strlcat: El caso trampa `size <= dst_len`',
    pregunta: 'En `ft_strlcat(char *dst, const char *src, size_t size)`, ¿qué debe devolver cuando `size <= ft_strlen(dst)`?',
    pista: 'Si el buffer ya está lleno o `size` es menor que `dst_len`, NO concatena nada y devuelve `size + src_len`.',
    codigoReto: `// dst = "hello" (len 5), src = "world" (len 5), size = 3
// ¿Devuelve 5 + 5 = 10 o 3 + 5 = 8?`,
    respuesta: 'Devuelve `size + src_len` (`3 + 5 = 8`), NO `dst_len + src_len`. Solo cuando `size > dst_len` concatena hasta `size - 1`, cierra con `\'\\0\'` y devuelve `dst_len + src_len`.',
    codigoSolucion: `size_t\tft_strlcat(char *dst, const char *src, size_t size)
{
\tsize_t\tdlen = 0;
\tsize_t\tslen = ft_strlen(src);
\tsize_t\ti = 0;

\twhile (dlen < size && dst[dlen])
\t\tdlen++;
\tif (dlen == size)
\t\treturn (size + slen);
\twhile (src[i] && dlen + i + 1 < size)
\t{
\t\tdst[dlen + i] = src[i];
\t\ti++;
\t}
\tdst[dlen + i] = '\\0';
\treturn (dlen + slen);
}`,
    porQue: 'Medir `dst` acotado por `dlen < size` evita además leer más allá de `size` si `dst` no estuviera terminado en nulo dentro de `size`.',
    trampaMoulinette: 'Devolver `ft_strlen(dst) + ft_strlen(src)` cuando `size < ft_strlen(dst)` — es el fallo #1 en Francinette para `ft_strlcat`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strchr-nulo',
    exerciseId: 'ft_strchr',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_strchr: Buscar `\'\\0\'` y cast `(char)c` / `(unsigned char)c`',
    pregunta: '¿Qué debe devolver `ft_strchr("hola", \'\\0\')` y `ft_strchr("hola", \'a\' + 256)`?',
    pista: 'El terminador nulo forma parte de la cadena buscable, y `c` se trunca a byte (`unsigned char`).',
    codigoReto: `ft_strchr("hola", '\\0')     // -> puntero al '\\0' (s + 4), NO NULL!
ft_strchr("hola", 'a' + 256) // -> puntero a 'a' (s + 3)!`,
    respuesta: 'Si `c == \'\\0\'`, devuelve un puntero al terminador nulo al final de `s` (nunca `NULL`). Además debes comparar `(unsigned char)*s == (unsigned char)c` para truncar `c` a 8 bits.',
    codigoSolucion: `char\t*ft_strchr(const char *s, int c)
{
\tunsigned char\tuc = (unsigned char)c;

\twhile (*s)
\t{
\t\tif ((unsigned char)*s == uc)
\t\t\treturn ((char *)s);
\t\ts++;
\t}
\tif (uc == '\\0')
\t\treturn ((char *)s);
\treturn (NULL);
}`,
    porQue: 'El manual `man strchr` establece explícitamente que el terminador `\'\\0\'` se considera parte de la cadena.',
    trampaMoulinette: 'Olvidar comprobar `if (uc == \'\\0\') return ((char *)s);` tras el bucle o no truncar `c` a `unsigned char`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strrchr-ultima',
    exerciseId: 'ft_strrchr',
    bloque: 'libft',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Libft · ft_strrchr: Guardar la última aparición incluyendo `\'\\0\'`',
    pregunta: '¿Cuál es la forma más limpia de encontrar la ÚLTIMA ocurrencia de `c` en `s` sin recorrer hacia atrás con índices negativos?',
    pista: 'Mantén `const char *last = NULL;` y actualízalo cada vez que coincida, comprobando también el `\'\\0\'` al final.',
    codigoReto: `const char *last = NULL;
while (*s) {
    if ((unsigned char)*s == uc)
        last = s;
    s++;
}
if (uc == '\\0') return ((char *)s);
return ((char *)last);`,
    respuesta: 'Recorres toda la cadena de principio a fin guardando en `last` cada coincidencia. Si `uc == \'\\0\'`, devuelves `(char *)s` (al final); en otro caso devuelves `(char *)last`.',
    codigoSolucion: `char\t*ft_strrchr(const char *s, int c)
{
\tconst char\t\t*last = NULL;
\tunsigned char\tuc = (unsigned char)c;

\twhile (*s)
\t{
\t\tif ((unsigned char)*s == uc)
\t\t\tlast = s;
\t\ts++;
\t}
\tif (uc == '\\0')
\t\treturn ((char *)s);
\treturn ((char *)last);
}`,
    porQue: 'Evita calcular `strlen` aparte y evita bugs de underflow en bucles inversos con `size_t`.',
    trampaMoulinette: 'Parar en la primera coincidencia (como `strchr`) u olvidar el cast `(unsigned char)c`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strncmp-n0',
    exerciseId: 'ft_strncmp',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_strncmp: Límite `n`, `n == 0` y cast `(unsigned char)`',
    pregunta: '¿Qué debe devolver `ft_strncmp("abc", "xyz", 0)` y por qué no debes desreferenciar `s1[n]` al salir del bucle?',
    pista: 'Si `i == n`, ya se compararon los `n` bytes y son iguales: devuelve `0`.',
    codigoReto: `while (i < n && (s1[i] || s2[i])) {
    if (s1[i] != s2[i])
        return ((unsigned char)s1[i] - (unsigned char)s2[i]);
    i++;
}
return (0);`,
    respuesta: 'Si `n == 0`, el bucle no entra y devuelve `0`. Comparar dentro del bucle con `i < n` evita leer `s1[n]` fuera de rango cuando los primeros `n` bytes son idénticos.',
    codigoSolucion: `int\tft_strncmp(const char *s1, const char *s2, size_t n)
{
\tsize_t\ti = 0;

\twhile (i < n && (s1[i] || s2[i]))
\t{
\t\tif (s1[i] != s2[i])
\t\t\treturn ((unsigned char)s1[i] - (unsigned char)s2[i]);
\t\ti++;
\t}
\treturn (0);
}`,
    porQue: 'Si el `return` estuviera fuera del bucle usando `s1[i] - s2[i]`, cuando `i == n` compararías el carácter `n + 1` (rompiendo el contrato de `strncmp`).',
    trampaMoulinette: 'Hacer `return (s1[i] - s2[i])` tras salir porque `i == n`, comparando un byte de más.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strnstr-limite-len',
    exerciseId: 'ft_strnstr',
    bloque: 'libft',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Libft · ft_strnstr: Búsqueda acotada `i + j < len` y `little == ""`',
    pregunta: 'En `ft_strnstr(const char *big, const char *little, size_t len)`, ¿qué condición garantiza que toda la coincidencia cabe dentro de `len`?',
    pista: 'En el bucle interno `j` no basta con `big[i + j] == little[j]`: debes exigir `i + j < len`.',
    codigoReto: `if (!*little)
    return ((char *)big);
while (big[i] && i < len) {
    j = 0;
    while (little[j] && ??? && big[i + j] == little[j])
        j++;
    if (!little[j])
        return ((char *)&big[i]);
    i++;
}`,
    respuesta: 'Primero: si `little[0] == \'\\0\'`, devuelve `(char *)big` (incluso si `len == 0`). En el bucle interno exige `i + j < len && big[i + j] == little[j]`. Si llegas a `!little[j]`, la aguja completa cupo dentro de `len` y devuelves `(char *)&big[i]`.',
    codigoSolucion: `char\t*ft_strnstr(const char *big, const char *little, size_t len)
{
\tsize_t\ti = 0;
\tsize_t\tj;

\tif (!little[0])
\t\treturn ((char *)big);
\twhile (big[i] && i < len)
\t{
\t\tj = 0;
\t\twhile (little[j] && (i + j) < len && big[i + j] == little[j])
\t\t\tj++;
\t\tif (!little[j])
\t\t\treturn ((char *)&big[i]);
\t\ti++;
\t}
\treturn (NULL);
}`,
    porQue: 'Si la subcadena empieza en `i < len` pero termina más allá de `len`, `strnstr` debe devolver `NULL`.',
    trampaMoulinette: 'Comprobar `i < len` pero olvidar `(i + j) < len`, encontrando coincidencias que sobresalen del límite `len`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_atoi-libft',
    exerciseId: 'ft_atoi',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_atoi: Whitespaces 9..13, 32 y un único signo',
    pregunta: '¿Qué devuelve `ft_atoi(" \\t\\n\\v\\f\\r+42")` frente a `ft_atoi("++42")` en Libft?',
    pista: 'Todos los blancos de `isspace` se saltan, pero solo se permite UN signo opcional.',
    codigoReto: `ft_atoi(" \\t\\n\\v\\f\\r+42") // -> 42
ft_atoi("++42")            // -> ???`,
    respuesta: 'El primero devuelve `42` (los 6 blancos `9..13` y `32` se saltan y el único `+` se consume). `"++42"` devuelve `0` porque el segundo `+` no es un dígito.',
    codigoSolucion: `while (*nptr == ' ' || (*nptr >= 9 && *nptr <= 13))
\tnptr++;
if (*nptr == '-' || *nptr == '+')
{
\tif (*nptr == '-')
\t\tsign = -1;
\tnptr++;
}`,
    porQue: 'Imita fielmente el comportamiento de `atoi(3)` de la biblioteca estándar C.',
    trampaMoulinette: 'Usar `while` en vez de `if` para el signo, o solo saltar `\' \'` y `\'\\t\'` olvidando `\\n \\v \\f \\r`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_calloc-overflow',
    exerciseId: 'ft_calloc',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_calloc: Protección contra overflow de `nmemb * size`',
    pregunta: '¿Por qué `ft_calloc(size_t nmemb, size_t size)` debe comprobar overflow ANTES de llamar a `malloc(nmemb * size)`?',
    pista: 'Si `nmemb * size` desborda `size_t`, podría dar un número pequeño y reservar un buffer diminuto.',
    codigoReto: `if (size != 0 && nmemb > SIZE_MAX / size)
    return (NULL);`,
    respuesta: 'Si `nmemb` y `size` son muy grandes, su producto en `size_t` hace wrap-around a un valor pequeño, provocando heap overflow al usarlo. Comprueba `if (size != 0 && nmemb > (size_t)-1 / size) return (NULL);` antes de `malloc`, y luego inicializa a 0 con `ft_bzero`.',
    codigoSolucion: `void\t*ft_calloc(size_t nmemb, size_t size)
{
\tvoid\t*ptr;
\tsize_t\ttotal;

\tif (size != 0 && nmemb > ((size_t)-1) / size)
\t\treturn (NULL);
\ttotal = nmemb * size;
\tptr = malloc(total);
\tif (!ptr)
\t\treturn (NULL);
\tft_bzero(ptr, total);
\treturn (ptr);
}`,
    porQue: '`(size_t)-1` equivale a `SIZE_MAX` sin depender de `<stdint.h>`. Además `malloc(0)` devuelve un puntero único liberable con `free`, cumpliendo el estándar.',
    trampaMoulinette: 'No proteger el integer overflow de `nmemb * size` (test obligatorio en `libft-unit-test` y Francinette) o devolver `NULL` cuando `nmemb == 0` o `size == 0`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strdup-heap',
    exerciseId: 'ft_strdup',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_strdup: Reutilizar `ft_strlen` + `ft_memcpy` con `+ 1`',
    pregunta: '¿Cómo implementar `ft_strdup(const char *s)` de forma ultra compacta reutilizando tus utilidades de Libft?',
    pista: 'Calcula `len = ft_strlen(s)`, reserva `len + 1` bytes y copia `len + 1` bytes (incluye el `\'\\0\'`!).',
    codigoReto: `size_t len = ft_strlen(s);
char *dup = malloc(len + 1);
if (!dup) return (NULL);
ft_memcpy(dup, s, ???);`,
    respuesta: 'Al hacer `ft_memcpy(dup, s, len + 1);`, copias en un solo paso todos los caracteres Y el terminador `\'\\0\'` final.',
    codigoSolucion: `char\t*ft_strdup(const char *s)
{
\tsize_t\tlen = ft_strlen(s);
\tchar\t*dup = malloc(len + 1);

\tif (!dup)
\t\treturn (NULL);
\tft_memcpy(dup, s, len + 1);
\treturn (dup);
}`,
    porQue: 'Copiar `len + 1` bytes con `ft_memcpy` incluye el byte `0x00` final sin código extra.',
    trampaMoulinette: 'Pasar `len` a `ft_memcpy` olvidando cerrar `dup[len] = \'\\0\'`, o no validar `if (!dup)`.',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PARTE 2: ADICIONALES & FILE DESCRIPTORS — 11 funciones (12 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'libft-ft_substr-clamp',
    exerciseId: 'ft_substr',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_substr: Ajustar `len` y evitar sobre-reservar memoria',
    pregunta: 'En `ft_substr(char const *s, unsigned int start, size_t len)`, ¿qué dos casos extremos provocan Segfault o exceso de `malloc`?',
    pista: '1) `start >= ft_strlen(s)` -> devolver `ft_strdup("")`. 2) `len > slen - start` -> acotar `len = slen - start`.',
    codigoReto: `// s = "hola" (slen = 4), start = 2, len = 1000000000
// ¡NO hagas malloc(len + 1)! Reserva solo min(len, slen - start) + 1`,
    respuesta: 'Si `!s`, devuelve `NULL`. Si `start >= slen`, devuelve `ft_strdup("")`. Si `len > slen - start`, recorta `len = slen - start` antes del `malloc(len + 1)`. Así `ft_substr("hola", 2, SIZE_MAX)` reserva solo 3 bytes (`"la\\0"`).',
    codigoSolucion: `char\t*ft_substr(char const *s, unsigned int start, size_t len)
{
\tsize_t\tslen;
\tchar\t*sub;

\tif (!s)
\t\treturn (NULL);
\tslen = ft_strlen(s);
\tif (start >= slen)
\t\treturn (ft_strdup(""));
\tif (len > slen - start)
\t\tlen = slen - start;
\tsub = malloc(len + 1);
\tif (!sub)
\t\treturn (NULL);
\tft_memcpy(sub, s + start, len);
\tsub[len] = '\\0';
\treturn (sub);
}`,
    porQue: 'Muchos testers prueban `ft_substr("hola", 1, 42000)` o `SIZE_MAX` con límites de memoria estrictos para verificar que no desperdicias heap.',
    trampaMoulinette: 'Hacer `malloc(len + 1)` sin recortar `len` a `slen - start`, o leer `s[start]` cuando `start > slen`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strjoin-concat',
    exerciseId: 'ft_strjoin',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_strjoin: Concatenación limpia con `len1 + len2 + 1`',
    pregunta: '¿Cómo implementar `ft_strjoin(char const *s1, char const *s2)` validando `NULL` y copiando ambos bloques?',
    pista: 'Valida `if (!s1 || !s2) return (NULL);`, reserva `len1 + len2 + 1`, copia `s1` en `0` y `s2` en `res + len1`.',
    codigoReto: `char *res = malloc(len1 + len2 + 1);
ft_memcpy(res, s1, len1);
ft_memcpy(???, s2, len2 + 1);`,
    respuesta: 'Reserva `len1 + len2 + 1` bytes. Copia `len1` bytes de `s1` en `res` y `len2 + 1` bytes de `s2` (incluyendo su `\'\\0\'`) en `res + len1`.',
    codigoSolucion: `char\t*ft_strjoin(char const *s1, char const *s2)
{
\tsize_t\tl1;
\tsize_t\tl2;
\tchar\t*res;

\tif (!s1 || !s2)
\t\treturn (NULL);
\tl1 = ft_strlen(s1);
\tl2 = ft_strlen(s2);
\tres = malloc(l1 + l2 + 1);
\tif (!res)
\t\treturn (NULL);
\tft_memcpy(res, s1, l1);
\tft_memcpy(res + l1, s2, l2 + 1);
\treturn (res);
}`,
    porQue: 'Copiar `l2 + 1` en `res + l1` añade automáticamente el terminador nulo final.',
    trampaMoulinette: 'No validar `!s1 || !s2` o olvidar el `+ 1` para el `\'\\0\'`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strtrim-extremos',
    exerciseId: 'ft_strtrim',
    bloque: 'libft',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Libft · ft_strtrim: Recortar solo extremos con `start` y `end`',
    pregunta: '¿Cómo recortar caracteres de `set` al principio y al final de `s1` sin tocar los del medio ni fallar si TODOS los caracteres están en `set`?',
    pista: 'Avanza `start` mientras `s1[start]` esté en `set`; retrocede `end` mientras `end > start` y `s1[end - 1]` esté en `set`.',
    codigoReto: `// s1 = "xxx", set = "x" -> start == 3, end == 3 -> debe devolver "" (malloc(1))`,
    respuesta: 'Avanza `start` mientras `s1[start] && ft_strchr(set, s1[start])`. Inicializa `end = ft_strlen(s1)` y retrocede `while (end > start && ft_strchr(set, s1[end - 1])) end--;`. Luego usa `ft_substr(s1, start, end - start)`.',
    codigoSolucion: `char\t*ft_strtrim(char const *s1, char const *set)
{
\tsize_t\tstart = 0;
\tsize_t\tend;

\tif (!s1 || !set)
\t\treturn (NULL);
\twhile (s1[start] && ft_strchr(set, s1[start]))
\t\tstart++;
\tend = ft_strlen(s1);
\twhile (end > start && ft_strchr(set, s1[end - 1]))
\t\tend--;
\treturn (ft_substr(s1, start, end - start));
}`,
    porQue: 'Usar `end > start` con `s1[end - 1]` evita underflow en `size_t` cuando toda la cadena se recorta, y delegar en `ft_substr` maneja limpiamente el resultado `""`.',
    trampaMoulinette: 'Eliminar caracteres de `set` que están EN MEDIO de `s1` (solo se recortan inicio y fin) o hacer `end--` sin comprobar `end > start`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_split-rollback',
    exerciseId: 'ft_split',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_split: Rollback de memoria si `malloc` falla a mitad',
    pregunta: 'A diferencia del examen Rank 02, ¿qué exige Libft en `ft_split(char const *s, char c)` si falla el `malloc` de la palabra `k`?',
    pista: 'Debes liberar TODAS las palabras `0 .. k - 1` ya reservadas Y el array contenedor `res` antes de devolver `NULL`.',
    codigoReto: `res[i] = alloc_word(s, len);
if (!res[i])
    return (free_all(res, i)); // ¡Cero leaks ante fallo de malloc!`,
    respuesta: 'Si `malloc` falla en la palabra `i`, llama a un helper `free_all(res, i)` que hace `while (i > 0) free(res[--i]); free(res); return (NULL);`. Así cumples la política de 0 leaks incluso bajo inyección de fallos de `malloc`.',
    codigoSolucion: `static void\t*free_all(char **res, size_t count)
{
\twhile (count > 0)
\t\tfree(res[--count]);
\tfree(res);
\treturn (NULL);
}`,
    porQue: 'Los testers de Libft (`tripouille/libftTester`, Francinette --strict) simulan fallos de `malloc` en la enésima llamada y comprueban con Valgrind que no queda ni 1 byte fugado.',
    trampaMoulinette: 'Devolver `NULL` directamente sin liberar los `res[0..i-1]` ni `res`, o crashear si `s == NULL`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_itoa-long',
    exerciseId: 'ft_itoa',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_itoa: Rango completo de `int` (`INT_MIN`, `0`, `INT_MAX`)',
    pregunta: '¿Cuántos bytes como máximo (incluyendo `\'-\'` y `\'\\0\'`) ocupa el resultado de `ft_itoa(int n)` para un `int` de 32 bits?',
    pista: 'Cuenta los caracteres de `"-2147483648"` más el byte nulo.',
    codigoReto: `// "-2147483648" -> 1 signo + 10 dígitos + 1 '\\0' = ??? bytes`,
    respuesta: '12 bytes como máximo (11 caracteres visibles + `\'\\0\'`). Convertir `long num = n;` al inicio permite tratar `-2147483648` exactamente igual que cualquier otro negativo.',
    codigoSolucion: `long\tnum = n;
// si num < 0 -> num = -num cabe sin overflow en long de 64 bits`,
    porQue: 'Medir primero la longitud exacta `len` y reservar `malloc(len + 1)` evita desperdiciar memoria y llena los dígitos de derecha a izquierda.',
    trampaMoulinette: 'Reservar siempre 12 bytes fijos (desperdicia memoria y falla tests estrictos de tamaño) o olvidar el caso `0`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_strmapi-callback',
    exerciseId: 'ft_strmapi',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_strmapi: Crear copia transformada con `f(i, s[i])`',
    pregunta: '¿Qué diferencia a `ft_strmapi` de `ft_striteri` en cuanto a memoria y tipo del callback `f`?',
    pista: '`map` crea una cadena NUEVA con `malloc`; `iter` modifica la cadena original in-place.',
    codigoReto: `char *ft_strmapi(char const *s, char (*f)(unsigned int, char));
// Valida !s || !f, reserva len + 1, res[i] = f(i, s[i]), cierra '\\0'`,
    respuesta: '`ft_strmapi` NO modifica `s`: reserva una cadena nueva `res = malloc(ft_strlen(s) + 1)`, aplica `res[i] = f(i, s[i])` en cada posición y cierra con `res[i] = \'\\0\'`.',
    codigoSolucion: `char\t*ft_strmapi(char const *s, char (*f)(unsigned int, char))
{
\tunsigned int\ti = 0;
\tchar\t\t\t*res;

\tif (!s || !f)
\t\treturn (NULL);
\tres = malloc(ft_strlen(s) + 1);
\tif (!res)
\t\treturn (NULL);
\twhile (s[i])
\t{
\t\tres[i] = f(i, s[i]);
\t\ti++;
\t}
\tres[i] = '\\0';
\treturn (res);
}`,
    porQue: 'La "i" en `strmapi` significa que el callback recibe el índice `unsigned int` además del carácter.',
    trampaMoulinette: 'Olvidar comprobar `if (!s || !f) return (NULL);` u olvidar `res[i] = \'\\0\'`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_striteri-inplace',
    exerciseId: 'ft_striteri',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft · ft_striteri: Pasar `&s[i]` para mutación in-place',
    pregunta: '¿Por qué `ft_striteri` pasa `&s[i]` al callback `void (*f)(unsigned int, char *)` en lugar de `s[i]`?',
    pista: 'Para que `f` pueda modificar el carácter original dentro de `s`.',
    codigoReto: `void ft_striteri(char *s, void (*f)(unsigned int, char *)) {
    unsigned int i = 0;
    if (!s || !f) return ;
    while (s[i]) {
        f(i, ???);
        i++;
    }
}`,
    respuesta: 'Pasar `&s[i]` (o `s + i`) entrega la dirección del carácter en memoria para que `f` pueda hacer `*c = ...` y mutar `s` directamente sin reservar memoria.',
    codigoSolucion: `void\tft_striteri(char *s, void (*f)(unsigned int, char *))
{
\tunsigned int\ti = 0;

\tif (!s || !f)
\t\treturn ;
\twhile (s[i])
\t{
\t\tf(i, &s[i]);
\t\ti++;
\t}
}`,
    porQue: '`ft_striteri` no requiere `malloc` ni devuelve nada; opera directamente sobre el buffer mutable `char *s`.',
    trampaMoulinette: 'No validar `if (!s || !f) return ;` (Segfault si alguno es `NULL`).',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_putchar_fd-write',
    exerciseId: 'ft_putchar_fd',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_putchar_fd: Escritura en cualquier File Descriptor',
    pregunta: '¿Qué representan los file descriptors `0`, `1`, `2` y cómo escribe `ft_putchar_fd(char c, int fd)`?',
    pista: '`0 = stdin`, `1 = stdout`, `2 = stderr`, y `>= 3` son archivos/pipes abiertos.',
    codigoReto: `void ft_putchar_fd(char c, int fd) {
    write(???, ???, 1);
}`,
    respuesta: '`write(fd, &c, 1);`. Usar `fd` (y nunca hardcodear `1`) permite escribir tanto en pantalla, en `stderr` (`2`) o en cualquier archivo abierto con `open()`.',
    codigoSolucion: `void\tft_putchar_fd(char c, int fd)
{
\twrite(fd, &c, 1);
}`,
    porQue: 'En Unix todo es un archivo identificado por un descriptor entero `fd`.',
    trampaMoulinette: 'Hardcodear `write(1, &c, 1)` olvidando usar el parámetro `fd`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_putstr_fd-null',
    exerciseId: 'ft_putstr_fd',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_putstr_fd: Protección de `s == NULL` y escritura directa',
    pregunta: '¿Qué debe hacer `ft_putstr_fd(char *s, int fd)` si `s` es `NULL`?',
    pista: 'Si llamas a `ft_strlen(NULL)`, crashea con Segfault.',
    codigoReto: `void ft_putstr_fd(char *s, int fd) {
    if (!s)
        return ;
    write(fd, s, ft_strlen(s));
}`,
    respuesta: 'Comprueba `if (!s) return ;` y después ejecuta `write(fd, s, ft_strlen(s));` en una sola syscall.',
    codigoSolucion: `void\tft_putstr_fd(char *s, int fd)
{
\tif (!s)
\t\treturn ;
\twrite(fd, s, ft_strlen(s));
}`,
    porQue: 'Una sola llamada a `write` con la longitud completa es mucho más rápida que llamar a `ft_putchar_fd` en un bucle.',
    trampaMoulinette: 'Omitir `if (!s) return ;` o añadir un salto de línea al final.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_putendl_fd-newline',
    exerciseId: 'ft_putendl_fd',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft · ft_putendl_fd: Cadena + `\\n` en el descriptor `fd`',
    pregunta: '¿Cómo implementar `ft_putendl_fd(char *s, int fd)` evitando escribir `\\n` si `s == NULL`?',
    pista: 'Protege `if (!s) return ;`, luego llama a `ft_putstr_fd(s, fd)` y `ft_putchar_fd(\'\\n\', fd)`.',
    codigoReto: `void ft_putendl_fd(char *s, int fd) {
    if (!s)
        return ;
    ft_putstr_fd(s, fd);
    write(fd, "\\n", 1);
}`,
    respuesta: 'Si `!s`, retorna sin escribir nada. En caso contrario escribe `s` en `fd` seguido de `write(fd, "\\n", 1)`.',
    codigoSolucion: `void\tft_putendl_fd(char *s, int fd)
{
\tif (!s)
\t\treturn ;
\tft_putstr_fd(s, fd);
\tft_putchar_fd('\\n', fd);
}`,
    porQue: 'Reutiliza `ft_putstr_fd` y `ft_putchar_fd`, garantizando consistencia en toda la librería.',
    trampaMoulinette: 'Escribir el `\\n` en `fd = 1` en vez de en `fd`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_putnbr_fd-intmin',
    exerciseId: 'ft_putnbr_fd',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft · ft_putnbr_fd: Manejar `INT_MIN` con `long`',
    pregunta: '¿Cómo evitar el overflow de `-2147483648` en `ft_putnbr_fd(int n, int fd)` sin casos hardcoded?',
    pista: 'Copia `n` a `long nb = n;` antes de negar `nb = -nb;`.',
    codigoReto: `void ft_putnbr_fd(int n, int fd) {
    long nb = n;
    if (nb < 0) {
        ft_putchar_fd('-', fd);
        nb = -nb;
    }
    if (nb >= 10) ft_putnbr_fd(nb / 10, fd);
    ft_putchar_fd((nb % 10) + '0', fd);
}`,
    respuesta: 'Al guardar `long nb = n;`, negar `-2147483648` produce `+2147483648L` sin overflow. `nb / 10` (214748364) ya cabe sobradamente en `int` al hacer la llamada recursiva.',
    codigoSolucion: `void\tft_putnbr_fd(int n, int fd)
{
\tlong\tnb = n;

\tif (nb < 0)
\t{
\t\tft_putchar_fd('-', fd);
\t\tnb = -nb;
\t}
\tif (nb >= 10)
\t\tft_putnbr_fd(nb / 10, fd);
\tft_putchar_fd((nb % 10) + '0', fd);
}`,
    porQue: 'El único valor que no cabe positivo en `int` es `INT_MIN`; tras dividir entre 10 la primera vez, todo el árbol recursivo entra en `int` limpio.',
    trampaMoulinette: 'Hacer `n = -n;` directamente sobre `int` (provoca bucle/salida corrupta en `INT_MIN`).',
    origen: 'predefinida',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // BONUS: LISTAS ENLAZADAS (t_list) — 9 funciones (10 tarjetas)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'libft-ft_lstnew-nodo',
    exerciseId: 'ft_lstnew',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft Bonus · ft_lstnew: Reservar nodo y cerrar `next = NULL`',
    pregunta: '¿Por qué es obligatorio inicializar `node->next = NULL` en `ft_lstnew(void *content)`?',
    pista: '`malloc` NO inicializa la memoria a cero: `node->next` contendría basura.',
    codigoReto: `t_list *ft_lstnew(void *content) {
    t_list *node = malloc(sizeof(t_list));
    if (!node) return (NULL);
    node->content = content;
    node->next = ???;
    return (node);
}`,
    respuesta: '`malloc` devuelve memoria sin inicializar. Si no pones `node->next = NULL;`, cualquier recorrido posterior (`ft_lstsize`, `ft_lstlast`, `ft_lstclear`) seguirá una dirección basura y causará Segfault.',
    codigoSolucion: `t_list\t*ft_lstnew(void *content)
{
\tt_list\t*node = malloc(sizeof(t_list));

\tif (!node)
\t\treturn (NULL);
\tnode->content = content;
\tnode->next = NULL;
\treturn (node);
}`,
    porQue: 'El `NULL` en `next` es el equivalente al `\'\\0\'` de los strings: marca el final de la lista.',
    trampaMoulinette: 'Reservar `sizeof(t_list *)` (8 bytes) en vez de `sizeof(t_list)` (16 bytes en 64 bits) u olvidar `node->next = NULL`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstadd_front-orden',
    exerciseId: 'ft_lstadd_front',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft Bonus · ft_lstadd_front: Orden crítico de los dos enlaces',
    pregunta: 'En `ft_lstadd_front(t_list **lst, t_list *new)`, ¿qué ocurre si haces `*lst = new;` ANTES de `new->next = *lst;`?',
    pista: 'Pierdes la dirección de toda la lista anterior y creas un ciclo infinito `new->next = new`.',
    codigoReto: `// 1. Enganchar primero al resto: new->next = *lst;
// 2. Mover la cabeza después:   *lst = new;`,
    respuesta: 'Si sobrescribes `*lst` primero, pierdes la antigua cabeza (memory leak) y `new->next = *lst` apunta `new` a sí mismo (ciclo infinito). Siempre haz primero `new->next = *lst;` y después `*lst = new;`.',
    codigoSolucion: `void\tft_lstadd_front(t_list **lst, t_list *new)
{
\tif (!lst || !new)
\t\treturn ;
\tnew->next = *lst;
\t*lst = new;
}`,
    porQue: 'Funciona igual de bien si la lista estaba vacía (`*lst == NULL`), dejando `new->next = NULL` y `*lst = new`.',
    trampaMoulinette: 'Invertir las dos asignaciones o no proteger `if (!lst || !new)`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstsize-conteo',
    exerciseId: 'ft_lstsize',
    bloque: 'libft',
    nivel: 0,
    categoria: 'resolucion',
    titulo: 'Libft Bonus · ft_lstsize: Recorrido seguro en O(n)',
    pregunta: '¿Cómo contar los nodos en `ft_lstsize(t_list *lst)` manejando correctamente `lst == NULL`?',
    pista: 'Comprueba `while (lst)` (NO `while (lst->next)`).',
    codigoReto: `int ft_lstsize(t_list *lst) {
    int count = 0;
    while (lst) {
        count++;
        lst = lst->next;
    }
    return (count);
}`,
    respuesta: 'Inicializa `count = 0`, incrementa y avanza `lst = lst->next` mientras `lst != NULL`. Si `lst == NULL`, el bucle no entra y devuelve `0`.',
    codigoSolucion: `int\tft_lstsize(t_list *lst)
{
\tint\tcount = 0;

\twhile (lst)
\t{
\t\tcount++;
\t\tlst = lst->next;
\t}
\treturn (count);
}`,
    porQue: 'Cada nodo válido se visita exactamente una vez en tiempo O(n) y espacio O(1).',
    trampaMoulinette: 'Usar `while (lst->next)` causando Segfault en lista vacía y restando 1 a listas no vacías.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstlast-condicion',
    exerciseId: 'ft_lstlast',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft Bonus · ft_lstlast: Detenerse en `lst->next == NULL`',
    pregunta: '¿Por qué `ft_lstlast(t_list *lst)` debe comprobar `if (!lst) return (NULL);` antes de `while (lst->next)`?',
    pista: 'Necesitas parar en el último nodo (no pasarte a `NULL`), pero si `lst` ya es `NULL`, leer `lst->next` crashea.',
    codigoReto: `t_list *ft_lstlast(t_list *lst) {
    if (!lst) return (NULL);
    while (lst->next)
        lst = lst->next;
    return (lst);
}`,
    respuesta: 'Si `lst == NULL`, devolver `NULL` evita desreferenciar puntero nulo. Si hay al menos un nodo, `while (lst->next) lst = lst->next;` se detiene exactamente sobre el último nodo cuyo `next` es `NULL`.',
    codigoSolucion: `t_list\t*ft_lstlast(t_list *lst)
{
\tif (!lst)
\t\treturn (NULL);
\twhile (lst->next)
\t\tlst = lst->next;
\treturn (lst);
}`,
    porQue: 'Si hicieras `while (lst) lst = lst->next;`, al salir `lst` siempre sería `NULL`.',
    trampaMoulinette: 'Omitir `if (!lst) return (NULL);` antes de evaluar `lst->next`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstadd_back-vacia',
    exerciseId: 'ft_lstadd_back',
    bloque: 'libft',
    nivel: 0,
    categoria: 'casos_limite',
    titulo: 'Libft Bonus · ft_lstadd_back: Lista vacía (`*lst == NULL`)',
    pregunta: '¿Qué debe hacer `ft_lstadd_back(t_list **lst, t_list *new)` cuando `*lst` es `NULL`?',
    pista: 'Si no hay ningún nodo previo, `new` se convierte en la cabeza `*lst`.',
    codigoReto: `void ft_lstadd_back(t_list **lst, t_list *new) {
    if (!lst || !new) return ;
    if (!*lst)
        *lst = new;
    else
        ft_lstlast(*lst)->next = new;
}`,
    respuesta: 'Si `!lst || !new` retorna. Si `!*lst` (lista vacía), asigna `*lst = new;`. Si ya tiene nodos, busca el último con `ft_lstlast(*lst)` y enlaza `last->next = new;`.',
    codigoSolucion: `void\tft_lstadd_back(t_list **lst, t_list *new)
{
\tif (!lst || !new)
\t\treturn ;
\tif (!*lst)
\t{
\t\t*lst = new;
\t\treturn ;
\t}
\tft_lstlast(*lst)->next = new;
}`,
    porQue: 'Si intentaras `ft_lstlast(*lst)->next` con `*lst == NULL`, desreferenciarías `NULL->next` y provocarías Segfault.',
    trampaMoulinette: 'No tratar `!*lst` o modificar `lst` en vez de `*lst`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstdelone-orden',
    exerciseId: 'ft_lstdelone',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft Bonus · ft_lstdelone: Liberar `content` ANTES del nodo (sin use-after-free)',
    pregunta: 'En `ft_lstdelone(t_list *lst, void (*del)(void *))`, ¿por qué el orden `del(lst->content)` antes de `free(lst)` es obligatorio?',
    pista: 'Después de `free(lst)`, leer `lst->content` es Use-After-Free.',
    codigoReto: `// 1. del(lst->content);
// 2. free(lst);
// Nota: NO liberar lst->next`,
    respuesta: 'Si hicieras `free(lst)` primero, `lst->content` leería memoria ya liberada (Use-After-Free). Llama primero a `del(lst->content)` y luego a `free(lst)`. Y nunca liberes `lst->next`.',
    codigoSolucion: `void\tft_lstdelone(t_list *lst, void (*del)(void *))
{
\tif (!lst || !del)
\t\treturn ;
\tdel(lst->content);
\tfree(lst);
}`,
    porQue: 'El subject indica expresamente: "The memory of \'next\' must not be freed".',
    trampaMoulinette: 'Invertir el orden de `del` y `free`, o no proteger `if (!lst || !del)`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstclear-puntero-colgante',
    exerciseId: 'ft_lstclear',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft Bonus · ft_lstclear: Guardar `next` antes de `free` y dejar `*lst = NULL`',
    pregunta: '¿Qué dos reglas de hierro garantizan que `ft_lstclear(t_list **lst, void (*del)(void *))` no tenga Use-After-Free ni dangling pointers?',
    pista: '1) Guarda `next = (*lst)->next` ANTES de borrar. 2) Al final `*lst` debe quedar en `NULL`.',
    codigoReto: `while (*lst) {
    tmp = (*lst)->next;
    ft_lstdelone(*lst, del);
    *lst = tmp;
}
// Al terminar, *lst ya vale NULL!`,
    respuesta: 'En cada iteración guarda `tmp = (*lst)->next` ANTES de `ft_lstdelone(*lst, del)`, y luego avanza `*lst = tmp`. Al acabar el bucle, `*lst` queda automáticamente en `NULL`, eliminando cualquier puntero colgante.',
    codigoSolucion: `void\tft_lstclear(t_list **lst, void (*del)(void *))
{
\tt_list\t*tmp;

\tif (!lst || !del)
\t\treturn ;
\twhile (*lst)
\t{
\t\ttmp = (*lst)->next;
\t\tft_lstdelone(*lst, del);
\t\t*lst = tmp;
\t}
\t*lst = NULL;
}`,
    porQue: 'Dejar `*lst = NULL` es requisito explícito del subject para impedir que el llamador siga apuntando a memoria liberada.',
    trampaMoulinette: 'Olvidar poner `*lst = NULL` (si recorres con un puntero local `curr`) o leer `curr->next` tras `ft_lstdelone(curr, del)`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstiter-recorrido',
    exerciseId: 'ft_lstiter',
    bloque: 'libft',
    nivel: 0,
    categoria: 'sintaxis',
    titulo: 'Libft Bonus · ft_lstiter: Aplicar `f(lst->content)` nodo a nodo',
    pregunta: '¿Cómo implementar `ft_lstiter(t_list *lst, void (*f)(void *))` y qué se pasa exactamente a `f`?',
    pista: 'Pasa `lst->content`, nunca el puntero al nodo `lst`.',
    codigoReto: `void ft_lstiter(t_list *lst, void (*f)(void *)) {
    if (!f) return ;
    while (lst) {
        f(???);
        lst = lst->next;
    }
}`,
    respuesta: 'Valida `if (!f) return ;`. Mientras `lst != NULL`, llama a `f(lst->content)` y avanza `lst = lst->next`.',
    codigoSolucion: `void\tft_lstiter(t_list *lst, void (*f)(void *))
{
\tif (!f)
\t\treturn ;
\twhile (lst)
\t{
\t\tf(lst->content);
\t\tlst = lst->next;
\t}
}`,
    porQue: 'Es el equivalente en Libft a `ft_list_foreach` de Rank 02, pero usando el campo `content`.',
    trampaMoulinette: 'No validar `!f` o pasar `lst` en lugar de `lst->content`.',
    origen: 'predefinida',
  },
  {
    id: 'libft-ft_lstmap-rollback',
    exerciseId: 'ft_lstmap',
    bloque: 'libft',
    nivel: 0,
    categoria: 'memoria_punteros',
    titulo: 'Libft Bonus · ft_lstmap: Rollback atómico incluyendo el `new_content` huérfano',
    pregunta: 'En `ft_lstmap(lst, f, del)`, si `f(lst->content)` tiene éxito pero `ft_lstnew(new_content)` devuelve `NULL`, ¿qué leak sutil debes evitar?',
    pista: '`new_content` fue recién creado por `f`, pero todavía no entró en `new_lst`!',
    codigoReto: `content = f(lst->content);
node = ft_lstnew(content);
if (!node) {
    ???; // ¡No olvides liberar content además de new_lst!
    ft_lstclear(&new_lst, del);
    return (NULL);
}`,
    respuesta: 'Antes de llamar a `ft_lstclear(&new_lst, del)`, DEBES llamar a `del(content)` para liberar el contenido recién creado por `f` que nunca llegó a enlazarse a un nodo. Si no, Valgrind reporta un leak en el test de fallo de `malloc`.',
    codigoSolucion: `t_list\t*ft_lstmap(t_list *lst, void *(*f)(void *), void (*del)(void *))
{
\tt_list\t*new_lst = NULL;
\tt_list\t*node;
\tvoid\t*content;

\tif (!lst || !f || !del)
\t\treturn (NULL);
\twhile (lst)
\t{
\t\tcontent = f(lst->content);
\t\tnode = ft_lstnew(content);
\t\tif (!node)
\t\t{
\t\t\tdel(content);
\t\t\tft_lstclear(&new_lst, del);
\t\t\treturn (NULL);
\t\t}
\t\tft_lstadd_back(&new_lst, node);
\t\tlst = lst->next;
\t}
\treturn (new_lst);
}`,
    porQue: 'Es el bug más famoso del Bonus de Libft en Francinette `--strict`: si `ft_lstnew` falla tras ejecutar `f(...)`, solo `del(content)` evita fugar ese bloque.',
    trampaMoulinette: 'Llamar a `ft_lstnew(f(lst->content))` inline sin guardar el resultado de `f` en una variable para poder pasarle `del(content)` si `ft_lstnew` falla.',
    origen: 'predefinida',
  },
]
