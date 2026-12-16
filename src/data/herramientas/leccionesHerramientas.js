import {
  arc,
  badge,
  bitRow,
  callout,
  charRow,
  graphEdge,
  indexedArray,
  memorySlab,
  pointer,
  rangeWindow,
  stackFrames,
} from '../../components/iso/scenes.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Lecciones animadas 2D/3D para las 7 Herramientas Universales de 42.

   Cada herramienta usa su propio arquetipo visual sobre <IsometricStage> y
   <Stage3D> (cadenas con borde numerado, saltos ASCII ±32 / -'0', punteros
   argc/argv, ventana y bandera de estado, torre vertical de pila para
   recursión, registros dobles de bits con ranuras 0 y cubos 1, y reserva
   Heap con malloc + terminador NULL).
   ──────────────────────────────────────────────────────────────────────────── */

export const HERRAMIENTAS_LECCIONES = {
  strings: {
    titulo: 'Herramienta 1 · Strings y punteros char *',
    idea: 'Toda cadena en C es una fila contigua de bytes terminada en \'\\0\'. Recorrer, copiar o recortar siempre gira en torno a un índice i o dos punteros.',
    code: [
      'int\ti = 0;',
      'while (str[i])',
      '{',
      '\twrite(1, &str[i], 1);',
      '\ti++;',
      '}',
    ].join('\n'),
    steps: [
      {
        tag: 'MEMORIA',
        titulo: 'Un string es un array contiguo cerrado por \'\\0\'',
        cuerpo: 'La función nunca recibe el tamaño del texto: sabe dónde parar porque después de la última letra siempre vive el byte nulo \'\\0\'.',
        aviso: 'Si olvidas comprobar str[i] != \'\\0\' (o escribir el \'\\0\' al copiar), leerás basura más allá del buffer.',
        lines: [1, 2],
        datos: [
          { label: 'str', valor: '"hola\\0"', activo: true },
          { label: 'i', valor: '0', activo: true },
        ],
        caption: 'Fila indexada 0..4 en memoria terminada en \\0.',
        scene: () => [
          ...charRow('hola', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pi', 0, 0, 'i = 0', { dy: 64, tone: 'accent' }),
          badge('b', 0, 0, 'parada:', "str[4] == '\\0'", { tone: 'info' }),
        ],
      },
      {
        tag: 'AVANZAR',
        titulo: 'while (str[i]) procesa cada byte y suma i++',
        cuerpo: 'Mientras str[i] no sea 0 (\'\\0\'), el bucle entra, emite &str[i] con write y avanza el cursor una casilla a la derecha.',
        lines: [2, 4, 5],
        datos: [
          { label: 'i', valor: '2 → str[2] = \'l\'', activo: true },
          { label: 'escrito', valor: '"hol"', activo: true },
        ],
        caption: 'El cursor i recorre cada letra sin reservar memoria extra.',
        scene: () => [
          ...charRow('hola', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'base') }),
          pointer('pi', 2, 0, 'i = 2', { dy: 64, tone: 'accent' }),
          badge('b', 0, 0, 'write:', '&str[2]', { tone: 'ok' }),
        ],
      },
      {
        tag: 'DOS PUNTEROS',
        titulo: 'Para invertir o recortar: un puntero a cada extremo',
        cuerpo: 'Muchos ejercicios de strings (ft_strrev, last_word, first_word) combinan un índice inicial y otro final convergiendo sobre el mismo buffer O(1) en espacio.',
        lines: [2, 5],
        datos: [
          { label: 'left / right', valor: '0 ↔ 3', activo: true },
          { label: 'memoria extra', valor: 'O(1) in-place', activo: false },
        ],
        caption: 'Convergencia de dos punteros sobre la misma fila.',
        scene: () => [
          ...charRow('hola', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i === 0 || i === 3 ? 'accent' : 'base') }),
          arc('sw', { x: 0, y: 0, z: 1 }, { x: 3, y: 0, z: 1 }, 'extremos ↔', { tone: 'accent', lift: 48, bidi: true }),
          pointer('pl', 0, 0, 'left', { dy: 64, tone: 'accent' }),
          pointer('pr', 3, 0, 'right', { dy: 64, tone: 'accent' }),
        ],
      },
      {
        tag: 'CORTE \\0',
        titulo: 'Al tocar str[4] == \'\\0\', el bucle termina limpio',
        cuerpo: 'Como \'\\0\' vale 0 (falso en C), while (str[i]) se detiene de forma exacta sin leer ni escribir una sola celda de más.',
        lines: [2, 6],
        datos: [
          { label: 'i final', valor: '4 (longitud exacta)', activo: true },
          { label: 'str[4]', valor: "'\\0' → fin ✓", activo: true },
        ],
        caption: 'Detención exacta sobre el terminador nulo.',
        scene: () => [
          ...charRow('hola', { rimOf: (_c, i) => String(i), toneOf: () => 'ok' }),
          pointer('pi', 4, 0, '\\0 (fin) ✓', { dy: 64, tone: 'ok' }),
          badge('b', 0, 0, 'resultado:', '4 bytes ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ascii: {
    titulo: 'Herramienta 2 · Aritmética ASCII',
    idea: 'En C cada char es su número ASCII: restar \'0\' extrae dígitos, sumar/restar 32 cambia mayúsculas y el módulo % 26 gira el alfabeto.',
    code: [
      'if (c >= \'a\' && c <= \'z\')',
      '\tc -= 32;              // minús → MAYÚS',
      'else if (c >= \'A\' && c <= \'Z\')',
      '\tc += 32;              // MAYÚS → minús',
      'int digit = ch - \'0\'; // \'7\'(55) - 48 = 7',
    ].join('\n'),
    steps: [
      {
        tag: 'CÓDIGOS',
        titulo: 'Cada letra guarda un entero consecutivo en memoria',
        cuerpo: '\'0\' es 48, \'A\' es 65 y \'a\' es 97. Como los bloques son continuos, comprobar un rango se hace con dos comparaciones en O(1).',
        lines: [1, 3],
        datos: [
          { label: "'0' .. '9'", valor: '48 .. 57', activo: false },
          { label: "'A' / 'a'", valor: '65 / 97 (distancia 32)', activo: true },
        ],
        caption: 'Cada carácter es un número entero en la tabla ASCII.',
        scene: () => [
          ...indexedArray(["'0'", "'A'", "'Z'", "'a'", "'z'"], {
            rimOf: (_v, i) => ['48', '65', '90', '97', '122'][i],
            toneOf: (_v, i) => (i === 1 || i === 3 ? 'accent' : 'base'),
          }),
          badge('b', 1, 0, 'diferencia:', "'a' - 'A' = 32", { tone: 'accent' }),
        ],
      },
      {
        tag: 'SALTO ±32',
        titulo: 'Cambiar de caja es sumar o restar exactamente 32',
        cuerpo: 'En ulstr, camel_to_snake o str_capitalizer no hace falta ninguna librería: \'a\' (97) - 32 da \'A\' (65), y \'B\' (66) + 32 da \'b\' (98).',
        aviso: 'Comprueba SIEMPRE el rango antes de sumar o restar 32; si lo aplicas a un espacio \' \' (32) producirás \'\\0\' o \'@\'.',
        lines: [1, 2, 3, 4],
        datos: [
          { label: "'a' - 32", valor: "65 → 'A'", activo: true },
          { label: "'B' + 32", valor: "98 → 'b'", activo: true },
        ],
        caption: 'Salto simétrico de 32 entre mayúsculas y minúsculas.',
        scene: () => [
          ...indexedArray(['a', 'B', 'c'], { y: 0, prefix: 'in', rimOf: (_v, i) => ['97', '66', '99'][i], toneOf: () => 'info' }),
          ...indexedArray(['A', 'b', 'C'], { y: 3, prefix: 'ou', rimOf: (_v, i) => ['65', '98', '67'][i], toneOf: () => 'ok' }),
          arc('a0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '-32', { tone: 'accent' }),
          arc('a1', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, '+32', { tone: 'ok' }),
        ],
      },
      {
        tag: 'DÍGITO - \'0\'',
        titulo: 'Convertir \'7\' en el entero 7 restando \'0\' (48)',
        cuerpo: 'En ft_atoi y do_op, el dígito \'7\' llega como byte 55. Restarle \'0\' (48) devuelve el valor real 7 listo para acumular con res = res * 10 + digit.',
        lines: [5],
        datos: [
          { label: "'7' - '0'", valor: '55 - 48 = 7', activo: true },
          { label: 'acumulador', valor: 'res * 10 + 7', activo: true },
        ],
        caption: 'De símbolo ASCII a entero aritmético real.',
        scene: () => [
          ...memorySlab([
            { addr: 'char 55', val: "'7'", tone: 'accent', hatch: true, tag: 'ASCII', tagTone: 'accent' },
            { addr: 'base 48', val: "'0'", tone: 'info', tag: 'offset', tagTone: 'info' },
            { addr: 'int', val: '7', tone: 'ok', tag: 'valor ✓', tagTone: 'ok' },
          ]),
          arc('sub', { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, "- '0'", { tone: 'ok', lift: 48 }),
        ],
      },
      {
        tag: 'MÓDULO % 26',
        titulo: 'Rotaciones circulares (rotone, rot_13) sin desbordar',
        cuerpo: 'Normalizas la letra a 0..25 con (c - \'a\'), sumas el desplazamiento (+13), aplicas % 26 para volver al inicio tras \'z\', y sumas \'a\' de nuevo.',
        lines: [1, 2],
        datos: [
          { label: 'fórmula', valor: "'a' + (c - 'a' + 13) % 26", activo: true },
          { label: "'z' + 1", valor: "vuelve a 'a' ✓", activo: true },
        ],
        caption: 'Vuelta circular sobre las 26 letras del alfabeto.',
        scene: () => [
          ...indexedArray(['a', '…', 'm', 'n', '…', 'z'], {
            rimOf: (_v, i) => ['0', '…', '12', '13', '…', '25'][i],
            toneOf: (_v, i) => (i === 0 || i === 5 ? 'accent' : 'base'),
          }),
          arc('wrap', { x: 5, y: 0, z: 1 }, { x: 0, y: 0, z: 1 }, '% 26 → vuelve a a', { tone: 'accent', lift: 52 }),
        ],
      },
    ],
  },

  argc: {
    titulo: 'Herramienta 3 · Esqueleto argc / argv',
    idea: 'Los programas de 42 reciben los argumentos en char **argv. Siempre valida argc primero y termina imprimiendo "\\n" y return (0).',
    code: [
      'int\tmain(int argc, char **argv)',
      '{',
      '\tif (argc == 2)',
      '\t\tprocesar(argv[1]);',
      '\twrite(1, "\\n", 1);',
      '\treturn (0);',
      '}',
    ].join('\n'),
    steps: [
      {
        tag: 'TABLA argv',
        titulo: 'argv[0] es el ejecutable; tus datos empiezan en argv[1]',
        cuerpo: 'Al ejecutar ./a.out "hola" "42", el sistema operativo rellena argc = 3 y un array de punteros terminado en NULL.',
        aviso: 'Si el subject pide «1 parámetro», debes comprobar if (argc == 2), nunca argc == 1.',
        lines: [1, 3],
        datos: [
          { label: 'argc', valor: '3', activo: true },
          { label: 'argv[0]', valor: '"./a.out"', activo: false },
          { label: 'argv[1]', valor: '"hola"', activo: true },
        ],
        caption: 'Tabla de punteros argv recibida por main.',
        scene: () => [
          ...indexedArray(['./a.out', '"hola"', '"42"', 'NULL'], {
            rimOf: (_v, i) => `argv[${i}]`,
            toneOf: (_v, i) => (i === 1 ? 'accent' : i === 3 ? 'ghost' : 'base'),
          }),
          badge('b', 0, 0, 'argc =', '3 (1 programa + 2 args)', { tone: 'info' }),
        ],
      },
      {
        tag: 'DEREFERENCIA',
        titulo: 'argv[1] apunta al primer byte de su cadena en memoria',
        cuerpo: 'argv es char ** (puntero a punteros): argv[1] te da el char * completo y argv[1][i] accede a cada carácter individual.',
        lines: [3, 4],
        datos: [
          { label: 'argv[1]', valor: 'char * → "hola"', activo: true },
          { label: 'argv[1][0]', valor: "'h'", activo: true },
        ],
        caption: 'Doble nivel: tabla de punteros → fila de caracteres.',
        scene: () => [
          ...indexedArray(['av[0]', 'av[1]', 'av[2]'], { y: 0, prefix: 'av', toneOf: (_v, i) => (i === 1 ? 'accent' : 'base') }),
          ...charRow('hola', { y: 3, prefix: 'st', terminator: true, toneOf: (_c, i) => (i === 0 ? 'ok' : 'base') }),
          arc('pt', { x: 1, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'argv[1]', { tone: 'accent' }),
        ],
      },
      {
        tag: 'GUARDIA 42',
        titulo: 'Si argc no coincide, salta el if y escribe solo "\\n"',
        cuerpo: 'La regla de oro en 42: nunca imprimas mensajes de error. Un número inválido de argumentos simplemente imprime un salto de línea y retorna 0.',
        lines: [3, 5, 6],
        datos: [
          { label: 'argc != 2', valor: 'omite procesar()', activo: true },
          { label: 'salida', valor: '"\\n" + return 0 ✓', activo: true },
        ],
        caption: 'El salto de línea final siempre se ejecuta.',
        scene: () => [
          ...charRow(['\\n'], { terminator: false, rimOf: () => '0x0A', toneOf: () => 'ok' }),
          pointer('pn', 0, 0, 'write(1,"\\n",1)', { dy: 64, tone: 'ok' }),
          badge('b', 0, 0, 'regla 42:', 'siempre \\n y return 0', { tone: 'ok' }),
        ],
      },
    ],
  },

  bandera: {
    titulo: 'Herramienta 4 · Banderas de estado (Flags)',
    idea: 'Un int flag = 0 recuerda lo que acabas de ver (un espacio, el inicio de palabra o una letra vista) para decidir cuándo imprimir sin dejar basura al final.',
    code: [
      'int\tflag = 0;',
      'while (s[i]) {',
      '\tif (s[i] == \' \') flag = 1;',
      '\telse {',
      '\t\tif (flag) write(1, " ", 1);',
      '\t\tflag = 0; write(1, &s[i], 1);',
      '\t}',
      '\ti++;',
      '}',
    ].join('\n'),
    steps: [
      {
        tag: 'PALABRA 1',
        titulo: 'Saltas espacios iniciales y emites "hi" con flag = 0',
        cuerpo: 'Mientras lees letras de la primera palabra, flag está apagado (0). No se emite ningún espacio extra antes de la primera letra.',
        lines: [1, 2, 6],
        datos: [
          { label: 'flag', valor: '0 (apagada)', activo: false },
          { label: 'salida', valor: '"hi"', activo: true },
        ],
        caption: 'Primera palabra limpia sin espacios iniciales.',
        scene: () => [
          rangeWindow('w1', 0, 1, 0, 'palabra 1', { tone: 'ok' }),
          ...charRow('hi  42  ', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i < 2 ? 'ok' : 'base') }),
          badge('bf', 0, 0, 'flag:', '0 (escribiendo)', { tone: 'ok' }),
        ],
      },
      {
        tag: 'ESPACIOS',
        titulo: 'Al ver espacios enciendes flag = 1, pero NO imprimes nada aún',
        cuerpo: 'Aquí está el truco de epur_str y expand_str: difieres el separador. Si la cadena acabara aquí, jamás imprimirías un espacio sobrante.',
        aviso: 'Imprimir el espacio en el instante en que lo lees provoca «trailing spaces» y un 0 inmediato de la Moulinette.',
        lines: [3],
        datos: [
          { label: 's[2..3]', valor: 'espacios múltiples', activo: true },
          { label: 'flag', valor: '1 (espacio aplazado)', activo: true },
        ],
        caption: 'Los espacios solo levantan la bandera; la salida espera.',
        scene: () => [
          rangeWindow('ws', 2, 3, 0, 'flag = 1', { tone: 'warn' }),
          ...charRow('hi  42  ', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i < 2 ? 'ok' : i < 4 ? 'warn' : 'base') }),
          pointer('pf', 3, 0, 'flag = 1', { dy: 64, tone: 'warn' }),
          badge('bf', 0, 0, 'salida:', '"hi" (sin espacio)', { tone: 'warn' }),
        ],
      },
      {
        tag: 'SOLTAR',
        titulo: 'Al ver \'4\', flag == 1 suelta UN solo espacio y se apaga',
        cuerpo: 'Como ahora sí sabemos que empieza otra palabra, emitimos el separador único (" " o "   "), bajamos flag = 0 y escribimos \'4\'.',
        lines: [5, 6],
        datos: [
          { label: 'flag', valor: '1 → 0', activo: true },
          { label: 'salida', valor: '"hi 42"', activo: true },
        ],
        caption: 'Un único espacio liberado justo antes de la nueva palabra.',
        scene: () => [
          rangeWindow('w2', 4, 5, 0, 'palabra 2', { tone: 'accent' }),
          ...charRow('hi  42  ', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i < 2 ? 'ok' : i === 4 || i === 5 ? 'accent' : 'ghost') }),
          pointer('pf', 4, 0, 'suelta " " + 4', { dy: 64, tone: 'accent' }),
          badge('bf', 0, 0, 'salida:', '"hi 42"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'COLA SEGURA',
        titulo: 'Los espacios finales dejan flag = 1, pero nadie los suelta ✓',
        cuerpo: 'Llega \'\\0\' con flag = 1. Al salir del bucle sin otra palabra detrás, los espacios finales desaparecen solos: cero trailing spaces.',
        lines: [2, 3, 9],
        datos: [
          { label: 'cola "  "', valor: 'descartada ✓', activo: true },
          { label: 'salida final', valor: '"hi 42\\n"', activo: true },
        ],
        caption: 'Salida final exacta sin espacios al principio ni al final.',
        scene: () => [
          ...charRow('hi  42  ', { rimOf: (_c, i) => String(i), toneOf: (_c, i) => (i < 2 || i === 4 || i === 5 ? 'ok' : 'ghost') }),
          pointer('pe', 8, 0, '\\0 (fin) ✓', { dy: 64, tone: 'ok' }),
          badge('bf', 0, 0, 'trailing spaces:', '0 ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  recursion: {
    titulo: 'Herramienta 5 · Recursión y Pila de Llamadas',
    idea: 'Una función se llama a sí misma con un problema más pequeño hasta tocar el caso base; al desenrollar la pila, cada marco termina su trabajo pendiente.',
    code: [
      'void\tputnbr(int n)',
      '{',
      '\tif (n >= 10)',
      '\t\tputnbr(n / 10);       // baja',
      '\twrite_digit(n % 10);  // al subir',
      '}',
    ].join('\n'),
    steps: [
      {
        tag: 'APILAR',
        titulo: 'Cada llamada sin caso base se apila esperando a la siguiente',
        cuerpo: 'putnbr(428) pausa antes de escribir \'8\' y llama a putnbr(42), que pausa antes de escribir \'2\' y llama a putnbr(4).',
        lines: [3, 4],
        datos: [
          { label: 'marcos activos', valor: '3 en la pila', activo: true },
          { label: 'stdout', valor: '(vacío todavía)', activo: false },
        ],
        caption: 'Torre vertical de marcos de pila esperando resultado.',
        scene: () => [
          ...stackFrames(
            [
              { key: 'r0', label: 'putnbr(428)', note: "espera → '8'", tone: 'base' },
              { key: 'r1', label: 'putnbr(42)', note: "espera → '2'", tone: 'warn' },
              { key: 'r2', label: 'putnbr(4)', note: '4 < 10 · base', tone: 'accent', hatch: true },
            ],
            { title: 'PILA DE LLAMADAS', capacity: 3, capacityLabel: '3 marcos' }
          ),
        ],
      },
      {
        tag: 'CASO BASE',
        titulo: 'putnbr(4) no recurre: escribe \'4\' y sale de la pila',
        cuerpo: 'Al tocar n < 10, la pila deja de crecer. El dígito más significativo (\'4\') es el primero en salir por pantalla.',
        aviso: 'Sin un caso base alcanzable, la pila crece sin freno hasta provocar Segmentation Fault (Stack Overflow).',
        lines: [3, 5],
        datos: [
          { label: 'en ejecución', valor: 'putnbr(4)', activo: true },
          { label: 'stdout', valor: '"4"', activo: true },
        ],
        caption: 'El caso base frena el descenso y emite el primer dígito.',
        scene: () => [
          ...stackFrames(
            [
              { key: 'r0', label: 'putnbr(428)', note: "pendiente '8'", tone: 'base' },
              { key: 'r1', label: 'putnbr(42)', note: "pendiente '2'", tone: 'base' },
              { key: 'r2', label: 'putnbr(4)', note: "escribe '4' ✓", tone: 'ok', hatch: false },
            ],
            { title: 'PILA DE LLAMADAS', capacity: 3, capacityLabel: 'caso base ✓' }
          ),
          badge('bo', 0, 0, 'stdout:', '"4"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'DESENROLLAR',
        titulo: 'Al volver a putnbr(42), imprime 42 % 10 = \'2\'',
        cuerpo: 'Cada marco recuerda su propio valor local de n. Al retornar putnbr(4), putnbr(42) reanuda justo en la línea 5.',
        lines: [4, 5],
        datos: [
          { label: 'en ejecución', valor: 'putnbr(42)', activo: true },
          { label: 'stdout', valor: '"42"', activo: true },
        ],
        caption: 'La pila se deshace de arriba hacia abajo (LIFO).',
        scene: () => [
          ...stackFrames(
            [
              { key: 'r0', label: 'putnbr(428)', note: "pendiente '8'", tone: 'base' },
              { key: 'r1', label: 'putnbr(42)', note: "escribe '2' ✓", tone: 'ok', hatch: false },
            ],
            { title: 'PILA DE LLAMADAS', capacity: 3, capacityLabel: 'desenrolla ↑' }
          ),
          badge('bo', 0, 0, 'stdout:', '"42"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'COMPLETADO',
        titulo: 'Último marco putnbr(428) escribe \'8\' → "428" en orden',
        cuerpo: 'La pila ha invertido automáticamente el orden de los restos % 10 sin usar ningún array temporal.',
        lines: [5, 6],
        datos: [
          { label: 'stdout final', valor: '"428" ✓', activo: true },
          { label: 'pila', valor: 'vacía ✓', activo: false },
        ],
        caption: 'Último dígito emitido al vaciar la pila.',
        scene: () => [
          ...stackFrames(
            [
              { key: 'r0', label: 'putnbr(428)', note: "escribe '8' ✓", tone: 'ok', hatch: false },
            ],
            { title: 'PILA DE LLAMADAS', capacity: 3, capacityLabel: 'fin ✓' }
          ),
          badge('bo', 0, 0, 'stdout:', '"428" ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  bits: {
    titulo: 'Herramienta 6 · Operadores de Bits',
    idea: 'Desplaza (<<, >>), filtra (&) y combina (|) los 8 interruptores de un byte en un solo ciclo de CPU.',
    code: [
      '/* Extraer el bit i-ésimo (print_bits) */',
      'bit = (octet >> i) & 1;',
      '',
      '/* Cruzar cuartetos (swap_bits) */',
      'return ((octet >> 4) | (octet << 4));',
    ].join('\n'),
    steps: [
      {
        tag: 'BYTE = 8 BITS',
        titulo: 'Un unsigned char son 8 potencias de 2 (128..1)',
        cuerpo: 'Los ceros son ranuras apagadas y los unos son cubos elevados. El número 65 (\'A\') tiene encendidos 64 y 1.',
        lines: [1, 2],
        datos: [
          { label: 'octet', valor: '65 (01000001)', activo: true },
          { label: 'cuartetos', valor: '0100 | 0001', activo: false },
        ],
        caption: 'Bandeja binaria con potencias 128..1 en el borde oscuro.',
        scene: () => [
          ...bitRow(65, { y: 0, prefix: 'ba' }),
          badge('b', 1, 0, 'octet = 65:', '0100 0001', { tone: 'accent' }),
        ],
      },
      {
        tag: 'DESPLAZAR',
        titulo: '>> 4 baja la mitad alta; << 4 sube la mitad baja',
        cuerpo: 'Al desplazar 4 posiciones en un unsigned char, los bits que salen desaparecen y entran ceros limpios por el lado opuesto.',
        aviso: 'Usa SIEMPRE unsigned char: con char con signo, >> puede copiar el bit de signo (1) en vez de rellenar con ceros.',
        lines: [5],
        datos: [
          { label: '65 >> 4', valor: '00000100 (4)', activo: true },
          { label: '65 << 4', valor: '00010000 (16)', activo: true },
        ],
        caption: 'Dos desplazamientos complementarios listos para fusionarse.',
        scene: () => [
          ...bitRow(4, { y: 0, prefix: 'bh', toneOf: (b) => (b ? 'info' : 'base') }),
          ...bitRow(16, { y: 3, prefix: 'bl', toneOf: (b) => (b ? 'accent' : 'base') }),
          badge('b', 1, 0, '>> 4 y << 4:', '4 y 16', { tone: 'info' }),
        ],
      },
      {
        tag: 'FUSIÓN OR (|)',
        titulo: '(octet >> 4) | (octet << 4) combina ambos en 20 (00010100)',
        cuerpo: 'Como cada mitad tiene ceros donde la otra tiene datos, el OR bit a bit los suelda sin interferirse.',
        lines: [5],
        datos: [
          { label: '4 | 16', valor: '20 (00010100) ✓', activo: true },
          { label: 'coste', valor: 'O(1) · 1 línea', activo: true },
        ],
        caption: 'Resultado final tras cruzar los dos cuartetos de 4 bits.',
        scene: () => [
          ...bitRow(20, { y: 0, prefix: 'br', toneOf: (b) => (b ? 'ok' : 'base') }),
          badge('b', 1, 0, 'swap_bits(65):', '20 (00010100) ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  malloc: {
    titulo: 'Herramienta 7 · Memoria dinámica (malloc)',
    idea: 'Calcula el tamaño exacto (+1 para \'\\0\' o NULL), pide memoria con malloc, protege con if (!res) y cierra siempre el bloque.',
    code: [
      'char\t*dup = malloc(sizeof(char) * (len + 1));',
      'if (!dup)',
      '\treturn (NULL);',
      'while (i < len) { dup[i] = src[i]; i++; }',
      'dup[i] = \'\\0\';',
      'return (dup);',
    ].join('\n'),
    steps: [
      {
        tag: 'CALCULAR',
        titulo: 'Cuenta primero: para "42!" necesitas 3 + 1 = 4 bytes',
        cuerpo: 'Antes de llamar a malloc siempre mides cuántos elementos reales necesitas y sumas 1 extra para el centinela (\'\\0\' en char *, NULL en char **).',
        lines: [1],
        datos: [
          { label: 'len', valor: '3 bytes', activo: false },
          { label: 'reserva', valor: 'len + 1 = 4 bytes', activo: true },
        ],
        caption: '3 letras más 1 casilla obligatoria para el terminador.',
        scene: () => [
          ...charRow('42!', { rimOf: (_c, i) => String(i), toneOf: () => 'info' }),
          badge('b', 0, 0, 'malloc:', 'len + 1 = 4B', { tone: 'accent' }),
        ],
      },
      {
        tag: 'MALLOC HEAP',
        titulo: 'malloc entrega un bloque virgen en el Heap + guardia NULL',
        cuerpo: 'La memoria recién reservada está vacía/sin inicializar (ranuras rebajadas). Comprobar if (!dup) return (NULL) evita segfault si el sistema no tiene RAM.',
        aviso: 'Jamás olvides comprobar if (!ptr) ni olvidar el +1: son los dos fallos más penalizados en malloc.',
        lines: [1, 2, 3],
        datos: [
          { label: 'dup (Heap)', valor: '0x6000 (4 bytes)', activo: true },
          { label: 'guardia', valor: 'if (!dup) return NULL', activo: true },
        ],
        caption: 'Bloque reservado en Heap aún sin escribir.',
        scene: () => [
          ...memorySlab([
            { addr: '0x6000', val: null, tag: 'dup', tagTone: 'accent' },
            { addr: '0x6001', val: null },
            { addr: '0x6002', val: null },
            { addr: '0x6003', val: null, tag: 'hueco \\0', tagTone: 'warn' },
          ]),
          badge('b', 1, 0, 'Heap:', '4B reservados', { tone: 'warn' }),
        ],
      },
      {
        tag: 'COPIAR',
        titulo: 'El bucle llena las celdas [0..2] en el bloque nuevo',
        cuerpo: 'Copiamos cada carácter desde src al nuevo bloque en el Heap. El original y la copia son completamente independientes.',
        lines: [4],
        datos: [
          { label: 'dup[0..2]', valor: "'4', '2', '!'", activo: true },
          { label: 'dup[3]', valor: 'aún sin cerrar', activo: false },
        ],
        caption: 'Datos copiados; solo falta cerrar el terminador.',
        scene: () => [
          ...memorySlab([
            { addr: '0x6000', val: '4', tone: 'ok' },
            { addr: '0x6001', val: '2', tone: 'ok' },
            { addr: '0x6002', val: '!', tone: 'ok' },
            { addr: '0x6003', val: null, tag: 'falta \\0', tagTone: 'accent' },
          ]),
        ],
      },
      {
        tag: 'CERRAR Y RETURN',
        titulo: 'dup[3] = \'\\0\' cierra el bloque y sobrevive al return',
        cuerpo: 'Como dup vive en el Heap (no en el Stack), sigue siendo válido cuando la función retorna y el llamador podrá usar y luego liberar con free(dup).',
        lines: [5, 6],
        datos: [
          { label: 'dup[3]', valor: "'\\0' ✓", activo: true },
          { label: 'return', valor: '0x6000 ("42!") ✓', activo: true },
        ],
        caption: 'Bloque cerrado y seguro listo para devolver.',
        scene: () => [
          ...memorySlab([
            { addr: '0x6000', val: '4', tone: 'ok', tag: 'return dup', tagTone: 'ok' },
            { addr: '0x6001', val: '2', tone: 'ok' },
            { addr: '0x6002', val: '!', tone: 'ok' },
            { addr: '0x6003', val: '\\0', tone: 'accent', hatch: true },
          ]),
          badge('b', 1, 0, 'Heap seguro:', '"42!\\0" ✓', { tone: 'ok' }),
        ],
      },
    ],
  },
}
