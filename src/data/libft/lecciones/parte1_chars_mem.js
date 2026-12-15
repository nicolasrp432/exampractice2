import {
  arc,
  badge,
  charRow,
  pointer,
  rangeWindow,
} from '../../../components/iso/scenes.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Parte 1A: Caracteres (7) + Memoria cruda (6) = 13 funciones.
   Cada lección tiene 5–7 pasos visuales con claves consistentes para que
   los punteros se deslicen y los bloques se eleven en cada compás.
   ──────────────────────────────────────────────────────────────────────────── */

function asciiScene(chars, idx, toneFn, extra = []) {
  const items = charRow(chars, {
    terminator: false,
    toneOf: (c, i) => toneFn(c, i),
    subOf: (_c, i) => (i === idx ? 'c' : ''),
  })
  return [...items, ...extra]
}

export const leccionesParte1CharsMem = {
  ft_isalpha: {
    titulo: 'ft_isalpha',
    idea: 'Comprobar si el código ASCII cae en [\'a\'..\'z\'] o [\'A\'..\'Z\'] sin confundirse con los símbolos intermedios.',
    code: [
      'int\tft_isalpha(int c)',
      '{',
      "\tif ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'))",
      '\t\treturn (1);',
      '\telse',
      '\t\treturn (0);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_isalpha
Prototipo   : int ft_isalpha(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Reproduce el comportamiento de isalpha(3) para el locale C estándar.
Devuelve un valor distinto de cero (1) si c es una letra ('A'-'Z' o 'a'-'z'),
y 0 en caso contrario.`,
    trampas: [
      'Usar && en vez de || entre mayúsculas y minúsculas: ningún carácter puede estar en ambos rangos a la vez.',
      'Escribir (c >= \'A\' && c <= \'z\') en un solo rango: aceptaría los 6 símbolos [ \\ ] ^ _ ` que hay entre 90 y 97.',
      'Recibir int c (no char) es obligatorio por <ctype.h> para soportar EOF (-1) y valores 0..255.',
    ],
    steps: [
      {
        tag: 'MAPA ASCII',
        titulo: 'Dos bloques de letras separados por 6 símbolos',
        cuerpo: 'En la tabla ASCII, las mayúsculas ocupan 65..90 (\'A\'..\'Z\') y las minúsculas 97..122 (\'a\'..\'z\'). Entre ambas hay una brecha de símbolos (91..96).',
        lines: [1, 3],
        datos: [
          { label: "'A'..'Z'", valor: '65..90', activo: true },
          { label: "'a'..'z'", valor: '97..122', activo: true },
        ],
        caption: 'Dos ventanas válidas separadas en la tabla ASCII.',
        scene: () => asciiScene(['@', 'A', 'Z', '[', 'a', 'z', '{'], -1, (_c, i) => (i === 1 || i === 2 ? 'info' : i === 4 || i === 5 ? 'accent' : 'ghost'), [
          rangeWindow('wup', 1, 2, 0, '', { tone: 'info' }),
          rangeWindow('wlo', 4, 5, 0, '', { tone: 'accent' }),
          badge('b1', 0, 0, 'mayús:', '65..90', { tone: 'info' }),
          badge('b2', 0, 0, 'minús:', '97..122', { tone: 'accent' }),
        ]),
      },
      {
        tag: 'MINÚSCULA',
        titulo: 'Cortocircuito en minúsculas: c = \'a\' (97)',
        cuerpo: 'El primer brazo del || evalúa c >= \'a\' && c <= \'z\'. Como 97 cumple el extremo inferior inclusivo, entra en el if y devuelve 1 sin evaluar las mayúsculas.',
        lines: [3, 4],
        datos: [
          { label: 'c', valor: "'a' (97)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: "El extremo 'a' (97) activa el primer bloque y retorna 1.",
        scene: () => asciiScene(['@', 'A', 'Z', '[', 'a', 'z', '{'], 4, (_c, i) => (i === 4 ? 'ok' : i === 5 ? 'accent' : 'base'), [
          rangeWindow('wlo', 4, 5, 0, '', { tone: 'ok' }),
          pointer('pc', 4, 0, "c='a' (97)", { dy: 62, tone: 'ok' }),
          badge('ret', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'MAYÚSCULA',
        titulo: 'Segundo brazo ||: c = \'A\' (65)',
        cuerpo: '65 falla el rango 97..122, pero || evalúa el segundo rango (65..90). Como 65 >= \'A\' && 65 <= \'Z\' es cierto, también retorna 1.',
        lines: [3, 4],
        datos: [
          { label: 'c', valor: "'A' (65)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: "Si falla minúsculas, comprueba el bloque 'A'..'Z'.",
        scene: () => asciiScene(['@', 'A', 'Z', '[', 'a', 'z', '{'], 1, (_c, i) => (i === 1 ? 'ok' : i === 2 ? 'info' : 'base'), [
          rangeWindow('wup', 1, 2, 0, '', { tone: 'ok' }),
          pointer('pc', 1, 0, "c='A' (65)", { dy: 62, tone: 'ok' }),
          badge('ret', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'TRAMPA HUECO',
        titulo: 'El hueco entre \'Z\' (90) y \'a\' (97): c = \'[\' (91)',
        cuerpo: '91 está entre 65 y 122, pero NO es una letra. Al separar los dos rangos con ||, \'[\' falla ambos y devuelve 0.',
        aviso: 'Error clásico: escribir (c >= \'A\' && c <= \'z\'). Eso daría 1 para [, \\, ], ^, _ y `.',
        lines: [3, 5, 6],
        datos: [
          { label: 'c', valor: "'[' (91)", activo: true },
          { label: 'return', valor: '0 ✗', activo: true },
        ],
        caption: "91 cae justo en la brecha entre 'Z' y 'a'.",
        scene: () => asciiScene(['@', 'A', 'Z', '[', 'a', 'z', '{'], 3, (_c, i) => (i === 3 ? 'err' : 'base'), [
          pointer('pc', 3, 0, "'[' = 91", { dy: 62, tone: 'err' }),
          badge('ret', 0, 0, 'brecha 91..96:', '0 ✗', { tone: 'err' }),
        ]),
      },
      {
        tag: 'BORDES EXTERNOS',
        titulo: 'Fronteras \'@\' (64), \'{\' (123) y EOF (-1)',
        cuerpo: 'Tanto el carácter justo anterior a \'A\' (\'@\' = 64), como el posterior a \'z\' (\'{\' = 123) o EOF (-1) fallan todas las comparaciones y devuelven 0 en O(1).',
        lines: [5, 6],
        datos: [
          { label: "'@' (64)", valor: '0', activo: false },
          { label: "'{' (123)", valor: '0', activo: true },
          { label: 'EOF (-1)', valor: '0', activo: true },
        ],
        caption: 'Todo fuera de [65..90] y [97..122] devuelve 0.',
        scene: () => asciiScene(['@', 'A', 'Z', '[', 'a', 'z', '{'], 6, (_c, i) => (i === 0 || i === 6 ? 'err' : 'ghost'), [
          pointer('pc', 6, 0, "'{' = 123 → 0", { dy: 62, tone: 'err' }),
          badge('ret', 0, 0, 'O(1):', 'return 0', { tone: 'info' }),
        ]),
      },
    ],
  },

  ft_isdigit: {
    titulo: 'ft_isdigit',
    idea: 'Comprobar que el valor numérico está entre 48 (\'0\') y 57 (\'9\').',
    code: [
      'int\tft_isdigit(int c)',
      '{',
      "\tif (c >= '0' && c <= '9')",
      '\t\treturn (1);',
      '\telse',
      '\t\treturn (0);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_isdigit
Prototipo   : int ft_isdigit(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Comprueba si c es un dígito decimal ('0' a '9'). Devuelve 1 si lo es, 0 si no.`,
    trampas: [
      'Confundir el entero 5 con el carácter \'5\' (ASCII 53): en C, \'0\' vale 48, no 0.',
      'Olvidar los extremos inclusivos >= y <=: \'0\' (48) y \'9\' (57) quedarían fuera.',
    ],
    steps: [
      {
        tag: 'TABLA ASCII',
        titulo: '\'0\' vale 48, NO vale 0',
        cuerpo: 'Los diez dígitos ocupan las posiciones contiguas 48..57 en ASCII. El entero 5 es un código de control (ENQ), no el dígito \'5\' (53).',
        lines: [1, 3],
        datos: [
          { label: "'0'..'9'", valor: '48..57', activo: true },
          { label: 'entero 5', valor: 'control ENQ', activo: false },
        ],
        caption: 'Solo el bloque 48..57 representa dígitos ASCII.',
        scene: () => asciiScene(['/', '0', '5', '9', ':', 'A'], -1, (_c, i) => (i >= 1 && i <= 3 ? 'accent' : 'ghost'), [
          rangeWindow('wd', 1, 3, 0, '', { tone: 'accent' }),
          badge('bd', 0, 0, 'dígitos:', '48..57', { tone: 'accent' }),
        ]),
      },
      {
        tag: 'BORDE INFERIOR',
        titulo: 'Extremo izquierdo: c = \'0\' (48)',
        cuerpo: '48 >= \'0\' (48) y 48 <= \'9\' (57). Gracias a >=, el primer dígito devuelve 1.',
        lines: [3, 4],
        datos: [
          { label: 'c', valor: "'0' (48)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: "'0' (48) entra en el rango.",
        scene: () => asciiScene(['/', '0', '5', '9', ':', 'A'], 1, (_c, i) => (i === 1 ? 'ok' : i >= 2 && i <= 3 ? 'base' : 'ghost'), [
          rangeWindow('wd', 1, 3, 0, '', { tone: 'ok' }),
          pointer('pc', 1, 0, "'0' = 48 ✓", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'CENTRO',
        titulo: 'Dígito intermedio: c = \'5\' (53)',
        cuerpo: '53 está justo en medio del bloque 48..57. Ambas comparaciones son verdaderas.',
        lines: [3, 4],
        datos: [
          { label: 'c', valor: "'5' (53)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: "'5' (53) cumple 48 <= 53 <= 57.",
        scene: () => asciiScene(['/', '0', '5', '9', ':', 'A'], 2, (_c, i) => (i === 2 ? 'ok' : i === 1 || i === 3 ? 'base' : 'ghost'), [
          rangeWindow('wd', 1, 3, 0, '', { tone: 'ok' }),
          pointer('pc', 2, 0, "'5' = 53 ✓", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'BORDE SUPERIOR',
        titulo: 'Extremo derecho: c = \'9\' (57)',
        cuerpo: '57 <= 57 es cierto por el <=. Es el último código válido del bloque.',
        lines: [3, 4],
        datos: [
          { label: 'c', valor: "'9' (57)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: "'9' (57) cierra el rango inclusivo.",
        scene: () => asciiScene(['/', '0', '5', '9', ':', 'A'], 3, (_c, i) => (i === 3 ? 'ok' : i === 1 || i === 2 ? 'base' : 'ghost'), [
          rangeWindow('wd', 1, 3, 0, '', { tone: 'ok' }),
          pointer('pc', 3, 0, "'9' = 57 ✓", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'VECINOS FUERA',
        titulo: 'Adyacentes \'/\' (47) y \':\' (58) devuelven 0',
        cuerpo: 'Justo antes de \'0\' está \'/\' (47) y justo después de \'9\' está \':\' (58). Ambos entran en else y retornan 0.',
        aviso: 'Pasar el entero sin comillas (c = 5) devuelve 0 porque 5 < 48.',
        lines: [5, 6],
        datos: [
          { label: "'/' (47)", valor: '0 ✗', activo: true },
          { label: "':' (58)", valor: '0 ✗', activo: true },
        ],
        caption: '47 y 58 quedan fuera por un solo código ASCII.',
        scene: () => asciiScene(['/', '0', '5', '9', ':', 'A'], 4, (_c, i) => (i === 0 || i === 4 ? 'err' : 'ghost'), [
          pointer('pc', 4, 0, "':' = 58 → 0", { dy: 62, tone: 'err' }),
          badge('r', 0, 0, 'fuera:', 'return 0 ✗', { tone: 'err' }),
        ]),
      },
    ],
  },

  ft_isalnum: {
    titulo: 'ft_isalnum',
    idea: 'Unión lógica de tres islas ASCII: dígitos (0-9), mayúsculas (A-Z) y minúsculas (a-z).',
    code: [
      'int\tft_isalnum(int c)',
      '{',
      "\tif ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')",
      "\t\t|| (c >= '0' && c <= '9'))",
      '\t\treturn (1);',
      '\telse',
      '\t\treturn (0);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_isalnum
Prototipo   : int ft_isalnum(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Devuelve 1 si c es alfanumérico (letra o dígito), y 0 si no lo es.`,
    trampas: [
      'Agrupar mal los paréntesis al combinar || y &&.',
      'Aceptar \'_\' o \'-\': ninguno es alfanumérico en C.',
    ],
    steps: [
      {
        tag: 'TRES ISLAS',
        titulo: 'Tres rangos válidos separados por puntuación',
        cuerpo: 'Los dígitos (48..57), las mayúsculas (65..90) y las minúsculas (97..122) forman tres islas válidas.',
        lines: [1, 3, 4],
        datos: [{ label: 'islas', valor: '0-9 | A-Z | a-z', activo: true }],
        caption: 'Tres ventanas independientes iluminadas sobre el eje ASCII.',
        scene: () => asciiScene(['0', '9', '@', 'A', 'Z', '_', 'a', 'z'], -1, (_c, i) => (i === 2 || i === 5 ? 'ghost' : 'accent'), [
          rangeWindow('w1', 0, 1, 0, '', { tone: 'ok' }),
          rangeWindow('w2', 3, 4, 0, '', { tone: 'info' }),
          rangeWindow('w3', 6, 7, 0, '', { tone: 'accent' }),
          badge('b', 0, 0, 'islas:', '0-9 · A-Z · a-z', { tone: 'accent' }),
        ]),
      },
      {
        tag: 'MINÚSCULA',
        titulo: 'Brazo 1: c = \'a\' (97) → return 1',
        cuerpo: 'La primera condición evalúa \'a\'..\'z\'. Si acierta, no necesita comprobar ni mayúsculas ni dígitos.',
        lines: [3, 5],
        datos: [
          { label: 'c', valor: "'a' (97)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: 'Cortocircuito en la isla de minúsculas.',
        scene: () => asciiScene(['0', '9', '@', 'A', 'Z', '_', 'a', 'z'], 6, (_c, i) => (i === 6 ? 'ok' : i === 7 ? 'accent' : 'base'), [
          rangeWindow('w3', 6, 7, 0, '', { tone: 'ok' }),
          pointer('pc', 6, 0, "'a' → 1", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'MAYÚSCULA',
        titulo: 'Brazo 2: c = \'Z\' (90) → return 1',
        cuerpo: 'Falla minúsculas, pero coincide con el límite superior de \'A\'..\'Z\'.',
        lines: [3, 5],
        datos: [
          { label: 'c', valor: "'Z' (90)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: 'Acierto en la isla de mayúsculas.',
        scene: () => asciiScene(['0', '9', '@', 'A', 'Z', '_', 'a', 'z'], 4, (_c, i) => (i === 4 ? 'ok' : i === 3 ? 'info' : 'base'), [
          rangeWindow('w2', 3, 4, 0, '', { tone: 'ok' }),
          pointer('pc', 4, 0, "'Z' → 1", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'DÍGITO',
        titulo: 'Brazo 3: c = \'9\' (57) → return 1',
        cuerpo: 'Falla letras, pero entra en el tercer brazo (c >= \'0\' && c <= \'9\').',
        lines: [4, 5],
        datos: [
          { label: 'c', valor: "'9' (57)", activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: 'Acierto en la isla de dígitos.',
        scene: () => asciiScene(['0', '9', '@', 'A', 'Z', '_', 'a', 'z'], 1, (_c, i) => (i === 1 ? 'ok' : i === 0 ? 'accent' : 'base'), [
          rangeWindow('w1', 0, 1, 0, '', { tone: 'ok' }),
          pointer('pc', 1, 0, "'9' → 1", { dy: 62, tone: 'ok' }),
          badge('r', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'SÍMBOLO',
        titulo: 'Trampa clásica: \'_\' (95) devuelve 0',
        cuerpo: 'Aunque \'_\' se usa en nombres de variables C, vive entre \'Z\' y \'a\'. Falla las tres islas y retorna 0.',
        aviso: 'Piénsalo como tres islas desconectadas (0-9, A-Z, a-z): todo lo que cae entre ellas —incluido \'_\'— devuelve 0.',
        lines: [6, 7],
        datos: [
          { label: 'c', valor: "'_' (95)", activo: true },
          { label: 'return', valor: '0 ✗', activo: true },
        ],
        caption: 'Ninguna isla contiene al guion bajo.',
        scene: () => asciiScene(['0', '9', '@', 'A', 'Z', '_', 'a', 'z'], 5, (_c, i) => (i === 5 ? 'err' : 'ghost'), [
          pointer('pc', 5, 0, "'_' = 95 → 0", { dy: 62, tone: 'err' }),
          badge('r', 0, 0, 'return:', '0 ✗', { tone: 'err' }),
        ]),
      },
    ],
  },

  ft_isascii: {
    titulo: 'ft_isascii',
    idea: 'Todo entero de 0 a 127 (inclusive) entra en los 7 bits del estándar ASCII.',
    code: [
      'int\tft_isascii(int c)',
      '{',
      '\treturn (c >= 0 && c <= 127);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_isascii
Prototipo   : int ft_isascii(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Comprueba si c cabe en el conjunto de caracteres ASCII de 7 bits (0 a 127).`,
    trampas: [
      'Excluir 0 (NUL) o 127 (DEL): ambos forman parte de los 128 códigos ASCII.',
      'Permitir negativos (-1 / EOF) o >= 128 (bytes UTF-8): deben devolver 0.',
    ],
    steps: [
      {
        tag: '7 BITS',
        titulo: 'El estándar ASCII ocupa exactamente 0..127 (2^7)',
        cuerpo: 'Con 7 bits podemos representar 128 códigos: del 0x00 (0) al 0x7F (127). Todo lo demás enciende el bit 8 o es negativo.',
        lines: [1, 3],
        datos: [{ label: 'rango', valor: '0 .. 127', activo: true }],
        caption: 'Ventana completa de 7 bits.',
        scene: () => asciiScene(['-1', '\\0', 'A', '~', '127', '128'], -1, (_c, i) => (i >= 1 && i <= 4 ? 'ok' : 'err'), [
          rangeWindow('wa', 1, 4, 0, '', { tone: 'ok' }),
          badge('b', 0, 0, 'ASCII 7 bits:', '0..127', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'NUL (0)',
        titulo: 'El byte 0 (\\0) es el límite inferior válido',
        cuerpo: '0 >= 0 && 0 <= 127 es verdadero. Aunque no se imprime, NUL es el primer carácter ASCII.',
        lines: [3],
        datos: [
          { label: 'c', valor: '0 (\\0)', activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: 'El cero es ASCII válido.',
        scene: () => asciiScene(['-1', '\\0', 'A', '~', '127', '128'], 1, (_c, i) => (i === 1 ? 'ok' : i >= 2 && i <= 4 ? 'base' : 'ghost'), [
          pointer('pc', 1, 0, '0 (NUL) → 1', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'DEL (127)',
        titulo: '127 (DEL) es el límite superior válido',
        cuerpo: '127 tiene todos los 7 bits bajos a 1 (0111 1111). Aunque no es imprimible, sí es ASCII.',
        aviso: 'Diferencia clave con isprint: 127 da 1 en isascii y 0 en isprint.',
        lines: [3],
        datos: [
          { label: 'c', valor: '127 (DEL)', activo: true },
          { label: 'return', valor: '1 ✓', activo: true },
        ],
        caption: '127 es el techo del ASCII de 7 bits.',
        scene: () => asciiScene(['-1', '\\0', 'A', '~', '127', '128'], 4, (_c, i) => (i === 4 ? 'ok' : i >= 1 && i <= 3 ? 'base' : 'ghost'), [
          pointer('pc', 4, 0, '127 (DEL) → 1', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'NEGATIVO',
        titulo: 'Valores negativos como -1 (EOF) devuelven 0',
        cuerpo: 'Al recibir int c, -1 no se convierte a unsigned. Falla c >= 0 y retorna 0.',
        lines: [3],
        datos: [
          { label: 'c', valor: '-1 (EOF)', activo: true },
          { label: 'return', valor: '0 ✗', activo: true },
        ],
        caption: 'Por debajo de 0 siempre devuelve 0.',
        scene: () => asciiScene(['-1', '\\0', 'A', '~', '127', '128'], 0, (_c, i) => (i === 0 ? 'err' : 'ghost'), [
          pointer('pc', 0, 0, '-1 → 0', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'return:', '0 ✗', { tone: 'err' }),
        ]),
      },
      {
        tag: 'BIT 8',
        titulo: 'Desde 128 en adelante (UTF-8 / extendido) devuelve 0',
        cuerpo: '128 = 1000 0000 en binario: usa el 8º bit, así que c <= 127 falla y devuelve 0.',
        lines: [3],
        datos: [
          { label: 'c', valor: '128', activo: true },
          { label: 'return', valor: '0 ✗', activo: true },
        ],
        caption: '128 ya requiere 8 bits y queda fuera.',
        scene: () => asciiScene(['-1', '\\0', 'A', '~', '127', '128'], 5, (_c, i) => (i === 5 ? 'err' : 'ghost'), [
          pointer('pc', 5, 0, '128 → 0', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'return:', '0 ✗', { tone: 'err' }),
        ]),
      },
    ],
  },

  ft_isprint: {
    titulo: 'ft_isprint',
    idea: 'Caracteres con representación visible: desde el espacio (32) hasta la virgulilla \'~\' (126).',
    code: [
      'int\tft_isprint(int c)',
      '{',
      '\treturn (c >= 32 && c <= 126);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_isprint
Prototipo   : int ft_isprint(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Comprueba si c es cualquier carácter imprimible, incluido el espacio (' ').`,
    trampas: [
      'Excluir el espacio (32): \' \' SÍ es imprimible; \'\\t\' (9) y \'\\n\' (10) NO.',
      'Confundir el tope 126 (\'~\') con 127 (DEL): DEL es de control y debe dar 0.',
    ],
    steps: [
      {
        tag: 'MAPA',
        titulo: 'Solo [32..126] dibujan algo en pantalla',
        cuerpo: 'Los códigos 0..31 y 127 son órdenes de control. El rango imprimible empieza en \' \' (32) y acaba en \'~\' (126).',
        lines: [1, 3],
        datos: [{ label: 'imprimible', valor: '32..126', activo: true }],
        caption: 'Ventana verde sobre el tramo imprimible.',
        scene: () => asciiScene(['\\t', '31', ' ', 'A', '~', '127'], -1, (_c, i) => (i >= 2 && i <= 4 ? 'ok' : 'err'), [
          rangeWindow('wp', 2, 4, 0, '', { tone: 'ok' }),
          badge('b', 0, 0, 'rango:', '32..126', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'CONTROL',
        titulo: 'Los caracteres de control (0..31) devuelven 0',
        cuerpo: 'Aunque \\t (9) y \\n (10) son ASCII y mueven el cursor, no se consideran imprimibles.',
        lines: [3],
        datos: [
          { label: "'\\t' (9)", valor: '0 ✗', activo: true },
          { label: '31 (US)', valor: '0 ✗', activo: false },
        ],
        caption: 'Todo código < 32 queda descartado.',
        scene: () => asciiScene(['\\t', '31', ' ', 'A', '~', '127'], 0, (_c, i) => (i <= 1 ? 'err' : 'ghost'), [
          pointer('pc', 0, 0, '\\t (9) → 0', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'control:', '0 ✗', { tone: 'err' }),
        ]),
      },
      {
        tag: 'ESPACIO',
        titulo: 'El espacio \' \' (32) SÍ es imprimible',
        cuerpo: 'El primer carácter imprimible de ASCII es el espacio (32). La expresión c >= 32 lo incluye y retorna 1.',
        lines: [3],
        datos: [
          { label: "' ' (32)", valor: '1 ✓', activo: true },
        ],
        caption: "El espacio (32) abre el rango imprimible.",
        scene: () => asciiScene(['\\t', '31', ' ', 'A', '~', '127'], 2, (_c, i) => (i === 2 ? 'ok' : i === 3 || i === 4 ? 'base' : 'ghost'), [
          rangeWindow('wp', 2, 4, 0, '', { tone: 'ok' }),
          pointer('pc', 2, 0, "espacio 32 ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'VIRGULILLA',
        titulo: 'Último imprimible: \'~\' (126)',
        cuerpo: 'De \' \' (32) hasta \'~\' (126) están todos los dígitos, letras y signos estándar.',
        lines: [3],
        datos: [
          { label: "'~' (126)", valor: '1 ✓', activo: true },
        ],
        caption: "'~' (126) cierra el rango válido.",
        scene: () => asciiScene(['\\t', '31', ' ', 'A', '~', '127'], 4, (_c, i) => (i === 4 ? 'ok' : i === 2 || i === 3 ? 'base' : 'ghost'), [
          rangeWindow('wp', 2, 4, 0, '', { tone: 'ok' }),
          pointer('pc', 4, 0, "'~' (126) ✓", { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '1 ✓', { tone: 'ok' }),
        ]),
      },
      {
        tag: 'DEL 127',
        titulo: 'Trampa: 127 (DEL) devuelve 0',
        cuerpo: '127 pasa ft_isascii, pero falla c <= 126 en ft_isprint porque DEL es un código de borrado, no un glifo.',
        aviso: 'Esta es la diferencia exacta entre 127 (isascii) y 126 (isprint).',
        lines: [3],
        datos: [{ label: '127 (DEL)', valor: '0 ✗', activo: true }],
        caption: 'DEL (127) está justo fuera por 1 byte.',
        scene: () => asciiScene(['\\t', '31', ' ', 'A', '~', '127'], 5, (_c, i) => (i === 5 ? 'err' : 'ghost'), [
          pointer('pc', 5, 0, 'DEL (127) → 0', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'return:', '0 ✗', { tone: 'err' }),
        ]),
      },
    ],
  },

  ft_toupper: {
    titulo: 'ft_toupper',
    idea: 'Si c está en [\'a\'..\'z\'], resta 32 para bajar a su mayúscula; el resto vuelve intacto.',
    code: [
      'int\tft_toupper(int c)',
      '{',
      "\tif (c >= 'a' && c <= 'z')",
      '\t\treturn (c - 32);',
      '\telse',
      '\t\treturn (c);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_toupper
Prototipo   : int ft_toupper(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Si c es una letra minúscula, devuelve su equivalente en mayúscula.
En caso contrario, devuelve c sin modificar.`,
    trampas: [
      'Restar 32 sin comprobar el rango \'a\'..\'z\': convertiría \'A\' en \'!\' o \'5\' en un carácter de control.',
      'Devolver 0 en vez de c cuando no es minúscula.',
    ],
    steps: [
      {
        tag: 'DISTANCIA 32',
        titulo: 'En ASCII, cada mayúscula está 32 códigos por debajo',
        cuerpo: '\'a\' es 97 y \'A\' es 65: 97 - 65 = 32 (el bit 5). Esa distancia fija sirve para las 26 letras del alfabeto inglés.',
        lines: [1, 3],
        datos: [{ label: "'a' - 'A'", valor: '32', activo: true }],
        caption: 'Dos carriles paralelos separados exactamente por 32.',
        scene: () => [
          ...charRow(['a', 'm', 'z'], { y: 0, prefix: 'lo', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['A', 'M', 'Z'], { y: 3, prefix: 'up', terminator: false, toneOf: () => 'info' }),
          arc('d0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '-32', { tone: 'accent' }),
          badge('b', 0, 0, 'salto:', '-32 (bit 5)', { tone: 'accent' }),
        ],
      },
      {
        tag: 'COMPROBAR',
        titulo: 'Comprobar que c está en [\'a\'..\'z\']: c = \'m\' (109)',
        cuerpo: 'Antes de restar, el if verifica 109 >= 97 && 109 <= 122. Es minúscula, así que entra en la rama de transformación.',
        lines: [3],
        datos: [
          { label: 'c', valor: "'m' (109)", activo: true },
          { label: 'es minús', valor: 'sí ✓', activo: true },
        ],
        caption: "Solo las celdas dentro de 'a'..'z' se transforman.",
        scene: () => [
          ...charRow(['a', 'm', 'z', 'A', '5', '@'], { terminator: false, toneOf: (_c, i) => (i === 1 ? 'accent' : i < 3 ? 'base' : 'ghost') }),
          rangeWindow('wl', 0, 2, 0, '', { tone: 'accent' }),
          pointer('pc', 1, 0, "c='m' (109)", { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'check:', "97 <= 109 <= 122", { tone: 'accent' }),
        ],
      },
      {
        tag: 'RESTA -32',
        titulo: 'return (109 - 32) → \'M\' (77)',
        cuerpo: 'Restar 32 apaga el bit 5 del byte y entrega el código 77 (\'M\').',
        lines: [4],
        datos: [{ label: 'return', valor: "'M' (77)", activo: true }],
        caption: "'m' (109) viaja directamente a 'M' (77).",
        scene: () => [
          ...charRow(['m'], { y: 0, prefix: 'in', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['M'], { y: 3, prefix: 'out', terminator: false, toneOf: () => 'ok' }),
          arc('tr', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '109 - 32', { tone: 'ok' }),
          badge('b', 0, 0, 'return:', "'M' (77) ✓", { tone: 'ok' }),
        ],
      },
      {
        tag: 'EXTREMOS',
        titulo: 'Bordes inclusivos: \'a\' → \'A\' y \'z\' → \'Z\'',
        cuerpo: 'Gracias a >= \'a\' y <= \'z\', tanto la primera letra (97→65) como la última (122→90) se convierten correctamente.',
        lines: [3, 4],
        datos: [
          { label: "'a'", valor: "97 → 65 ('A')", activo: true },
          { label: "'z'", valor: "122 → 90 ('Z')", activo: true },
        ],
        caption: 'Extremos del abecedario transformados sin fallo.',
        scene: () => [
          ...charRow(['a', 'z'], { y: 0, prefix: 'lo', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['A', 'Z'], { y: 3, prefix: 'up', terminator: false, toneOf: () => 'ok' }),
          arc('a1', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '-32', { tone: 'ok' }),
          arc('a2', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, '-32', { tone: 'ok' }),
          badge('b', 0, 0, 'bordes:', 'a→A · z→Z ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'INTACTO',
        titulo: 'Mayúsculas, dígitos o símbolos salen sin tocar',
        cuerpo: 'Si pasan \'A\', \'5\' o \'@\', el if falla y entra en else: return (c) devuelve el valor original intacto.',
        aviso: 'Aplicar ft_toupper dos veces seguidas sobre cualquier carácter da siempre el mismo resultado.',
        lines: [5, 6],
        datos: [{ label: "ft_toupper('5')", valor: "'5' (sin cambio)", activo: true }],
        caption: 'Todo lo que no es minúscula vuelve igual.',
        scene: () => [
          ...charRow(['A', '5', '@', '!'], { terminator: false, toneOf: (_c, i) => (i === 1 ? 'info' : 'base') }),
          pointer('pc', 1, 0, "'5' → '5'", { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'else:', 'return c intacto', { tone: 'info' }),
        ],
      },
    ],
  },

  ft_tolower: {
    titulo: 'ft_tolower',
    idea: 'Si c está en [\'A\'..\'Z\'], suma 32 para subir a su minúscula; el resto vuelve intacto.',
    code: [
      'int\tft_tolower(int c)',
      '{',
      "\tif (c >= 'A' && c <= 'Z')",
      '\t\treturn (c + 32);',
      '\telse',
      '\t\treturn (c);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_tolower
Prototipo   : int ft_tolower(int c);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Si c es una letra mayúscula, devuelve su equivalente en minúscula.
En caso contrario, devuelve c sin modificar.`,
    trampas: [
      'Sumar 32 a minúsculas o dígitos por no comprobar \'A\'..\'Z\'.',
      'Olvidar devolver c en la rama else.',
    ],
    steps: [
      {
        tag: 'DISTANCIA +32',
        titulo: 'Sumar 32 salta de mayúsculas (65..90) a minúsculas (97..122)',
        cuerpo: 'Es la operación simétrica de ft_toupper: enciende el bit 5 (+32) solo dentro del bloque \'A\'..\'Z\'.',
        lines: [1, 3],
        datos: [{ label: "'A' + 32", valor: "97 ('a')", activo: true }],
        caption: 'De carril mayúsculas a carril minúsculas sumando 32.',
        scene: () => [
          ...charRow(['A', 'M', 'Z'], { y: 0, prefix: 'up', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['a', 'm', 'z'], { y: 3, prefix: 'lo', terminator: false, toneOf: () => 'info' }),
          arc('d0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '+32', { tone: 'accent' }),
          badge('b', 0, 0, 'salto:', '+32 (bit 5)', { tone: 'accent' }),
        ],
      },
      {
        tag: 'COMPROBAR',
        titulo: 'Verificar rango [\'A\'..\'Z\']: c = \'M\' (77)',
        cuerpo: '77 está entre 65 y 90: entra en el if para transformarse.',
        lines: [3],
        datos: [
          { label: 'c', valor: "'M' (77)", activo: true },
          { label: 'en rango', valor: 'sí ✓', activo: true },
        ],
        caption: 'Ventana activa sobre el bloque mayúsculas.',
        scene: () => [
          ...charRow(['A', 'M', 'Z', 'a', '9', '['], { terminator: false, toneOf: (_c, i) => (i === 1 ? 'accent' : i < 3 ? 'base' : 'ghost') }),
          rangeWindow('wu', 0, 2, 0, '', { tone: 'accent' }),
          pointer('pc', 1, 0, "c='M' (77)", { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'check:', '65 <= 77 <= 90', { tone: 'accent' }),
        ],
      },
      {
        tag: 'SUMA +32',
        titulo: 'return (77 + 32) → \'m\' (109)',
        cuerpo: '77 + 32 = 109, que es exactamente la letra \'m\'.',
        lines: [4],
        datos: [{ label: 'return', valor: "'m' (109)", activo: true }],
        caption: "'M' se convierte en 'm'.",
        scene: () => [
          ...charRow(['M'], { y: 0, prefix: 'in', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['m'], { y: 3, prefix: 'out', terminator: false, toneOf: () => 'ok' }),
          arc('tr', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '77 + 32', { tone: 'ok' }),
          badge('b', 0, 0, 'return:', "'m' (109) ✓", { tone: 'ok' }),
        ],
      },
      {
        tag: 'EXTREMOS',
        titulo: 'Extremos \'A\' (65→97) y \'Z\' (90→122)',
        cuerpo: 'Ambos bordes del abecedario mayúsculo pasan limpiamente a \'a\' y \'z\'.',
        lines: [3, 4],
        datos: [
          { label: "'A'", valor: "65 → 97 ('a')", activo: true },
          { label: "'Z'", valor: "90 → 122 ('z')", activo: true },
        ],
        caption: 'Bordes inclusivos funcionando.',
        scene: () => [
          ...charRow(['A', 'Z'], { y: 0, prefix: 'up', terminator: false, toneOf: () => 'accent' }),
          ...charRow(['a', 'z'], { y: 3, prefix: 'lo', terminator: false, toneOf: () => 'ok' }),
          arc('a1', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '+32', { tone: 'ok' }),
          arc('a2', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, '+32', { tone: 'ok' }),
          badge('b', 0, 0, 'bordes:', 'A→a · Z→z ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'INTACTO',
        titulo: 'Minúsculas, dígitos o \'[\' salen iguales',
        cuerpo: 'Si c ya era \'m\' o \'[\' (91), falla el if y return (c) lo devuelve tal cual.',
        aviso: 'Solo las 26 mayúsculas (\'A\'..\'Z\') se desplazan +32; cualquier otro valor sale sin tocar.',
        lines: [5, 6],
        datos: [{ label: "ft_tolower('[')", valor: "'[' (sin cambio)", activo: true }],
        caption: 'Solo cambian las mayúsculas.',
        scene: () => [
          ...charRow(['m', '9', '[', '?'], { terminator: false, toneOf: (_c, i) => (i === 0 ? 'info' : 'base') }),
          pointer('pc', 0, 0, "'m' → 'm'", { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'else:', 'return c intacto', { tone: 'info' }),
        ],
      },
    ],
  },

  // ── Memoria cruda (6) ───────────────────────────────────────────────────────
  ft_memset: {
    titulo: 'ft_memset',
    idea: 'Pintar exactamente n bytes consecutivos con (unsigned char)c usando un cursor p, y devolver la dirección original s.',
    code: [
      '#include "libft.h"',
      '',
      'void\t*ft_memset(void *s, int c, size_t n)',
      '{',
      '\tunsigned char\t*p;',
      '',
      '\tp = s;',
      '\twhile (n-- > 0)',
      '\t\t*p++ = (unsigned char) c;',
      '\treturn (s);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_memset
Prototipo   : void *ft_memset(void *s, int c, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Rellena los primeros n bytes de la zona de memoria apuntada por s con el byte
constante c (convertido a unsigned char). Devuelve un puntero a s.`,
    trampas: [
      'Devolver p al final en lugar de s: p habrá avanzado n bytes y apuntará al final del rango relleno.',
      'No convertir a unsigned char *: en C estándar no se puede hacer aritmética ni desreferenciar un void *.',
      'Creer que rellena elementos int completos con un valor: rellena BYTE a BYTE.',
    ],
    steps: [
      {
        tag: 'PREPARAR',
        titulo: 'Anclar s al origen y crear el cursor móvil p',
        cuerpo: 'Convertimos void *s en unsigned char *p = s para caminar de 1 en 1 byte. s permanece fijo en el byte 0 para poder devolverlo al final.',
        lines: [3, 5, 7],
        datos: [
          { label: 'c', valor: "'*' (42)", activo: false },
          { label: 'n', valor: '4 bytes', activo: true },
        ],
        caption: 'Ventana de n = 4 bytes objetivo sobre un buffer de 6.',
        scene: () => [
          ...charRow('ABCDEF', { terminator: false, toneOf: (_c, i) => (i < 4 ? 'warn' : 'base') }),
          rangeWindow('wm', 0, 3, 0, '', { tone: 'accent' }),
          pointer('ps', 0, 0, 's (ancla)', { dy: -82, tone: 'info' }),
          pointer('pp', 0, 0, 'p', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'n =', '4 restantes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'BYTE 0',
        titulo: 'Primera escritura: *p++ = \'*\' y n baja a 3',
        cuerpo: 'n-- evalúa 4 > 0 (verdadero) y baja n a 3. Luego *p++ escribe \'*\' en [0] y desliza p hacia [1].',
        lines: [8, 9],
        datos: [
          { label: 's[0]', valor: "'*' (escrito)", activo: true },
          { label: 'n', valor: '3', activo: true },
        ],
        caption: 'Primer byte pintado; p avanza a la celda 1.',
        scene: () => [
          ...charRow('*BCDEF', {
            terminator: false,
            toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : i < 4 ? 'warn' : 'base'),
            pipsOf: (_c, i) => (i === 0 ? 1 : 0),
          }),
          rangeWindow('wm', 0, 3, 0, '', { tone: 'accent' }),
          pointer('ps', 0, 0, 's', { dy: -82, tone: 'info' }),
          pointer('pp', 1, 0, 'p', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'n =', '3 restantes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'BYTES 1–2',
        titulo: 'El bucle avanza sin mirar el contenido ni buscar \\0',
        cuerpo: 'Se escriben [1] y [2]. memset ignora qué había antes o si había bytes nulos: solo obedece al contador n.',
        lines: [8, 9],
        datos: [
          { label: 'escritos', valor: '3 bytes', activo: true },
          { label: 'n', valor: '1', activo: true },
        ],
        caption: 'Tres bytes pintados; queda una única iteración.',
        scene: () => [
          ...charRow('***DEF', {
            terminator: false,
            toneOf: (_c, i) => (i < 3 ? 'ok' : i === 3 ? 'accent' : 'base'),
            pipsOf: (_c, i) => (i < 3 ? 1 : 0),
          }),
          rangeWindow('wm', 0, 3, 0, '', { tone: 'accent' }),
          pointer('ps', 0, 0, 's', { dy: -82, tone: 'info' }),
          pointer('pp', 3, 0, 'p', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'n =', '1 restante', { tone: 'warn' }),
        ],
      },
      {
        tag: 'ÚLTIMO BYTE',
        titulo: 'Cuarta escritura: [3] = \'*\' y n llega a 0',
        cuerpo: 'n-- evalúa 1 > 0 y baja n a 0. Escribe el cuarto byte en [3] y p queda apuntando a [4] (\'E\').',
        lines: [8, 9],
        datos: [
          { label: 'escritos', valor: '4 / 4', activo: true },
          { label: 'n', valor: '0', activo: true },
        ],
        caption: 'Los 4 bytes objetivo ya están pintados.',
        scene: () => [
          ...charRow('****EF', {
            terminator: false,
            toneOf: (_c, i) => (i < 4 ? 'ok' : 'base'),
            pipsOf: (_c, i) => (i < 4 ? 1 : 0),
          }),
          rangeWindow('wm', 0, 3, 0, '', { tone: 'ok' }),
          pointer('ps', 0, 0, 's', { dy: -82, tone: 'info' }),
          pointer('pp', 4, 0, 'p (paró)', { dy: 62, tone: 'warn' }),
          badge('bn', 0, 0, 'n =', '0 · fin bucle', { tone: 'ok' }),
        ],
      },
      {
        tag: 'COLA INTACTA',
        titulo: 'Los bytes [4] y [5] no se han tocado',
        cuerpo: 'Como la condición n-- > 0 ya es falsa, el bucle se detiene. \'E\' y \'F\' conservan sus valores originales.',
        lines: [8],
        datos: [{ label: 's[4..5]', valor: "'E', 'F' intactos", activo: true }],
        caption: 'Frontera estricta en n = 4.',
        scene: () => [
          ...charRow('****EF', {
            terminator: false,
            toneOf: (_c, i) => (i < 4 ? 'ok' : 'info'),
          }),
          rangeWindow('wm', 0, 3, 0, '', { tone: 'ok' }),
          pointer('ps', 0, 0, 's', { dy: -82, tone: 'info' }),
          pointer('pp', 4, 0, 'no se toca E,F', { dy: 62, tone: 'info' }),
          badge('bn', 0, 0, 'protegido:', 's[4..5]', { tone: 'info' }),
        ],
      },
      {
        tag: 'RETORNO s',
        titulo: 'return (s), nunca return (p)',
        cuerpo: 'Devolvemos s (posición 0), NO p (posición 4). Así el llamador recibe el principio de su buffer.',
        aviso: 'Si te pasan c = 0x1FF, el cast (unsigned char)c recorta al byte bajo (0xFF = 255).',
        lines: [10],
        datos: [{ label: 'return', valor: 's (offset 0)', activo: true }],
        caption: 'Devuelve siempre el puntero base s.',
        scene: () => [
          ...charRow('****EF', { terminator: false, toneOf: (_c, i) => (i < 4 ? 'ok' : 'base') }),
          pointer('ps', 0, 0, 'return s ✓', { dy: 62, tone: 'ok' }),
          badge('br', 0, 0, 'return:', 's (inicio) ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_bzero: {
    titulo: 'ft_bzero',
    idea: 'Escribir byte 0x00 (\\0) en los primeros n bytes de memoria sin devolver valor.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_bzero(void *s, size_t n)',
      '{',
      '\tchar\t*p;',
      '\tsize_t\ti;',
      '',
      '\ti = 0;',
      '\tp = (char *)s;',
      '\twhile (i < n)',
      '\t{',
      '\t\tp[i] = 0;',
      '\t\ti++;',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_bzero
Prototipo   : void ft_bzero(void *s, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Borra los datos de los n bytes de memoria que empiezan en la ubicación apuntada
por s, escribiendo ceros (bytes '\\0') en esa área.`,
    trampas: [
      'Usar int i en lugar de size_t i: comparar int con size_t falla bajo -Wall -Wextra -Werror.',
      'Detenerse si p[i] ya vale 0: hay que recorrer todos los índices i < n.',
    ],
    steps: [
      {
        tag: 'BASURA INICIAL',
        titulo: 'Convertir void *s a char *p e iniciar i = 0',
        cuerpo: 'Tenemos 5 bytes en memoria y queremos limpiar exactamente n = 4. Con n == 0, i < n es falso y no toca nada.',
        lines: [3, 8, 9],
        datos: [
          { label: 'i', valor: '0', activo: true },
          { label: 'n', valor: '4', activo: false },
        ],
        caption: 'Buffer con datos previos antes de limpiar.',
        scene: () => [
          ...charRow('ABCDE', { terminator: false, toneOf: (_c, i) => (i < 4 ? 'warn' : 'base') }),
          rangeWindow('wb', 0, 3, 0, '', { tone: 'warn' }),
          pointer('pi', 0, 0, 'i = 0', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'objetivo:', 'n = 4 bytes', { tone: 'warn' }),
        ],
      },
      {
        tag: 'LIMPIA [0]',
        titulo: 'p[0] = 0 y avanza i → 1',
        cuerpo: 'Sobrescribe el primer byte con 0x00 (\'\\0\') e incrementa i.',
        lines: [10, 12, 13],
        datos: [
          { label: 'p[0]', valor: '0x00', activo: true },
          { label: 'i', valor: '1', activo: true },
        ],
        caption: 'Primer byte puesto a cero.',
        scene: () => [
          ...charRow(['\\0', 'B', 'C', 'D', 'E'], {
            terminator: false,
            toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : i < 4 ? 'warn' : 'base'),
          }),
          rangeWindow('wb', 0, 3, 0, '', { tone: 'accent' }),
          pointer('pi', 1, 0, 'i = 1', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'p[0] =', '0x00', { tone: 'ok' }),
        ],
      },
      {
        tag: 'AVANCE',
        titulo: 'Limpia [1] y [2]: el índice se acerca a n',
        cuerpo: 'Sin importar qué bytes hubiera antes, todos se ponen a 0x00.',
        lines: [10, 12, 13],
        datos: [
          { label: 'limpiados', valor: '3 / 4', activo: true },
          { label: 'i', valor: '3', activo: true },
        ],
        caption: 'Tres primeros bytes borrados; falta el índice 3.',
        scene: () => [
          ...charRow(['\\0', '\\0', '\\0', 'D', 'E'], {
            terminator: false,
            toneOf: (_c, i) => (i < 3 ? 'ok' : i === 3 ? 'accent' : 'base'),
          }),
          rangeWindow('wb', 0, 3, 0, '', { tone: 'accent' }),
          pointer('pi', 3, 0, 'i = 3', { dy: 62, tone: 'accent' }),
          badge('bn', 0, 0, 'i < n:', '3 < 4', { tone: 'accent' }),
        ],
      },
      {
        tag: 'BORDE i == n',
        titulo: 'Limpia [3], i sube a 4 y el bucle termina',
        cuerpo: 'Con i = 4, la condición 4 < 4 falla y se detiene justo antes de tocar \'E\'.',
        aviso: 'ft_bzero es idéntico a ft_memset(s, 0, n) pero sin valor de retorno (void).',
        lines: [10, 12, 13],
        datos: [
          { label: 'i', valor: '4 == n', activo: true },
          { label: 's[4]', valor: "'E' intacta", activo: true },
        ],
        caption: 'Exactamente n = 4 bytes puestos a cero.',
        scene: () => [
          ...charRow(['\\0', '\\0', '\\0', '\\0', 'E'], {
            terminator: false,
            toneOf: (_c, i) => (i < 4 ? 'ok' : 'info'),
          }),
          rangeWindow('wb', 0, 3, 0, '', { tone: 'ok' }),
          pointer('pi', 4, 0, 'i = 4 (para)', { dy: 62, tone: 'ok' }),
          badge('bn', 0, 0, 'bucle:', '4 < 4 falso', { tone: 'ok' }),
        ],
      },
      {
        tag: 'VOID',
        titulo: 'Retorno void: modifica la memoria directamente',
        cuerpo: 'A diferencia de ft_memset, ft_bzero no retorna ningún puntero.',
        lines: [14, 15],
        datos: [{ label: 'resultado', valor: '4 bytes a 0 ✓', activo: true }],
        caption: 'Memoria limpia y s[4] preservado.',
        scene: () => [
          ...charRow(['\\0', '\\0', '\\0', '\\0', 'E'], {
            terminator: false,
            toneOf: (_c, i) => (i < 4 ? 'ok' : 'base'),
          }),
          rangeWindow('wb', 0, 3, 0, '', { tone: 'ok' }),
          badge('bn', 0, 0, 'void:', 'limpio ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_memcpy: {
    titulo: 'ft_memcpy',
    idea: 'Copiar exactamente n bytes crudos de src a dest sin detenerse en \\0 (requiere áreas sin solape).',
    code: [
      '#include "libft.h"',
      '',
      'void\t*ft_memcpy(void *dest, const void *src, size_t n)',
      '{',
      '\tunsigned char\t*pdest;',
      '\tunsigned char\t*psrc;',
      '',
      '\tif (!dest && !src)',
      '\t\treturn (NULL);',
      '\tpdest = (unsigned char *)dest;',
      '\tpsrc = (unsigned char *)src;',
      '\twhile (n--)',
      '\t\t*pdest++ = *psrc++;',
      '\treturn (dest);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_memcpy
Prototipo   : void *ft_memcpy(void *dest, const void *src, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Copia n bytes del área de memoria src al área de memoria dest. Las áreas no
deben solaparse (para eso existe ft_memmove). Devuelve dest.`,
    trampas: [
      'Detener la copia en \'\\0\': memcpy es para memoria binaria y debe copiar los n bytes completos aunque haya ceros en medio.',
      'No comprobar if (!dest && !src) return (NULL) cuando ambos punteros son nulos.',
      'Usarlo con áreas solapadas: puede sobrescribir bytes de src antes de leerlos.',
    ],
    steps: [
      {
        tag: 'GUARDIA',
        titulo: 'Comprobar NULL doble y preparar punteros de 1 byte',
        cuerpo: 'Si ambos punteros son NULL retornamos NULL. Convertimos ambos a unsigned char * para copiar byte a byte sin signo.',
        lines: [3, 8, 9, 10, 11],
        datos: [
          { label: 'n', valor: '4', activo: true },
          { label: 'guardia', valor: '!dest && !src → NULL', activo: false },
        ],
        caption: 'Origen src arriba; destino dest con basura abajo.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: () => 'base' }),
          ...charRow(['?', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ghost' }),
          pointer('ps', 0, 0, 'psrc', { dy: -82, tone: 'accent' }),
          pointer('pd', 0, 3, 'pdest', { dy: 62, tone: 'info' }),
          badge('bn', 0, 0, 'n =', '4 bytes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'BYTE 0',
        titulo: 'Copia byte 0 (\'A\') y avanza ambos punteros',
        cuerpo: '*pdest++ = *psrc++ copia el byte \'A\' y desplaza tanto psrc como pdest al índice 1.',
        lines: [12, 13],
        datos: [
          { label: 'copiado', valor: "dest[0] = 'A'", activo: true },
          { label: 'n', valor: '3', activo: true },
        ],
        caption: 'Primer byte copiado de src[0] a dest[0].',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: (_c, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          ...charRow(['A', '?', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i === 0 ? 'ok' : 'ghost') }),
          arc('c0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, "'A'", { tone: 'ok' }),
          pointer('ps', 1, 0, 'psrc', { dy: -82, tone: 'accent' }),
          pointer('pd', 1, 3, 'pdest', { dy: 62, tone: 'info' }),
          badge('bn', 0, 0, 'n =', '3 restantes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'NO PARA EN \\0',
        titulo: 'Byte 1 es \\0: lo copia y SIGUE adelante',
        cuerpo: 'Aquí está la diferencia vital con strcpy: el byte 0x00 es un dato más. Se copia a dest[1] y el bucle continúa.',
        lines: [12, 13],
        datos: [
          { label: 'dest[1]', valor: '0x00 (\\0)', activo: true },
          { label: 'n', valor: '2', activo: true },
        ],
        caption: 'El terminador nulo NO frena a memcpy.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'base') }),
          ...charRow(['A', '\\0', '?', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'ghost') }),
          arc('c1', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, "copia '\\0'", { tone: 'accent' }),
          pointer('ps', 2, 0, 'psrc', { dy: -82, tone: 'accent' }),
          pointer('pd', 2, 3, 'pdest', { dy: 62, tone: 'info' }),
          badge('bn', 0, 0, 'n =', '2 restantes', { tone: 'warn' }),
        ],
      },
      {
        tag: 'BYTE 2',
        titulo: 'Copia \'B\' tras el \\0',
        cuerpo: 'Los bytes posteriores al cero también se transfieren fielmente.',
        lines: [12, 13],
        datos: [
          { label: 'dest[2]', valor: "'B'", activo: true },
          { label: 'n', valor: '1', activo: true },
        ],
        caption: 'Copia byte 2 (\'B\') sobre dest[2].',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: (_c, i) => (i < 3 ? 'ok' : 'accent') }),
          ...charRow(['A', '\\0', 'B', '?'], { y: 3, prefix: 'd', terminator: false, toneOf: (_c, i) => (i < 3 ? 'ok' : 'ghost') }),
          arc('c2', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, "'B'", { tone: 'ok' }),
          pointer('ps', 3, 0, 'psrc', { dy: -82, tone: 'accent' }),
          pointer('pd', 3, 3, 'pdest', { dy: 62, tone: 'info' }),
          badge('bn', 0, 0, 'n =', '1 restante', { tone: 'warn' }),
        ],
      },
      {
        tag: 'BYTE 3',
        titulo: 'Último byte (\'C\') y n llega a 0',
        cuerpo: 'Copia \'C\' en dest[3]. Al evaluarse while (n--) cuando n ya es 0, el bucle termina.',
        lines: [12, 13],
        datos: [{ label: 'n', valor: '0', activo: true }],
        caption: 'Los 4 bytes binarios están replicados.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: () => 'ok' }),
          ...charRow(['A', '\\0', 'B', 'C'], { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ok' }),
          arc('c3', { x: 3, y: 0, z: 1 }, { x: 3, y: 3, z: 1 }, "'C'", { tone: 'ok' }),
          badge('bn', 0, 0, 'copiados:', '4 / 4 bytes', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'Devuelve dest (no pdest)',
        cuerpo: 'Retorna la dirección inicial de dest. Recuerda: si src y dest se solapan en memoria, usa ft_memmove en su lugar.',
        aviso: 'Con n = 0 no copia ningún byte y devuelve dest tal cual.',
        lines: [14],
        datos: [{ label: 'return', valor: 'dest ✓', activo: true }],
        caption: 'Retorna dest al inicio del bloque copiado.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'C'], { y: 0, prefix: 's', terminator: false, toneOf: () => 'base' }),
          ...charRow(['A', '\\0', 'B', 'C'], { y: 3, prefix: 'd', terminator: false, toneOf: () => 'ok' }),
          pointer('pd', 0, 3, 'return dest ✓', { dy: 62, tone: 'ok' }),
          badge('br', 0, 0, 'return:', 'dest ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_memmove: {
    titulo: 'ft_memmove',
    idea: 'Elegir la dirección de copia (adelante si dest < src, atrás si dest > src) para sobrevivir a cualquier solapamiento sin buffer extra.',
    code: [
      '#include "libft.h"',
      '',
      'void\t*ft_memmove(void *dest, const void *src, size_t n)',
      '{',
      '\tchar\t\t*pdest;',
      '\tconst char\t*psrc;',
      '',
      '\tif (!dest && !src)',
      '\t\treturn (NULL);',
      '\tpdest = dest;',
      '\tpsrc = src;',
      '\tif (pdest < psrc)',
      '\t{',
      '\t\twhile (n--)',
      '\t\t\t*pdest++ = *psrc++;',
      '\t}',
      '\telse',
      '\t{',
      '\t\tpdest += n;',
      '\t\tpsrc += n;',
      '\t\twhile (n--)',
      '\t\t\t*(--pdest) = *(--psrc);',
      '\t}',
      '\treturn (dest);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_memmove
Prototipo   : void *ft_memmove(void *dest, const void *src, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Copia n bytes desde src hacia dest. Las áreas de memoria pueden solaparse:
la copia ocurre como si primero se pasara a un buffer temporal.`,
    trampas: [
      'Copiar siempre hacia delante cuando dest > src: pisa la cola de src antes de haberla leído.',
      'En la copia hacia atrás, usar *pdest-- en lugar de *(--pdest) escribiría 1 byte fuera por la derecha.',
      'Reservar un buffer temporal con malloc: malloc NO está permitido en ft_memmove!',
    ],
    steps: [
      {
        tag: 'SOLAPE',
        titulo: 'Mismo buffer: src [0..2] y dest [2..4] chocan en [2]',
        cuerpo: 'Queremos mover "ABC" dos posiciones a la derecha dentro del mismo array de 5 bytes. El índice 2 (\'C\') pertenece tanto al final de src como al inicio de dest.',
        lines: [3, 8, 10, 11],
        datos: [
          { label: 'src', valor: '[0..2] ("ABC")', activo: true },
          { label: 'dest', valor: '[2..4]', activo: true },
        ],
        caption: 'La celda 2 es el punto de colisión entre src y dest.',
        scene: () => [
          ...charRow('ABCxy', {
            terminator: false,
            toneOf: (_c, i) => (i === 2 ? 'warn' : i < 2 ? 'info' : 'base'),
          }),
          rangeWindow('ws', 0, 2, 0, '', { tone: 'info' }),
          rangeWindow('wd', 2, 4, 0, '', { tone: 'warn' }),
          pointer('ps', 0, 0, 'src', { dy: -82, tone: 'info' }),
          pointer('pd', 2, 0, 'dest', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'pdest > psrc:', '¡solape en [2]!', { tone: 'warn' }),
        ],
      },
      {
        tag: 'PELIGRO',
        titulo: 'Trampa: copiar hacia delante machaca la \'C\'',
        cuerpo: 'Si usáramos memcpy, copiar [0] \'A\' → [2] destruiría la \'C\' original antes de leerla. El buffer acabaría corrupto: "ABABA" en vez de "ABABC".',
        aviso: 'Nunca copies hacia delante cuando dest está a la derecha de src.',
        lines: [12, 14, 15],
        datos: [{ label: 'con memcpy', valor: '"ABABA" (corrupto!)', activo: true }],
        caption: 'Escribir \'A\' en [2] destruye la \'C\' antes de copiarla.',
        scene: () => [
          ...charRow('ABABA', {
            terminator: false,
            toneOf: (_c, i) => (i >= 2 ? 'err' : 'base'),
          }),
          arc('bad', { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, 'pisa C!', { tone: 'err' }),
          badge('b', 0, 0, 'hacia delante:', 'corrupción ✗', { tone: 'err' }),
        ],
      },
      {
        tag: 'SALTO +N',
        titulo: 'pdest >= psrc → saltamos al final (+ n)',
        cuerpo: 'Como pdest > psrc, entramos en else. Sumamos n = 3 a ambos punteros para colocarnos justo DESPUÉS del último byte de cada rango.',
        lines: [17, 19, 20],
        datos: [
          { label: 'psrc', valor: 'src + 3', activo: true },
          { label: 'pdest', valor: 'dest + 3', activo: true },
        ],
        caption: 'Ambos punteros se colocan al borde derecho para retroceder.',
        scene: () => [
          ...charRow('ABCxy', { terminator: false, toneOf: (_c, i) => (i === 2 ? 'accent' : 'base') }),
          pointer('ps', 3, 0, 'psrc+3', { dy: -82, tone: 'info' }),
          pointer('pd', 5, 0, 'pdest+3', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'estrategia:', 'copiar atrás ←', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ATRÁS 1',
        titulo: 'Paso 1: *(--pdest) = *(--psrc) salva \'C\' en [4]',
        cuerpo: 'Pre-decremento baja psrc a [2] y pdest a [4], copiando \'C\' a salvo en [4]. Ahora nadie depende ya del valor de [2].',
        lines: [21, 22],
        datos: [
          { label: 'n', valor: '2', activo: true },
          { label: 'copia', valor: "src[2] 'C' → dest[4]", activo: true },
        ],
        caption: 'La \'C\' viaja a [4] antes de que nadie toque [2].',
        scene: () => [
          ...charRow('ABCxC', { terminator: false, toneOf: (_c, i) => (i === 4 ? 'ok' : i === 2 ? 'accent' : 'base') }),
          arc('mv1', { x: 2, y: 0, z: 1 }, { x: 4, y: 0, z: 1 }, "salva 'C'", { tone: 'ok' }),
          pointer('ps', 2, 0, 'psrc', { dy: 62, tone: 'info' }),
          pointer('pd', 4, 0, 'pdest', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'n =', '2 restantes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ATRÁS 2',
        titulo: 'Paso 2: retrocede 1 y copia \'B\' de [1] → [3]',
        cuerpo: 'psrc pasa a [1] (\'B\') y pdest a [3] (\'x\'). Escribe \'B\' en [3].',
        lines: [21, 22],
        datos: [
          { label: 'n', valor: '1', activo: true },
          { label: 'copia', valor: "src[1] 'B' → dest[3]", activo: true },
        ],
        caption: 'La \'B\' se coloca en el índice 3.',
        scene: () => [
          ...charRow('ABCBC', { terminator: false, toneOf: (_c, i) => (i >= 3 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          arc('mv2', { x: 1, y: 0, z: 1 }, { x: 3, y: 0, z: 1 }, "copia 'B'", { tone: 'ok' }),
          pointer('ps', 1, 0, 'psrc', { dy: 62, tone: 'info' }),
          pointer('pd', 3, 0, 'pdest', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'n =', '1 restante', { tone: 'warn' }),
        ],
      },
      {
        tag: 'ATRÁS 3',
        titulo: 'Paso 3: copia \'A\' de [0] → [2] sin daño',
        cuerpo: 'psrc pasa a [0] y pdest a [2]. Ahora sí podemos sobrescribir [2] con \'A\' porque \'C\' ya estaba a salvo en [4].',
        lines: [21, 22],
        datos: [
          { label: 'n', valor: '0', activo: true },
          { label: 'buffer', valor: '"ABABC" ✓', activo: true },
        ],
        caption: 'Los 3 bytes movidos sin corromper ningún dato.',
        scene: () => [
          ...charRow('ABABC', { terminator: false, toneOf: (_c, i) => (i >= 2 ? 'ok' : 'base') }),
          arc('mv3', { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, "copia 'A'", { tone: 'ok' }),
          pointer('pd', 2, 0, 'pdest', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'resultado:', '"ABABC" ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'Si pdest < psrc habría copiado adelante; retorna dest',
        cuerpo: 'Con ambas ramas cubiertas, memmove funciona en O(1) espacio para cualquier solapamiento y devuelve dest.',
        lines: [12, 24],
        datos: [{ label: 'return', valor: 'dest ✓', activo: true }],
        caption: 'Resultado final "ABABC" en tiempo O(n) y espacio O(1).',
        scene: () => [
          ...charRow('ABABC', { terminator: false, toneOf: (_c, i) => (i >= 2 ? 'ok' : 'base') }),
          rangeWindow('wd', 2, 4, 0, '', { tone: 'ok' }),
          pointer('pd', 2, 0, 'return dest ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'O(n) / O(1):', '"ABABC" ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_memchr: {
    titulo: 'ft_memchr',
    idea: 'Buscar el primer byte igual a (unsigned char)c en n bytes sin parar en \\0.',
    code: [
      '#include "libft.h"',
      '',
      'void\t*ft_memchr(const void *s, int c, size_t n)',
      '{',
      '\tconst unsigned char\t*str;',
      '',
      '\tstr = s;',
      '\twhile (n > 0)',
      '\t{',
      '\t\tif (*str == (unsigned char)c)',
      '\t\t\treturn ((void *)str);',
      '\t\tstr++;',
      '\t\tn--;',
      '\t}',
      '\treturn (NULL);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_memchr
Prototipo   : void *ft_memchr(const void *s, int c, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Examina los primeros n bytes del área de memoria s buscando la primera aparición
de (unsigned char)c. Devuelve un puntero al byte coincidente o NULL.`,
    trampas: [
      'Detener el bucle en *str == \'\\0\': memchr busca en buffers binarios y sigue tras un \\0 mientras n > 0.',
      'No hacer cast (unsigned char)c: si c = 256 + \'b\', solo debe compararse el byte bajo.',
    ],
    steps: [
      {
        tag: 'VENTANA N',
        titulo: 'Buscar \'Z\' en los primeros n = 5 bytes',
        cuerpo: 'Preparamos const unsigned char *str = s. La ventana de búsqueda abarca los 5 bytes, aunque haya un \\0 en el índice 1.',
        lines: [3, 7, 8],
        datos: [
          { label: 'c', valor: "'Z'", activo: true },
          { label: 'n', valor: '5', activo: true },
        ],
        caption: 'Bloque binario de 5 bytes con \\0 intermedio.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'Z', 'C'], { terminator: false, toneOf: (_c, i) => (i === 3 ? 'info' : 'base') }),
          rangeWindow('wm', 0, 4, 0, '', { tone: 'accent' }),
          pointer('ps', 0, 0, 'str', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'busca:', "'Z' en n=5", { tone: 'accent' }),
        ],
      },
      {
        tag: 'DESCARTE',
        titulo: 'Byte 0 (\'A\') != \'Z\' → str++, n--',
        cuerpo: 'No coincide, así que str avanza al índice 1 y n baja de 5 a 4.',
        lines: [10, 12, 13],
        datos: [
          { label: '*str', valor: "'A' != 'Z'", activo: true },
          { label: 'n', valor: '4', activo: true },
        ],
        caption: 'Avanza al índice 1.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'Z', 'C'], { terminator: false, toneOf: (_c, i) => (i === 0 ? 'ghost' : i === 1 ? 'warn' : 'base') }),
          pointer('ps', 1, 0, 'str', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'n =', '4 restantes', { tone: 'warn' }),
        ],
      },
      {
        tag: 'SALTA \\0',
        titulo: 'Cruza el \\0 sin parar (diferencia clave vs strchr)',
        cuerpo: 'En índice 1, *str es 0 y (unsigned char)\'Z\' es 90. Como n aún es 4, sigue hacia el índice 2 y 3.',
        aviso: 'Las funciones mem* trabajan con memoria cruda y un contador n: nunca se detienen al ver un byte 0x00.',
        lines: [8, 10, 12, 13],
        datos: [
          { label: '*str', valor: '\\0 (0) != 90', activo: true },
          { label: 'n', valor: '3 → 2', activo: true },
        ],
        caption: 'strchr habría parado en [1]; memchr continúa.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'Z', 'C'], { terminator: false, toneOf: (_c, i) => (i < 2 ? 'ghost' : i === 2 ? 'accent' : 'base') }),
          pointer('ps', 2, 0, 'str (tras \\0)', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'n =', '3 restantes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'MATCH',
        titulo: 'Encuentra \'Z\' en [3] y retorna ((void *)str)',
        cuerpo: '*str == (unsigned char)\'Z\' es cierto. Retorna la dirección exacta &s[3] sin mirar el byte 4.',
        lines: [10, 11],
        datos: [{ label: 'return', valor: '&s[3] ✓', activo: true }],
        caption: 'Retorno inmediato en el primer byte coincidente.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'Z', 'C'], { terminator: false, toneOf: (_c, i) => (i < 3 ? 'ghost' : i === 3 ? 'ok' : 'base') }),
          pointer('ps', 3, 0, 'return str ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'match:', '&s[3] ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'LÍMITE N',
        titulo: 'Si n hubiera sido 3, habría agotado n y devuelto NULL',
        cuerpo: 'Si n llega a 0 antes de ver c (o si n == 0 desde el inicio), sale del bucle y retorna NULL.',
        lines: [8, 15],
        datos: [{ label: 'si n == 3', valor: 'return NULL', activo: true }],
        caption: 'Nunca lee fuera de los n bytes permitidos.',
        scene: () => [
          ...charRow(['A', '\\0', 'B', 'Z', 'C'], { terminator: false, toneOf: (_c, i) => (i < 3 ? 'ghost' : 'err') }),
          rangeWindow('wm', 0, 2, 0, '', { tone: 'err' }),
          badge('b', 0, 0, 'si n=3:', 'return NULL', { tone: 'err' }),
        ],
      },
    ],
  },

  ft_memcmp: {
    titulo: 'ft_memcmp',
    idea: 'Comparar n bytes sin signo de s1 y s2; devolver *p1 - *p2 en la primera diferencia.',
    code: [
      '#include "libft.h"',
      '',
      'int\tft_memcmp(const void *s1, const void *s2, size_t n)',
      '{',
      '\tconst unsigned char\t*p1;',
      '\tconst unsigned char\t*p2;',
      '',
      '\tp1 = s1;',
      '\tp2 = s2;',
      '\twhile (n--)',
      '\t{',
      '\t\tif (*p1 != *p2)',
      '\t\t\treturn (*p1 - *p2);',
      '\t\tp1++;',
      '\t\tp2++;',
      '\t}',
      '\treturn (0);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_memcmp
Prototipo   : int ft_memcmp(const void *s1, const void *s2, size_t n);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Compara los primeros n bytes (interpretados como unsigned char) de s1 y s2.
Devuelve 0 si son iguales o <0 / >0 según la diferencia del primer byte distinto.`,
    trampas: [
      'Usar char en vez de unsigned char: 0x80 (-128 con signo) daría menor que 0x00, al revés del estándar!',
      'Parar en \'\\0\': "a\\0b" vs "a\\0c" con n=3 debe devolver -1, no 0.',
    ],
    steps: [
      {
        tag: 'PARALELO',
        titulo: 'Preparar punteros unsigned char * sobre s1 y s2',
        cuerpo: 'Comparamos n = 3 bytes en dos bloques con \\0 en medio: s1 = [\'a\', \'\\0\', \'b\'] y s2 = [\'a\', \'\\0\', \'c\'].',
        lines: [3, 8, 9, 10],
        datos: [
          { label: 'n', valor: '3', activo: true },
          { label: 's1 / s2', valor: 'bloques de 3B', activo: false },
        ],
        caption: 'Ventana de n = 3 bytes en ambos carriles.',
        scene: () => [
          ...charRow(['a', '\\0', 'b'], { y: 0, prefix: 'a', terminator: false, toneOf: () => 'base' }),
          ...charRow(['a', '\\0', 'c'], { y: 3, prefix: 'b', terminator: false, toneOf: () => 'base' }),
          pointer('p1', 0, 0, 'p1', { dy: -82, tone: 'accent' }),
          pointer('p2', 0, 3, 'p2', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'n =', '3 bytes', { tone: 'accent' }),
        ],
      },
      {
        tag: 'EMPATE [0]',
        titulo: 'Byte 0: \'a\' == \'a\' → avanza p1 y p2',
        cuerpo: 'Como *p1 == *p2, no retorna; ambos punteros avanzan al byte 1 y n baja a 2.',
        lines: [12, 14, 15],
        datos: [
          { label: 'byte 0', valor: '97 == 97', activo: true },
          { label: 'n', valor: '2', activo: true },
        ],
        caption: 'Primer byte idéntico.',
        scene: () => [
          ...charRow(['a', '\\0', 'b'], { y: 0, prefix: 'a', terminator: false, toneOf: (_c, i) => (i === 0 ? 'ok' : 'base') }),
          ...charRow(['a', '\\0', 'c'], { y: 3, prefix: 'b', terminator: false, toneOf: (_c, i) => (i === 0 ? 'ok' : 'base') }),
          pointer('p1', 1, 0, 'p1', { dy: -82, tone: 'info' }),
          pointer('p2', 1, 3, 'p2', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'byte 0:', "'a' == 'a' ✓", { tone: 'ok' }),
        ],
      },
      {
        tag: 'CRUZA \\0',
        titulo: 'Byte 1: ambos son \\0 y SIGUE adelante',
        cuerpo: '0 == 0 es empate. A diferencia de strncmp, memcmp continúa al byte 2 porque aún queda n = 1.',
        lines: [10, 12, 14, 15],
        datos: [
          { label: 'byte 1', valor: '\\0 == \\0 (sigue)', activo: true },
          { label: 'n', valor: '1', activo: true },
        ],
        caption: 'El byte nulo no detiene la comparación.',
        scene: () => [
          ...charRow(['a', '\\0', 'b'], { y: 0, prefix: 'a', terminator: false, toneOf: (_c, i) => (i <= 1 ? 'ok' : 'accent') }),
          ...charRow(['a', '\\0', 'c'], { y: 3, prefix: 'b', terminator: false, toneOf: (_c, i) => (i <= 1 ? 'ok' : 'accent') }),
          pointer('p1', 2, 0, 'p1', { dy: -82, tone: 'accent' }),
          pointer('p2', 2, 3, 'p2', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'tras \\0:', 'mira byte 2', { tone: 'info' }),
        ],
      },
      {
        tag: 'DIFERENCIA',
        titulo: 'Byte 2 distinto: retorna *p1 - *p2 (98 - 99 = -1)',
        cuerpo: '\'b\' (98) != \'c\' (99). Devuelve la diferencia entera negativa -1.',
        lines: [12, 13],
        datos: [{ label: 'return', valor: '98 - 99 = -1', activo: true }],
        caption: 'Devuelve la resta en el primer byte desigual.',
        scene: () => [
          ...charRow(['a', '\\0', 'b'], { y: 0, prefix: 'a', terminator: false, toneOf: (_c, i) => (i === 2 ? 'err' : 'ok') }),
          ...charRow(['a', '\\0', 'c'], { y: 3, prefix: 'b', terminator: false, toneOf: (_c, i) => (i === 2 ? 'err' : 'ok') }),
          arc('df', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, '98 - 99', { bidi: true, tone: 'err' }),
          badge('b', 0, 0, 'return:', '-1', { tone: 'err' }),
        ],
      },
      {
        tag: 'SIN SIGNO',
        titulo: '¿Por qué unsigned char? El caso 0x80 vs 0x00',
        cuerpo: 'Como unsigned char, 0x80 vale +128 (> 0). Si usaras char con signo, valdría -128 (< 0) e invertiría el signo del retorno.',
        aviso: 'Si n == 0 o todos los n bytes coinciden, cae fuera del while y retorna 0.',
        lines: [5, 6, 17],
        datos: [{ label: '0x80 - 0x00', valor: '+128 (> 0) ✓', activo: true }],
        caption: 'Comparación siempre sin signo (0..255).',
        scene: () => [
          ...charRow(['0x80'], { y: 0, prefix: 'u1', terminator: false, toneOf: () => 'ok' }),
          ...charRow(['0x00'], { y: 3, prefix: 'u2', terminator: false, toneOf: () => 'base' }),
          arc('us', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '128 - 0 > 0', { tone: 'ok' }),
          badge('b', 0, 0, 'unsigned:', '128 > 0 ✓', { tone: 'ok' }),
        ],
      },
    ],
  },
}
