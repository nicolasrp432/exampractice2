import {
  arc,
  badge,
  charRow,
  pointer,
  rangeWindow,
} from '../../../components/iso/scenes.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Parte 1B: Strings clásicos (8) + Reserva en Heap (2) = 10 funciones.
   Cada lección tiene 5–6 pasos detallados con claves consistentes.
   ──────────────────────────────────────────────────────────────────────────── */

export const leccionesParte1StringsAlloc = {
  ft_strlen: {
    titulo: 'ft_strlen',
    idea: 'Contar caracteres avanzando un índice size_t hasta chocar con el terminador \\0.',
    code: [
      '#include "libft.h"',
      '',
      'size_t\tft_strlen(const char *s)',
      '{',
      '\tsize_t\ti;',
      '',
      '\ti = 0;',
      '\twhile (s[i])',
      '\t\ti++;',
      '\treturn (i);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strlen
Prototipo   : size_t ft_strlen(const char *s);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Calcula la longitud de la cadena apuntada por s, excluyendo el byte nulo
final ('\\0').`,
    trampas: [
      'Usar int en lugar de size_t como retorno: en libft el prototipo exige size_t.',
      'Devolver i - 1 o incluir el \\0 en la cuenta: "libft" mide 5, no 4 ni 6.',
    ],
    steps: [
      {
        tag: 'PUNTERO',
        titulo: 'Llega s[0]: en C nadie guarda la longitud aparte',
        cuerpo: 'La función recibe solo la dirección del primer carácter. El contador size_t i arranca en 0 sobre la primera casilla.',
        lines: [3, 5, 7],
        datos: [
          { label: 'i', valor: '0', activo: true },
          { label: 's[0]', valor: "'l'", activo: false },
        ],
        caption: 'Cursor i = 0 al inicio de "libft\\0".',
        scene: () => [
          ...charRow('libft', { terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pi', 0, 0, 's / i=0', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'contados:', '0', { tone: 'info' }),
        ],
      },
      {
        tag: 'PASO 1',
        titulo: 's[0] = \'l\' (≠ 0) → entra al bucle y suma i++',
        cuerpo: 'Todo carácter distinto de \'\\0\' es verdadero en C. Marca la celda 0 como contada y desliza i a 1.',
        lines: [8, 9],
        datos: [
          { label: 'i', valor: '1', activo: true },
          { label: 's[1]', valor: "'i'", activo: false },
        ],
        caption: 'Una vuelta, un carácter contado.',
        scene: () => [
          ...charRow('libft', {
            terminator: true,
            toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base'),
            pipsOf: (_c, i) => (i === 0 ? 1 : 0),
          }),
          pointer('pi', 1, 0, 'i = 1', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'contados:', '1', { tone: 'accent' }),
        ],
      },
      {
        tag: 'MITAD',
        titulo: 'A mitad de camino: i = 3 significa 3 bytes contados',
        cuerpo: 'La misma variable i indica qué casilla miramos ahora (\'f\') y cuántos caracteres llevamos detrás (\'l\', \'i\', \'b\').',
        lines: [8, 9],
        datos: [
          { label: 'i', valor: '3', activo: true },
          { label: 's[3]', valor: "'f' (≠ 0)", activo: true },
        ],
        caption: 'i hace de cursor y de acumulador al mismo tiempo.',
        scene: () => [
          ...charRow('libft', {
            terminator: true,
            toneOf: (_c, i) => (i < 3 ? 'ok' : i === 3 ? 'accent' : 'base'),
            pipsOf: (_c, i) => (i < 3 ? 1 : 0),
          }),
          pointer('pi', 3, 0, 'i = 3', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'contados:', '3', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ÚLTIMA LETRA',
        titulo: 'Cuenta \'t\' en [4] y salta al terminador [5]',
        cuerpo: 's[4] es \'t\' (verdadero): suma i++ dejando i = 5 justo encima del \'\\0\'.',
        lines: [8, 9],
        datos: [
          { label: 'i', valor: '5', activo: true },
          { label: 's[5]', valor: "'\\0' (0)", activo: true },
        ],
        caption: 'Ahora i señala al byte nulo final.',
        scene: () => [
          ...charRow('libft', {
            terminator: true,
            toneOf: (_c, i) => (i < 5 ? 'ok' : 'warn'),
            pipsOf: (_c, i) => (i < 5 ? 1 : 0),
          }),
          pointer('pi', 5, 0, 'i = 5 (\\0)', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 's[5]:', '\\0 (freno)', { tone: 'warn' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'while (s[5]) es falso → return (5)',
        cuerpo: 'El \\0 vale 0 (falso), así que el bucle frena sin incrementar i. Devuelve 5 exactos (si la cadena fuera "", pararía en i = 0).',
        aviso: 'Devolver i - 1 es el error típico: "libft" devolvería 4 en vez de 5.',
        lines: [8, 10],
        datos: [{ label: 'return (i)', valor: '5 ✓', activo: true }],
        caption: 'El \\0 frena el bucle pero no se suma.',
        scene: () => [
          ...charRow('libft', {
            terminator: true,
            toneOf: (_c, i) => (i < 5 ? 'ok' : 'ghost'),
            pipsOf: (_c, i) => (i < 5 ? 1 : 0),
          }),
          pointer('pi', 5, 0, 'return i=5 ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '5 ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_strlcpy: {
    titulo: 'ft_strlcpy',
    idea: 'Copiar como máximo size - 1 bytes, garantizar siempre \\0 final y devolver strlen(src).',
    code: [
      '#include "libft.h"',
      '',
      'size_t\tft_strlcpy(char *dst, const char *src, size_t size)',
      '{',
      '\tsize_t\ti;',
      '',
      '\ti = 0;',
      '\tif (size > 0)',
      '\t{',
      '\t\twhile (src[i] && i < size - 1)',
      '\t\t{',
      '\t\t\tdst[i] = src[i];',
      '\t\t\ti++;',
      '\t\t}',
      "\t\tdst[i] = '\\0';",
      '\t}',
      '\treturn (ft_strlen(src));',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strlcpy
Prototipo   : size_t ft_strlcpy(char *dst, const char *src, size_t size);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Copia hasta size - 1 caracteres de src en dst, cerrando siempre con '\\0'
si size > 0. Devuelve la longitud total de la cadena que intentó crear (strlen(src)).`,
    trampas: [
      'Evaluar size - 1 sin if (size > 0): en size_t, 0 - 1 se desborda a SIZE_MAX!',
      'Devolver i en vez de ft_strlen(src): strlcpy devuelve siempre strlen(src) para avisar si hubo truncamiento.',
    ],
    steps: [
      {
        tag: 'CAPACIDAD',
        titulo: 'dst tiene size = 4: solo caben 3 letras + 1 hueco \\0',
        cuerpo: 'Queremos copiar "42sp" (4 letras) dentro de un buffer de 4 bytes. Una plaza debe reservarse obligatoriamente para \'\\0\'.',
        lines: [3, 7, 8],
        datos: [
          { label: 'src', valor: '"42sp" (len 4)', activo: false },
          { label: 'size', valor: '4 (máx 3 chars)', activo: true },
        ],
        caption: 'La ventana azul abarca los 4 bytes de dst.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: () => 'base' }),
          ...charRow('????', { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ghost' }),
          rangeWindow('wc', 0, 3, 3, '', { tone: 'info' }),
          pointer('pd', 3, 3, 'reserva \\0', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'size:', '4 (3 + \\0)', { tone: 'info' }),
        ],
      },
      {
        tag: 'COPIA 0–1',
        titulo: 'Copia \'4\' y \'2\' mientras i < size - 1 (3)',
        cuerpo: 'En i=0 (0 < 3) copia \'4\'; en i=1 (1 < 3) copia \'2\'. Cada vuelta avanza i.',
        lines: [10, 12, 13],
        datos: [
          { label: 'i', valor: '2', activo: true },
          { label: 'dst', valor: '"42??"', activo: true },
        ],
        caption: 'Primeros dos bytes copiados con espacio aún libre.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'base') }),
          ...charRow('42??', { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          arc('cp1', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, "copia '2'", { tone: 'ok' }),
          pointer('pd', 2, 3, 'i = 2', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'i < 3:', '2 < 3 ✓', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ÚLTIMO CUPO',
        titulo: 'Copia \'s\' en [2] y frena justo en i = 3 == size - 1',
        cuerpo: 'Copia \'s\' en dst[2] y sube i a 3. Ahora 3 < 3 es falso: aunque quede \'p\' en src, NO la copia para no pisar el hueco del \'\\0\'.',
        lines: [10, 12, 13],
        datos: [
          { label: 'i', valor: '3 == size - 1', activo: true },
          { label: 'truncado', valor: "'p' queda fuera", activo: true },
        ],
        caption: 'Frena antes del cuarto byte aunque src tenga más letras.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: (_c, i) => (i < 3 ? 'ok' : i === 3 ? 'err' : 'base') }),
          ...charRow('42s?', { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 3 ? 'ok' : 'accent') }),
          arc('cp2', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, "copia 's'", { tone: 'accent' }),
          pointer('pd', 3, 3, 'tope size-1', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'i == 3:', 'frena bucle', { tone: 'warn' }),
        ],
      },
      {
        tag: 'CIERRE \\0',
        titulo: 'Cierra siempre con dst[i] = \'\\0\'',
        cuerpo: 'En dst[3] escribe \'\\0\'. El destino queda truncado pero 100% válido como cadena C: "42s\\0".',
        lines: [15],
        datos: [{ label: 'dst', valor: '"42s\\0" ✓', activo: true }],
        caption: 'Terminador garantizado en el último hueco.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: (_c, i) => (i < 3 ? 'ok' : 'ghost') }),
          ...charRow(['4', '2', 's', '\\0'], { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ok' }),
          pointer('pd', 3, 3, "dst[3]='\\0' ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'dst:', '"42s\\0" ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'CASO size=0',
        titulo: 'Si size == 0, se salta el if sin escribir ni una coma',
        cuerpo: 'La guarda if (size > 0) impide escribir en dst[0] y evita el underflow de size - 1 cuando size es 0.',
        aviso: 'Incluso con size == 0, la función sigue hasta la línea 17 para devolver ft_strlen(src).',
        lines: [8, 17],
        datos: [{ label: 'si size == 0', valor: 'no toca dst', activo: true }],
        caption: 'Protección esencial para buffers de tamaño 0.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: () => 'info' }),
          ...charRow('XYZ', { y: 3, prefix: 'd', terminator: true, toneOf: () => 'base' }),
          pointer('pd', 0, 3, 'size=0: intacto', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'size=0:', 'no escribe · ret 4', { tone: 'info' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'Retorna ft_strlen(src) = 4 (indica truncamiento)',
        cuerpo: 'Devuelve 4 aunque solo copió 3 bytes. Como 4 >= size (4), quien llamó detecta al instante que faltó espacio.',
        lines: [17],
        datos: [{ label: 'return', valor: '4 (strlen(src))', activo: true }],
        caption: 'return >= size significa que la copia fue truncada.',
        scene: () => [
          ...charRow('42sp', { y: 0, prefix: 's', terminator: true, toneOf: () => 'ok' }),
          ...charRow('42s', { y: 3, prefix: 'd', terminator: true, toneOf: () => 'ok' }),
          badge('b', 0, 0, 'return:', '4 (>= size → truncado)', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_strlcat: {
    titulo: 'ft_strlcat',
    idea: 'Concatenar al final de dst respetando size total y devolver dest_len + src_len (o src_len + size si size <= dest_len).',
    code: [
      '#include "libft.h"',
      '',
      'size_t\tft_strlcat(char *dst, const char *src, size_t size)',
      '{',
      '\tsize_t\ti;',
      '\tsize_t\tdest_len;',
      '\tsize_t\tsrc_len;',
      '\tsize_t\tsum;',
      '',
      '\ti = 0;',
      '\tsum = 0;',
      '\tdest_len = ft_strlen(dst);',
      '\tsrc_len = ft_strlen(src);',
      '\tif (size > dest_len)',
      '\t\tsum = dest_len + src_len;',
      '\telse',
      '\t\treturn (src_len + size);',
      '\twhile (src[i] && (dest_len + 1) < size)',
      '\t\tdst[dest_len++] = src[i++];',
      "\tdst[dest_len] = '\\0';",
      '\treturn (sum);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strlcat
Prototipo   : size_t ft_strlcat(char *dst, const char *src, size_t size);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Añade src al final de dst terminado en '\\0', escribiendo como máximo
size - strlen(dst) - 1 bytes y cerrando con '\\0'. Devuelve la longitud total
que intentó construir.`,
    trampas: [
      'Si size <= dest_len (p. ej. size = 0 o 1 cuando dst ya mide 2), debe retornar src_len + size sin tocar dst.',
      'Comprobar dest_len < size en lugar de (dest_len + 1) < size dejaría el buffer sin \\0 final.',
    ],
    steps: [
      {
        tag: 'MEDIR AMBOS',
        titulo: 'Medir dest_len = 2 ("hi") y src_len = 3 ("42!")',
        cuerpo: 'Tenemos dst = "hi\\0" en un buffer de tamaño total size = 6. Calculamos ambas longitudes antes de decidir si cabe algo.',
        lines: [12, 13],
        datos: [
          { label: 'dest_len', valor: '2', activo: true },
          { label: 'src_len', valor: '3', activo: true },
          { label: 'size', valor: '6', activo: false },
        ],
        caption: 'dst ya ocupa [0..1]; la capacidad total es 6 bytes.',
        scene: () => [
          ...charRow('42!', { y: 0, prefix: 's', terminator: true, toneOf: () => 'info' }),
          ...charRow(['h', 'i', '\\0', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          rangeWindow('ws', 0, 5, 3, '', { tone: 'info' }),
          pointer('pd', 2, 3, 'dest_len=2', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'lengths:', 'dst=2 · src=3', { tone: 'info' }),
        ],
      },
      {
        tag: 'GUARDIA size',
        titulo: '¿Cabe algo? Comprobar size > dest_len',
        cuerpo: 'Si size <= dest_len (ej. size=1), dst ya rebosa size y NO podemos tocarlo: retorna src_len + size (3+1=4). Aquí 6 > 2, así que sum = 5.',
        aviso: 'Nunca devuelvas dest_len + src_len cuando size <= dest_len.',
        lines: [14, 15, 16, 17],
        datos: [
          { label: '6 > 2', valor: 'sí → sum = 5', activo: true },
          { label: 'si size=1', valor: 'ret 3+1 = 4', activo: false },
        ],
        caption: 'Calcula sum = 2 + 3 = 5 como longitud ideal.',
        scene: () => [
          ...charRow('42!', { y: 0, prefix: 's', terminator: true, toneOf: () => 'info' }),
          ...charRow(['h', 'i', '\\0', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          rangeWindow('ws', 0, 5, 3, '', { tone: 'accent' }),
          badge('b', 0, 0, 'sum deseada:', '2 + 3 = 5', { tone: 'accent' }),
        ],
      },
      {
        tag: 'PEGAR 1',
        titulo: 'Sobrescribe el viejo \\0 de dst con src[0] (\'4\')',
        cuerpo: 'dest_len = 2 y (2 + 1) < 6 es cierto: escribe \'4\' justo encima del antiguo \'\\0\' de "hi" y avanza ambos índices.',
        lines: [18, 19],
        datos: [
          { label: 'dst[2]', valor: "'4'", activo: true },
          { label: 'dest_len', valor: '3', activo: true },
        ],
        caption: 'La concatenación empieza encima del antiguo \\0.',
        scene: () => [
          ...charRow('42!', { y: 0, prefix: 's', terminator: true, toneOf: (_c, i) => (i === 0 ? 'ok' : 'base') }),
          ...charRow(['h', 'i', '4', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i <= 2 ? 'ok' : 'ghost') }),
          arc('c0', { x: 0, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, "pega '4'", { tone: 'ok' }),
          pointer('pd', 3, 3, 'dest_len=3', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'copia:', 'src[0] → dst[2]', { tone: 'ok' }),
        ],
      },
      {
        tag: 'PEGAR 2–3',
        titulo: 'Pega \'2\' y \'!\' hasta que (dest_len + 1) == size',
        cuerpo: 'Copia \'2\' en [3] y \'!\' en [4]. dest_len sube a 5: ahora (5 + 1) < 6 es falso y frena reservando [5] para \'\\0\'.',
        lines: [18, 19],
        datos: [
          { label: 'i', valor: '3', activo: true },
          { label: 'dest_len', valor: '5 (5+1 == 6)', activo: true },
        ],
        caption: 'Deja libre exactamente la última celda del buffer.',
        scene: () => [
          ...charRow('42!', { y: 0, prefix: 's', terminator: true, toneOf: () => 'ok' }),
          ...charRow(['h', 'i', '4', '2', '!', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 5 ? 'ok' : 'accent') }),
          arc('c2', { x: 2, y: 0, z: 1 }, { x: 4, y: 3, z: 1 }, "pega '!'", { tone: 'accent' }),
          pointer('pd', 5, 3, 'hueco \\0', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'tope:', 'dest_len+1 == size', { tone: 'warn' }),
        ],
      },
      {
        tag: 'CIERRE \\0',
        titulo: 'Cierra dst[5] = \'\\0\'',
        cuerpo: 'Coloca el terminador nulo en dst[5]. Ahora dst es la cadena válida "hi42!\\0".',
        lines: [20],
        datos: [{ label: 'dst', valor: '"hi42!\\0" ✓', activo: true }],
        caption: 'Cierre garantizado al final del segmento copiado.',
        scene: () => [
          ...charRow('42!', { y: 0, prefix: 's', terminator: true, toneOf: () => 'ok' }),
          ...charRow('hi42!', { y: 3, prefix: 'd', terminator: true, toneOf: () => 'ok' }),
          pointer('pd', 5, 3, "dst[5]='\\0' ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'dst:', '"hi42!\\0"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (sum) = 5',
        cuerpo: 'Devuelve 5 (dest_len + src_len). Como 5 < size (6), todo cupo sin truncarse.',
        lines: [21],
        datos: [{ label: 'return (sum)', valor: '5 ✓', activo: true }],
        caption: 'Concatenación completa sin truncamiento.',
        scene: () => [
          ...charRow('hi42!', { y: 0, prefix: 'd', terminator: true, toneOf: () => 'ok' }),
          badge('b', 0, 0, 'return:', '5 (< size 6) ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_strchr: {
    titulo: 'ft_strchr',
    idea: 'Avanzar por s hasta la primera aparición de (unsigned char)c, comprobando también el \\0 final.',
    code: [
      '#include "libft.h"',
      '',
      'char\t*ft_strchr(const char *s, int c)',
      '{',
      '\twhile (*s)',
      '\t{',
      '\t\tif (*(unsigned char *)s == (unsigned char)c)',
      '\t\t\treturn ((char *)s);',
      '\t\ts++;',
      '\t}',
      '\tif (*(unsigned char *)s == (unsigned char)c)',
      '\t\treturn ((char *)s);',
      '\treturn (NULL);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strchr
Prototipo   : char *ft_strchr(const char *s, int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Devuelve un puntero a la primera ocurrencia del carácter c en la cadena s.
El byte nulo final '\\0' se considera parte de la cadena.`,
    trampas: [
      'Olvidar comprobar c == \'\\0\' fuera del bucle: ft_strchr("banana", \'\\0\') debe devolver &s[6], NO NULL.',
      'No hacer cast a (unsigned char)c: valores > 255 como 256+\'a\' deben coincidir con \'a\'.',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'Buscar \'a\' en "banana": empieza en s[0]',
        cuerpo: 'El puntero s apunta al principio (\'b\'). Mientras *s no sea \'\\0\', comparamos byte a byte.',
        lines: [3, 5],
        datos: [
          { label: '*s', valor: "'b'", activo: true },
          { label: 'busca c', valor: "'a'", activo: false },
        ],
        caption: 'Cursor al principio de la cadena.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('ps', 0, 0, '*s = b', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'busca:', "'a'", { tone: 'accent' }),
        ],
      },
      {
        tag: 'AVANZA',
        titulo: '\'b\' != \'a\' → s++ pasa a la posición 1',
        cuerpo: 'El primer carácter no coincide, así que incrementa s.',
        lines: [7, 9],
        datos: [
          { label: '*s', valor: "'a'", activo: true },
          { label: 'índice', valor: '1', activo: true },
        ],
        caption: 'Descarta [0] y avanza a [1].',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 0 ? 'ghost' : i === 1 ? 'accent' : 'base') }),
          pointer('ps', 1, 0, 's+1 (a)', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'compara:', "'a' == 'a'", { tone: 'accent' }),
        ],
      },
      {
        tag: 'PRIMER MATCH',
        titulo: 'Retorna inmediatamente &s[1] ("anana")',
        cuerpo: 'strchr devuelve la PRIMERA coincidencia: aunque haya más \'a\' en [3] y [5], sale en cuanto acierta en [1].',
        lines: [7, 8],
        datos: [{ label: 'return', valor: '&s[1] ("anana") ✓', activo: true }],
        caption: 'Para en la primera aparición y devuelve el puntero.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 0 ? 'ghost' : i === 1 ? 'ok' : 'base') }),
          pointer('ps', 1, 0, 'return s+1 ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '&s[1] ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'CASO \\0',
        titulo: 'Si buscas c = \'\\0\', el while termina y línea 11 lo encuentra',
        cuerpo: 'Si c fuera \'\\0\', el bucle llega hasta s[6] y sale. La comprobación extra tras el while detecta *s == \'\\0\' y devuelve &s[6].',
        aviso: 'Sin las líneas 11-12, strchr(s, \'\\0\') devolvería NULL por error.',
        lines: [11, 12],
        datos: [{ label: "strchr(s, '\\0')", valor: '&s[6] ✓', activo: true }],
        caption: 'El \\0 también forma parte de la búsqueda.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i < 6 ? 'ghost' : 'ok') }),
          pointer('ps', 6, 0, "c=='\\0' ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, "c='\\0':", '&s[6] ✓', { tone: 'info' }),
        ],
      },
      {
        tag: 'NO HALLADO',
        titulo: 'Si buscas \'z\', llega al final y retorna NULL',
        cuerpo: 'Ni dentro del bucle ni en el \'\\0\' coincidió \'z\': cae a la línea 13 y devuelve NULL.',
        lines: [13],
        datos: [{ label: "strchr(s, 'z')", valor: 'NULL', activo: true }],
        caption: 'Si no aparece en toda la cadena, devuelve NULL.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: () => 'ghost' }),
          pointer('ps', 6, 0, 'fin → NULL', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, "c='z':", 'return NULL', { tone: 'err' }),
        ],
      },
    ],
  },

  ft_strrchr: {
    titulo: 'ft_strrchr',
    idea: 'No retornar al primer acierto: guardar cada coincidencia en last y recorrer toda la cadena hasta el \\0.',
    code: [
      '#include "libft.h"',
      '',
      'char\t*ft_strrchr(const char *s, int c)',
      '{',
      '\tchar\t*last;',
      '',
      '\tlast = NULL;',
      '\twhile (*s)',
      '\t{',
      '\t\tif (*(unsigned char *)s == (unsigned char)c)',
      '\t\t\tlast = ((char *)s);',
      '\t\ts++;',
      '\t}',
      '\tif (*(unsigned char *)s == (unsigned char)c)',
      '\t\treturn ((char *)s);',
      '\treturn (last);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strrchr
Prototipo   : char *ft_strrchr(const char *s, int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Devuelve un puntero a la ÚLTIMA ocurrencia del carácter c en la cadena s,
o NULL si no aparece. Incluye el '\\0' final.`,
    trampas: [
      'Retornar dentro del while: devolvería la primera aparición en vez de la última.',
      'Inicializar last = (char *)s en lugar de NULL: si c no está, devolvería s[0] en vez de NULL.',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'last = NULL al empezar a recorrer "banana"',
        cuerpo: 'No podemos parar en el primer acierto porque podría haber otro más a la derecha. Empezamos con last = NULL.',
        lines: [3, 5, 7],
        datos: [
          { label: 'last', valor: 'NULL', activo: true },
          { label: 'busca', valor: "'a'", activo: false },
        ],
        caption: 'Arranca en [0] sin coincidencias aún.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pl', 0, 0, 's', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'last:', 'NULL', { tone: 'info' }),
        ],
      },
      {
        tag: 'MATCH 1',
        titulo: 'Encuentra \'a\' en [1]: guarda last = &s[1] y SIGUE',
        cuerpo: 'Actualiza last a &s[1], pero NO retorna: s++ continúa buscando hacia el final.',
        aviso: 'strchr se detiene en el primer acierto; strrchr solo anota la dirección en last y sigue hasta el \\0.',
        lines: [8, 10, 11, 12],
        datos: [{ label: 'last', valor: '&s[1]', activo: true }],
        caption: 'Primer candidato guardado; sigue recorriendo.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 1 ? 'warn' : i === 0 ? 'ghost' : 'base') }),
          pointer('pl', 1, 0, 'last = s+1', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'last:', '&s[1]', { tone: 'warn' }),
        ],
      },
      {
        tag: 'MATCH 2',
        titulo: 'Encuentra otra \'a\' en [3]: sobrescribe last = &s[3]',
        cuerpo: 'Al encontrar una aparición más reciente en [3], descarta el candidato anterior.',
        lines: [10, 11, 12],
        datos: [{ label: 'last', valor: '&s[3]', activo: true }],
        caption: 'Actualiza last al índice 3.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 3 ? 'accent' : i < 3 ? 'ghost' : 'base') }),
          pointer('pl', 3, 0, 'last = s+3', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'last:', '&s[3]', { tone: 'accent' }),
        ],
      },
      {
        tag: 'MATCH 3',
        titulo: 'Última \'a\' en [5]: last = &s[5]',
        cuerpo: 'En el índice 5 vuelve a actualizar last. Después s++ apunta al \'\\0\' en [6].',
        lines: [10, 11, 12],
        datos: [{ label: 'last', valor: '&s[5] ("a")', activo: true }],
        caption: 'Tercera y última coincidencia en [5].',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 5 ? 'ok' : 'ghost') }),
          pointer('pl', 5, 0, 'last = s+5', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'last:', '&s[5]', { tone: 'ok' }),
        ],
      },
      {
        tag: 'FIN Y RETORNO',
        titulo: 'Al llegar a \\0 (comprueba c==\'\\0\') y retorna last',
        cuerpo: 'Si buscaban \'\\0\', línea 14-15 devuelve &s[6]. Para \'a\', retorna last = &s[5].',
        lines: [14, 15, 16],
        datos: [{ label: 'return (last)', valor: '&s[5] ✓', activo: true }],
        caption: 'Retorna la última aparición registrada.',
        scene: () => [
          ...charRow('banana', { terminator: true, toneOf: (_c, i) => (i === 5 ? 'ok' : 'ghost') }),
          pointer('pl', 5, 0, 'return last ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '&s[5] ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_strncmp: {
    titulo: 'ft_strncmp',
    idea: 'Avanzar mientras s1[i] == s2[i], no haya \\0 y i < n; si i == n devuelve 0, si no resta unsigned char.',
    code: [
      '#include "libft.h"',
      '',
      'int\tft_strncmp(const char *s1, const char *s2, size_t n)',
      '{',
      '\tsize_t\ti;',
      '',
      '\ti = 0;',
      '\twhile (s1[i] == s2[i] && s1[i] && s2[i] && i < n)',
      '\t\ti++;',
      '\tif (i == n)',
      '\t\treturn (0);',
      '\telse',
      '\t\treturn ((unsigned char)s1[i] - (unsigned char)s2[i]);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strncmp
Prototipo   : int ft_strncmp(const char *s1, const char *s2, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Compara como máximo los primeros n bytes de s1 y s2 como unsigned char.
Devuelve 0 si los primeros n bytes son iguales.`,
    trampas: [
      'Olvidar if (i == n) return (0): para "abc" vs "abd" con n = 2, al salir i vale 2 y s1[2] != s2[2] devolvería -1 en vez de 0!',
      'Restar char con signo en lugar de unsigned char.',
    ],
    steps: [
      {
        tag: 'VENTANA N=2',
        titulo: 'Comparar s1="abc" y s2="abd" con límite n = 2',
        cuerpo: 'La ventana azul delimita los 2 primeros caracteres. Con n == 0, i == n desde el inicio y devuelve 0.',
        lines: [3, 7, 8],
        datos: [
          { label: 'i', valor: '0', activo: true },
          { label: 'n', valor: '2', activo: false },
        ],
        caption: 'Ventana de comparación n = 2 en ambos carriles.',
        scene: () => [
          ...charRow('abc', { y: 0, prefix: 'a', terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          ...charRow('abd', { y: 3, prefix: 'b', terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          rangeWindow('w1', 0, 1, 0, '', { tone: 'info' }),
          rangeWindow('w2', 0, 1, 3, '', { tone: 'info' }),
          pointer('p', 0, 0, 'i = 0', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'límite:', 'n = 2', { tone: 'info' }),
        ],
      },
      {
        tag: 'EMPATE [0]',
        titulo: 'i = 0: \'a\' == \'a\' → avanza a i = 1',
        cuerpo: 'Se cumplen las 4 condiciones del while, así que i++ pasa al índice 1.',
        lines: [8, 9],
        datos: [
          { label: 's1[0] == s2[0]', valor: "'a' == 'a'", activo: true },
          { label: 'i', valor: '1', activo: true },
        ],
        caption: 'Primer byte igual.',
        scene: () => [
          ...charRow('abc', { y: 0, prefix: 'a', terminator: true, toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          ...charRow('abd', { y: 3, prefix: 'b', terminator: true, toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          pointer('p', 1, 0, 'i = 1', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'i < n:', '1 < 2 ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'EMPATE [1]',
        titulo: 'i = 1: \'b\' == \'b\' → avanza a i = 2',
        cuerpo: 'También empatan en \'b\'. i sube a 2, justo en el borde de la ventana n.',
        lines: [8, 9],
        datos: [
          { label: 's1[1] == s2[1]', valor: "'b' == 'b'", activo: true },
          { label: 'i', valor: '2', activo: true },
        ],
        caption: 'Los dos primeros caracteres son idénticos.',
        scene: () => [
          ...charRow('abc', { y: 0, prefix: 'a', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'base') }),
          ...charRow('abd', { y: 3, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'base') }),
          pointer('p', 2, 0, 'i = 2 == n', { dy: -82, tone: 'warn' }),
          badge('b', 0, 0, 'i == n:', '2 == 2 (para)', { tone: 'warn' }),
        ],
      },
      {
        tag: 'FRENO i == n',
        titulo: 'Como i == n (2 == 2), devuelve 0 sin mirar \'c\' vs \'d\'',
        cuerpo: 'La guarda if (i == n) return (0) es clave: si llegamos al límite n sin diferencias, son iguales hasta n.',
        aviso: 'Si olvidas if (i == n) return (0), al salir del while leerías s1[n] y s2[n], que están fuera de la ventana permitida.',
        lines: [10, 11],
        datos: [{ label: 'return (n=2)', valor: '0 ✓', activo: true }],
        caption: 'Para n = 2, "abc" y "abd" empatan.',
        scene: () => [
          ...charRow('abc', { y: 0, prefix: 'a', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          ...charRow('abd', { y: 3, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          rangeWindow('w1', 0, 1, 0, '', { tone: 'ok' }),
          rangeWindow('w2', 0, 1, 3, '', { tone: 'ok' }),
          badge('b', 0, 0, 'n=2:', 'return 0 ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'CON n = 3',
        titulo: 'Si n = 3, entra en [2] y retorna \'c\' - \'d\' = -1',
        cuerpo: 'Con n = 3, el bucle frena en i = 2 porque \'c\' != \'d\'. Como i < n, devuelve (unsigned char)\'c\' - (unsigned char)\'d\' = 99 - 100 = -1.',
        lines: [12, 13],
        datos: [{ label: 'return (n=3)', valor: '99 - 100 = -1', activo: true }],
        caption: 'Diferencia unsigned char en el primer byte desigual.',
        scene: () => [
          ...charRow('abc', { y: 0, prefix: 'a', terminator: true, toneOf: (_c, i) => (i === 2 ? 'err' : 'ok') }),
          ...charRow('abd', { y: 3, prefix: 'b', terminator: true, toneOf: (_c, i) => (i === 2 ? 'err' : 'ok') }),
          arc('df', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, "'c' - 'd'", { bidi: true, tone: 'err' }),
          badge('b', 0, 0, 'n=3:', 'return -1', { tone: 'err' }),
        ],
      },
    ],
  },

  ft_strnstr: {
    titulo: 'ft_strnstr',
    idea: 'Probar en cada posición i < len si little encaja completo dentro de big sin desbordar len.',
    code: [
      '#include "libft.h"',
      '',
      'char\t*ft_strnstr(const char *big, const char *little, size_t len)',
      '{',
      '\tsize_t\ti;',
      '\tsize_t\tj;',
      '',
      '\ti = 0;',
      "\tif (little[0] == '\\0')",
      '\t\treturn ((char *)big);',
      '\twhile (big[i] && i < len)',
      '\t{',
      '\t\tj = 0;',
      "\t\twhile (big[i + j] != '\\0'",
      '\t\t\t&& big[i + j] == little[j] && i + j < len)',
      '\t\t{',
      "\t\t\tif (little[j + 1] == '\\0')",
      '\t\t\t\treturn ((char *)&big[i]);',
      '\t\t\t++j;',
      '\t\t}',
      '\t\t++i;',
      '\t}',
      '\treturn (NULL);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strnstr
Prototipo   : char *ft_strnstr(const char *big, const char *little, size_t len);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Busca la primera ocurrencia de la cadena little dentro de big examinando como
máximo len caracteres. Si little está vacía devuelve big.`,
    trampas: [
      'Olvidar && i + j < len en el bucle interno: permitiría encontrar little cuando solo empieza antes de len pero acaba fuera.',
      'Devolver &big[i + j] en vez de &big[i]: hay que devolver el INICIO de la coincidencia.',
      'No manejar little[0] == \'\\0\': siempre devuelve (char *)big, incluso con len = 0.',
    ],
    steps: [
      {
        tag: 'VACÍA + LEN',
        titulo: 'Si little == "" devuelve big; si no, acota ventana len = 5',
        cuerpo: 'Con big = "ababc", little = "abc" y len = 5, primero descartamos little vacía y arrancamos i = 0 dentro de la ventana.',
        lines: [8, 9, 10, 11],
        datos: [
          { label: 'big', valor: '"ababc"', activo: false },
          { label: 'little', valor: '"abc" (len=5)', activo: true },
        ],
        caption: 'Ventana de búsqueda de 5 caracteres en big.',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: () => 'base' }),
          ...charRow('abc', { y: 3, prefix: 'l', terminator: true, toneOf: () => 'info' }),
          rangeWindow('wl', 0, 4, 0, '', { tone: 'info' }),
          pointer('pi', 0, 0, 'i = 0', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'busca:', '"abc" en len=5', { tone: 'info' }),
        ],
      },
      {
        tag: 'INTENTO i=0',
        titulo: 'En i = 0 encajan j = 0 (\'a\') y j = 1 (\'b\')',
        cuerpo: 'big[0+0] == little[0] y big[0+1] == little[1]. Parece ir bien hasta mirar j = 2.',
        lines: [13, 14, 15, 19],
        datos: [
          { label: 'i', valor: '0', activo: false },
          { label: 'j', valor: '0, 1 ✓', activo: true },
        ],
        caption: 'Coincidencia parcial de 2 letras al principio.',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'base') }),
          ...charRow('abc', { y: 3, prefix: 'l', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'accent') }),
          arc('m0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'j=0,1 ✓', { tone: 'ok' }),
          pointer('pi', 0, 0, 'i = 0', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'parcial:', '"ab" == "ab"', { tone: 'accent' }),
        ],
      },
      {
        tag: 'FALLO EN j=2',
        titulo: 'big[2] (\'a\') != little[2] (\'c\') → reinicia j y avanza i',
        cuerpo: 'Falla la coincidencia parcial. El bucle interno se rompe, ++i sube a 1 (falla en \'b\'!=\'a\') y luego a 2, reiniciando j = 0.',
        lines: [14, 15, 21],
        datos: [
          { label: 'fallo', valor: "'a' != 'c'", activo: true },
          { label: 'siguiente', valor: 'i = 2, j = 0', activo: true },
        ],
        caption: 'Retrocede al origen de little para probar desde i = 2.',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ghost' : i === 2 ? 'err' : 'base') }),
          ...charRow('abc', { y: 3, prefix: 'l', terminator: true, toneOf: (_c, i) => (i === 2 ? 'err' : 'base') }),
          arc('fl', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, "'a' != 'c'", { tone: 'err' }),
          pointer('pi', 2, 0, 'i = 2', { dy: -82, tone: 'err' }),
          badge('b', 0, 0, 'reinicia:', 'j = 0, ++i', { tone: 'err' }),
        ],
      },
      {
        tag: 'NUEVO INICIO',
        titulo: 'En i = 2 vuelve a alinear little[0] con big[2]',
        cuerpo: 'big[2] es \'a\' == little[0]. Empieza un nuevo intento alineado en [2..4].',
        lines: [11, 13, 14, 15],
        datos: [
          { label: 'i', valor: '2', activo: true },
          { label: 'i + j máx', valor: '4 < 5', activo: true },
        ],
        caption: 'Alineación ganadora desde el índice 2.',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ghost' : i === 2 ? 'accent' : 'base') }),
          ...charRow('abc', { y: 3, prefix: 'l', terminator: true, toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          arc('al', { x: 2, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'i=2, j=0', { tone: 'accent' }),
          pointer('pi', 2, 0, 'i = 2', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'alineado:', 'big[2] == little[0]', { tone: 'accent' }),
        ],
      },
      {
        tag: 'MATCH COMPLETO',
        titulo: 'little[j + 1] == \'\\0\' en j = 2 → return &big[2]',
        cuerpo: 'Encajan j = 0, 1, 2 con i + j = 4 < len (5). Al ver little[3] == \'\\0\', retorna el inicio &big[i] (&big[2]).',
        lines: [17, 18],
        datos: [{ label: 'return', valor: '&big[2] ("abc") ✓', activo: true }],
        caption: 'Devuelve siempre &big[i] (inicio del match), no &big[i+j].',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: (_c, i) => (i >= 2 && i <= 4 ? 'ok' : 'ghost') }),
          ...charRow('abc', { y: 3, prefix: 'l', terminator: true, toneOf: () => 'ok' }),
          arc('ok', { x: 2, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'encaja!', { tone: 'ok' }),
          pointer('pi', 2, 0, 'return &big[2] ✓', { dy: -82, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '&big[2] ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'TRAMPA LEN',
        titulo: 'Si len fuera 4, i+j < 4 cortaría antes de \'c\' → NULL',
        cuerpo: 'Con len = 4, big[2+2] queda en el índice 4 (fuera de len). La guarda && i + j < len corta el bucle interno y devuelve NULL.',
        aviso: 'No basta con comprobar i < len en el bucle externo: little entero debe caber dentro de len (i + j < len).',
        lines: [15, 23],
        datos: [{ label: 'con len=4', valor: 'return NULL ✓', activo: true }],
        caption: 'La ventana len corta coincidencias que se salen del límite.',
        scene: () => [
          ...charRow('ababc', { y: 0, prefix: 'b', terminator: true, toneOf: (_c, i) => (i < 4 ? 'warn' : 'err') }),
          rangeWindow('wl', 0, 3, 0, '', { tone: 'warn' }),
          pointer('pi', 4, 0, 'fuera de len=4', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'len=4:', 'return NULL', { tone: 'err' }),
        ],
      },
    ],
  },

  ft_atoi: {
    titulo: 'ft_atoi',
    idea: 'Tres fases en orden estricto: saltar espacios → leer como máximo un signo → acumular sum * 10 + dígito.',
    code: [
      '#include "libft.h"',
      '',
      'int\tft_atoi(const char *nptr)',
      '{',
      '\tint\tsum;',
      '\tint\tsign;',
      '',
      '\tsum = 0;',
      '\tsign = 1;',
      "\twhile (*nptr == ' ' || (*nptr >= 9 && *nptr <= 13))",
      '\t\tnptr++;',
      "\tif (*nptr == '+' || *nptr == '-')",
      '\t{',
      "\t\tif (*nptr == '-')",
      '\t\t\tsign *= -1;',
      '\t\tnptr++;',
      '\t}',
      "\twhile (*nptr >= '0' && *nptr <= '9')",
      '\t{',
      "\t\tsum = (sum * 10) + (*nptr - '0');",
      '\t\tnptr++;',
      '\t}',
      '\treturn (sign * sum);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_atoi
Prototipo   : int ft_atoi(const char *nptr);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Convierte la porción inicial de la cadena apuntada por nptr a representación int.`,
    trampas: [
      'Usar while para el signo en vez de if: "--42" o "+-42" debe devolver 0.',
      'Olvidar los blancos ASCII 9..13 (\\t, \\n, \\v, \\f, \\r) además de \' \'.',
      'Restar sin \'0\': \'4\' es 52 en ASCII, así que \'4\' - \'0\' = 4.',
    ],
    steps: [
      {
        tag: 'FASE 1 · BLANCOS',
        titulo: 'Saltar \' \' y códigos 9..13 (\\t, \\n, \\v, \\f, \\r)',
        cuerpo: 'Arrancamos con sum = 0 y sign = 1. El primer while avanza nptr sobre espacios y tabuladores iniciales hasta llegar al signo o dígito.',
        lines: [8, 9, 10, 11],
        datos: [
          { label: 'sum', valor: '0', activo: false },
          { label: 'sign', valor: '1', activo: false },
        ],
        caption: 'Salta espacio y \\t en [0..1].',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i < 2 ? 'warn' : 'base') }),
          rangeWindow('wb', 0, 1, 0, '', { tone: 'warn' }),
          pointer('pn', 0, 0, 'nptr (blancos)', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'fase 1:', 'whitespace', { tone: 'warn' }),
        ],
      },
      {
        tag: 'FASE 2 · SIGNO',
        titulo: 'Un único if (nunca while) lee \'-\' → sign = -1',
        cuerpo: 'Tras los blancos ve \'-\'. Pone sign = -1 y avanza nptr a [3]. Si hubiera otro signo justo detrás ("--42"), fallaría el bucle de dígitos y devolvería 0.',
        aviso: 'Regla de oro de atoi: los blancos se saltan con while, pero el signo SOLO con if (máximo uno).',
        lines: [12, 14, 15, 16],
        datos: [
          { label: 'sign', valor: '-1', activo: true },
          { label: '*nptr', valor: "'4'", activo: false },
        ],
        caption: 'Un solo signo permitido.',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i < 2 ? 'ghost' : i === 2 ? 'accent' : 'base') }),
          pointer('pn', 2, 0, 'sign = -1', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'sign:', '-1', { tone: 'accent' }),
        ],
      },
      {
        tag: 'DÍGITO 1',
        titulo: '\'4\' - \'0\' = 4 → sum = 0 * 10 + 4 = 4',
        cuerpo: 'Restar \'0\' (48) convierte el carácter \'4\' (52) en el entero 4. sum pasa a 4 y nptr avanza a \'2\'.',
        lines: [18, 20, 21],
        datos: [
          { label: "'4' - '0'", valor: '4', activo: true },
          { label: 'sum', valor: '4', activo: true },
        ],
        caption: 'Primer dígito acumulado en base 10.',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i < 2 ? 'ghost' : i === 3 ? 'ok' : 'base') }),
          pointer('pn', 3, 0, "'4' → sum=4", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'sum:', '0*10 + 4 = 4', { tone: 'ok' }),
        ],
      },
      {
        tag: 'DÍGITO 2',
        titulo: '\'2\' - \'0\' = 2 → sum = 4 * 10 + 2 = 42',
        cuerpo: 'Multiplicar por 10 corre el 4 a las decenas y suma el 2 en las unidades.',
        lines: [18, 20, 21],
        datos: [
          { label: "'2' - '0'", valor: '2', activo: true },
          { label: 'sum', valor: '42', activo: true },
        ],
        caption: 'Desplaza ×10 y suma las unidades.',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i < 2 ? 'ghost' : i >= 3 && i <= 4 ? 'ok' : 'base') }),
          rangeWindow('wd', 3, 4, 0, '', { tone: 'ok' }),
          pointer('pn', 4, 0, "'2' → sum=42", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'sum:', '4*10 + 2 = 42', { tone: 'ok' }),
        ],
      },
      {
        tag: 'FRENO LETRA',
        titulo: 'En \'a\' (no dígito) el bucle para de inmediato',
        cuerpo: '\'a\' no está entre \'0\' y \'9\'. Ignora el resto de la cadena sin lanzar error.',
        lines: [18],
        datos: [{ label: '*nptr', valor: "'a' (frena)", activo: true }],
        caption: 'Cualquier carácter no numérico detiene la conversión.',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i === 5 ? 'err' : i >= 3 && i <= 4 ? 'ok' : 'ghost') }),
          pointer('pn', 5, 0, "para en 'a'", { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'freno:', "'a' no dígito", { tone: 'err' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (sign * sum) = -1 * 42 = -42',
        cuerpo: 'Aplica el signo guardado en fase 2 al valor positivo acumulado y retorna -42.',
        lines: [23],
        datos: [{ label: 'return', valor: '-42 ✓', activo: true }],
        caption: 'Resultado final -42.',
        scene: () => [
          ...charRow([' ', '\\t', '-', '4', '2', 'a'], { terminator: true, toneOf: (_c, i) => (i >= 2 && i <= 4 ? 'ok' : 'ghost') }),
          badge('b', 0, 0, 'return:', '-1 × 42 = -42 ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_calloc: {
    titulo: 'ft_calloc',
    idea: 'Reservar nmemb * size bytes en el heap y limpiarlos todos a cero con ft_memset.',
    code: [
      '#include "libft.h"',
      '',
      'void\t*ft_calloc(size_t nmemb, size_t size)',
      '{',
      '\tsize_t\tsum;',
      '\tvoid\t*p;',
      '',
      '\tsum = nmemb * size;',
      '\tp = malloc(sum);',
      '\tif (!p)',
      '\t\treturn (NULL);',
      '\tft_memset(p, 0, sum);',
      '\treturn (p);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_calloc
Prototipo   : void *ft_calloc(size_t nmemb, size_t size);
Permitidas  : malloc
--------------------------------------------------------------------------------
Reserva memoria para un array de nmemb elementos de size bytes cada uno y
devuelve un puntero a la memoria reservada, puesta toda a cero.`,
    trampas: [
      'Devolver memoria sin limpiar con ft_memset/ft_bzero: malloc deja basura del heap.',
      'Olvidar if (!p) return (NULL) antes de llamar a ft_memset.',
      'En exámenes estrictos, proteger overflow de nmemb * size.',
    ],
    steps: [
      {
        tag: 'CÁLCULO',
        titulo: 'Calcular tamaño total: sum = nmemb * size',
        cuerpo: 'Si piden 4 elementos de 1 byte (nmemb = 4, size = 1), necesitamos un bloque contiguo de 4 bytes en el heap.',
        lines: [3, 8],
        datos: [
          { label: 'nmemb × size', valor: '4 × 1 = 4', activo: true },
        ],
        caption: 'Calcula el número total de bytes antes de pedir al sistema.',
        scene: () => [
          ...charRow(['?', '?', '?', '?'], { terminator: false, toneOf: () => 'ghost' }),
          rangeWindow('wc', 0, 3, 0, '', { tone: 'info' }),
          badge('b', 0, 0, 'sum =', '4 × 1 = 4 bytes', { tone: 'info' }),
        ],
      },
      {
        tag: 'MALLOC',
        titulo: 'malloc(sum) entrega memoria sucia (basura reciclada)',
        cuerpo: 'El sistema asigna 4 bytes del heap, pero contienen restos aleatorios de usos anteriores (\'?\').',
        lines: [9],
        datos: [{ label: 'estado heap', valor: 'basura sin limpiar', activo: true }],
        caption: 'Recién salido de malloc: nunca asumas que hay ceros.',
        scene: () => [
          ...charRow(['?', '?', '?', '?'], { terminator: false, toneOf: () => 'warn' }),
          pointer('pp', 0, 0, 'p (sucio)', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'malloc(4):', 'basura en heap', { tone: 'warn' }),
        ],
      },
      {
        tag: 'CHECK NULL',
        titulo: 'Comprobar if (!p) return (NULL) antes de escribir',
        cuerpo: 'Si el sistema no tuviera memoria, malloc devolvería NULL. Intentar escribir 0s sobre NULL provocaría segfault.',
        lines: [10, 11],
        datos: [{ label: 'p != NULL', valor: 'seguro ✓', activo: true }],
        caption: 'Guardia obligatoria tras cada malloc.',
        scene: () => [
          ...charRow(['?', '?', '?', '?'], { terminator: false, toneOf: () => 'accent' }),
          pointer('pp', 0, 0, 'p != NULL ✓', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'guardia:', 'if (!p) NULL', { tone: 'info' }),
        ],
      },
      {
        tag: 'MEMSET 0',
        titulo: 'ft_memset(p, 0, sum) limpia cada byte a 0x00',
        cuerpo: 'Rellena los 4 bytes consecutivos con 0. Aquí está la diferencia esencial respecto a usar malloc a secas.',
        aviso: 'Piensa en calloc como "malloc + bzero": reserva nmemb * size bytes y garantiza que todos arrancan a 0.',
        lines: [12],
        datos: [{ label: 'bytes a 0', valor: '4 / 4 (0x00)', activo: true }],
        caption: 'Todo el bloque garantizado a cero.',
        scene: () => [
          ...charRow(['0', '0', '0', '0'], { terminator: false, toneOf: () => 'ok', pipsOf: () => 1 }),
          rangeWindow('wc', 0, 3, 0, '', { tone: 'ok' }),
          pointer('pp', 0, 0, 'p limpio', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'memset:', '4 bytes a 0 ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (p) listo para usar y liberar con free(p)',
        cuerpo: 'Devuelve p apuntando al inicio del bloque limpio.',
        lines: [13],
        datos: [{ label: 'return', valor: 'p ✓', activo: true }],
        caption: 'Bloque en heap inicializado a 0.',
        scene: () => [
          ...charRow(['0', '0', '0', '0'], { terminator: false, toneOf: () => 'ok' }),
          pointer('pp', 0, 0, 'return p ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', 'p (O(n)) ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_strdup: {
    titulo: 'ft_strdup',
    idea: 'Medir strlen(s), pedir malloc(len + 1) para el \\0, copiar todo y devolver el nuevo puntero.',
    code: [
      '#include "libft.h"',
      '',
      'char\t*ft_strdup(const char *s)',
      '{',
      '\tchar\t*dest;',
      '\tint\t\ti;',
      '\tint\t\tlen;',
      '',
      '\tlen = ft_strlen(s);',
      '\tdest = (char *) malloc(sizeof(char) * (len + 1));',
      '\tif (dest == NULL)',
      '\t\treturn (NULL);',
      '\ti = 0;',
      '\twhile (i < len)',
      '\t{',
      '\t\tdest[i] = s[i];',
      '\t\ti++;',
      '\t}',
      "\tdest[i] = '\\0';",
      '\treturn (dest);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_strdup
Prototipo   : char *ft_strdup(const char *s);
Permitidas  : malloc
--------------------------------------------------------------------------------
Devuelve un puntero a una nueva cadena que es un duplicado de s. La memoria
para la nueva cadena se obtiene con malloc y debe poderse liberar con free.`,
    trampas: [
      'Reservar malloc(len) en vez de malloc(len + 1): falta el byte del \'\\0\' y dest[len] = \'\\0\' escribe fuera del bloque.',
      'No verificar dest == NULL.',
    ],
    steps: [
      {
        tag: 'MEDIR +1',
        titulo: 'Medir len = 4 y pedir malloc(4 + 1 = 5)',
        cuerpo: 'Para clonar "hola" necesitamos 4 bytes de letras más 1 byte obligatorio para el \'\\0\' final.',
        lines: [9, 10, 11, 12],
        datos: [
          { label: 'len', valor: '4', activo: false },
          { label: 'malloc', valor: '5 bytes', activo: true },
        ],
        caption: 'Original arriba; clon recién reservado en heap abajo.',
        scene: () => [
          ...charRow('hola', { y: 0, prefix: 's', terminator: true, toneOf: () => 'base' }),
          ...charRow(['?', '?', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ghost' }),
          rangeWindow('wd', 0, 4, 3, '', { tone: 'accent' }),
          badge('b', 0, 0, 'malloc:', '4 + 1 = 5 bytes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'COPIA 0–1',
        titulo: 'Copiar los primeros caracteres: \'h\' y \'o\'',
        cuerpo: 'i empieza en 0 y copia s[i] → dest[i] sin alterar la cadena original.',
        lines: [13, 14, 16, 17],
        datos: [
          { label: 'i', valor: '2', activo: true },
          { label: 'dest', valor: '"ho???"', activo: true },
        ],
        caption: 'Copia los primeros dos bytes al nuevo bloque.',
        scene: () => [
          ...charRow('hola', { y: 0, prefix: 's', terminator: true, toneOf: (_c, i) => (i < 2 ? 'ok' : 'base') }),
          ...charRow(['h', 'o', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          arc('cp1', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, "copia 'o'", { tone: 'ok' }),
          badge('b', 0, 0, 'copiados:', '2 / 4', { tone: 'accent' }),
        ],
      },
      {
        tag: 'COPIA 2–3',
        titulo: 'Copiar \'l\' y \'a\' hasta i == len',
        cuerpo: 'Copia los bytes [2] y [3]. Al terminar el bucle, i vale 4 y ya hemos copiado todas las letras.',
        lines: [14, 16, 17],
        datos: [
          { label: 'i', valor: '4 == len', activo: true },
          { label: 'dest', valor: '"hola?"', activo: true },
        ],
        caption: 'Falta únicamente cerrar el quinto byte con \\0.',
        scene: () => [
          ...charRow('hola', { y: 0, prefix: 's', terminator: true, toneOf: () => 'ok' }),
          ...charRow(['h', 'o', 'l', 'a', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 4 ? 'ok' : 'accent') }),
          arc('cp2', { x: 3, y: 0, z: 1 }, { x: 3, y: 3, z: 1 }, "copia 'a'", { tone: 'accent' }),
          pointer('pd', 4, 3, 'hueco \\0', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'copiados:', '4 / 4', { tone: 'accent' }),
        ],
      },
      {
        tag: 'CIERRE \\0',
        titulo: 'Escribir dest[4] = \'\\0\' en el byte extra',
        cuerpo: 'Cierra la copia como cadena C válida en el 5º byte reservado gracias al +1.',
        aviso: 'Nunca olvides el +1 en malloc(len + 1): ese byte extra es el hogar obligatorio del terminador \\0.',
        lines: [19],
        datos: [{ label: "dest[4]", valor: "'\\0' ✓", activo: true }],
        caption: 'Sin el +1 del malloc, aquí habría heap overflow.',
        scene: () => [
          ...charRow('hola', { y: 0, prefix: 's', terminator: true, toneOf: () => 'base' }),
          ...charRow('hola', { y: 3, prefix: 'd', terminator: true, toneOf: () => 'ok' }),
          pointer('pd', 4, 3, "dest[4]='\\0' ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'cierre:', '"hola\\0" ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (dest) — dirección independiente en el heap',
        cuerpo: 'dest != s: modificar o liberar dest no afecta a la cadena original s.',
        lines: [20],
        datos: [{ label: 'return', valor: 'dest (nuevo ptr) ✓', activo: true }],
        caption: 'Clon independiente listo en memoria dinámica.',
        scene: () => [
          ...charRow('hola', { y: 0, prefix: 's', terminator: true, toneOf: () => 'base' }),
          ...charRow('hola', { y: 3, prefix: 'd', terminator: true, toneOf: () => 'ok' }),
          pointer('pd', 0, 3, 'return dest ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'dest != s:', 'clon ✓', { tone: 'ok' }),
        ],
      },
    ],
  },
}
