import {
  arc,
  badge,
  barRow,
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
   Fundamentos — Lecciones 1 a 8 (Módulos 01 y 02).
   Cada lección usa un arquetipo visual distinto (torre de pila vertical,
   bandeja RAM con huecos rebajados, dos punteros con borde numerado, barras
   de crecimiento Big-O, ventanas deslizantes) en 2D y 3D.
   ──────────────────────────────────────────────────────────────────────────── */

export const fundamentosParte1 = {
  'big-o': {
    id: 'big-o',
    titulo: 'Notación Big-O',
    subtitulo: 'Cómo medir el coste real de un algoritmo cuando crece la entrada',
    resumen: 'Big-O ignora constantes pequeñas y mide cuántas operaciones hace tu código cuando n se multiplica por 10 o por 1000.',
    analogia: 'Mirar el primer libro de una pila siempre tarda 1 segundo —O(1)—. Buscar un nombre leyendo toda la lista tarda el doble si la lista duplica su tamaño —O(n)—.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_isalpha · O(1)', to: '/libft/ft_isalpha' },
      { label: 'ft_strlen · O(n)', to: '/libft/ft_strlen' },
      { label: 'sort_int_tab · O(n²)', to: '/ejercicio/sort_int_tab' },
    ],
    keys: [
      { code: 'return (c >= \'0\' && c <= \'9\');', desc: 'O(1) — Tiempo constante: siempre 2 comparaciones, sin bucles' },
      { code: 'while (s[i]) i++;', desc: 'O(n) — Tiempo lineal: un paso por cada carácter de entrada' },
      { code: 'while (i < n) while (j < n)', desc: 'O(n²) — Cuadrático: bucles anidados; 1000 elementos = 1 millón de pasos' },
    ],
    quiz: {
      question: 'Si una función recorre una cadena con un único while (s[i]) y dentro hace operaciones simples sin bucles, ¿cuál es su complejidad temporal?',
      options: [
        'O(1) porque solo tiene un while',
        'O(n) porque el número de vueltas crece proporcionalmente a la longitud n',
        'O(n²) porque accede a memoria',
      ],
      correct: 1,
      explanation: 'Un solo recorrido de principio a fin hace exactamente n iteraciones: complejidad lineal O(n).',
    },
    leccion: {
      titulo: 'Notación Big-O',
      idea: 'Compara cómo crecen las operaciones: O(1) se mantiene plano, O(log n) divide el problema, O(n) crece en línea recta y O(n²) se dispara.',
      code: [
        '/* O(1): acceso directo */',
        'int first(int *a) { return (a[0]); }',
        '',
        '/* O(n): un bucle sobre n elementos */',
        'int sum(int *a, int n) {',
        '\tint i = 0, s = 0;',
        '\twhile (i < n) s += a[i++];',
        '\treturn (s);',
        '}',
        '',
        '/* O(n²): pares anidados */',
        'void pairs(int *a, int n) {',
        '\tfor (int i = 0; i < n; i++)',
        '\t\tfor (int j = 0; j < n; j++)',
        '\t\t\tcheck(a[i], a[j]);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'O(1)',
          titulo: 'Tiempo constante: no importa cuánto crezca n',
          cuerpo: 'Leer a[0] o comprobar ft_isdigit(c) hace siempre el mismo número de operaciones, tenga el array 10 o 10 millones de elementos.',
          aviso: 'En Big-O no importa si tarda 1 ns o 5 ns: si no depende de n, es O(1).',
          lines: [1, 2],
          datos: [
            { label: 'n = 10', valor: '1 op', activo: false },
            { label: 'n = 1000', valor: '1 op (igual)', activo: true },
          ],
          caption: 'O(1): barra plana e inmutable ante cualquier tamaño.',
          scene: () => [
            ...barRow([1, 1, 1, 1], {
              peak: 6,
              toneOf: () => 'ok',
              subOf: (_v, i) => `n=${[4, 8, 16, 32][i]}`,
            }),
            badge('bo', 0, 0, 'O(1):', 'siempre constante ✓', { tone: 'ok' }),
          ],
        },
        {
          tag: 'O(log n)',
          titulo: 'Logarítmico: cada paso parte el problema por la mitad',
          cuerpo: 'Dividir n entre 2 repetidamente (como búsqueda binaria o dígitos con / 10 en putnbr) apenas crece: para 1024 elementos solo hacen falta 10 pasos.',
          lines: [5, 7],
          datos: [
            { label: 'n = 8', valor: '3 pasos', activo: false },
            { label: 'n = 1024', valor: '10 pasos', activo: true },
          ],
          caption: 'Crece muy despacio incluso cuando n se multiplica.',
          scene: () => [
            ...barRow([2, 3, 4, 5], {
              peak: 16,
              toneOf: (_v, i) => (i === 3 ? 'info' : 'base'),
              subOf: (_v, i) => `n=${[4, 8, 16, 32][i]}`,
            }),
            badge('bo', 0, 0, 'O(log n):', 'divide entre 2', { tone: 'info' }),
          ],
        },
        {
          tag: 'O(n)',
          titulo: 'Lineal: un recorrido completo de principio a fin',
          cuerpo: 'ft_strlen, ft_memcpy o ft_lstsize visitan cada elemento una vez. Si duplicas la cadena, duplicas exactamente el trabajo.',
          lines: [4, 5, 6, 7],
          datos: [
            { label: 'n = 4 → 8 → 16', valor: '4 → 8 → 16 ops', activo: true },
            { label: 'patrón', valor: '1 bucle simple', activo: false },
          ],
          caption: 'Escalera proporcional a la longitud n.',
          scene: () => [
            ...barRow([4, 8, 12, 16], {
              peak: 16,
              toneOf: (_v, i) => (i === 3 ? 'accent' : 'base'),
              subOf: (_v, i) => `n=${[4, 8, 12, 16][i]}`,
            }),
            badge('bo', 0, 0, 'O(n):', 'proporcional a n', { tone: 'accent' }),
          ],
        },
        {
          tag: 'O(n²)',
          titulo: 'Cuadrático: un bucle dentro de otro bucle',
          cuerpo: 'Comparar todos contra todos (Bubble Sort en sort_int_tab o buscar duplicados sin tabla seen[256]) multiplica el coste por n cada vez.',
          aviso: 'Una tabla lookup como seen[256] convierte un bucle O(n²) en O(n) usando solo 256 bytes.',
          lines: [11, 12, 13, 14, 15],
          datos: [
            { label: 'n = 4', valor: '16 ops', activo: false },
            { label: 'n = 16', valor: '256 ops (!)', activo: true },
          ],
          caption: 'Las barras se disparan al cuadrar n.',
          scene: () => [
            ...barRow([1, 4, 9, 16], {
              peak: 16,
              toneOf: (_v, i) => (i === 3 ? 'err' : i === 2 ? 'warn' : 'base'),
              subOf: (_v, i) => `n=${i + 1}`,
            }),
            arc('sp', { x: 2, y: 0, z: 3.5 }, { x: 3, y: 0, z: 5.2 }, '×n²!', { tone: 'err', lift: 44 }),
            badge('bo', 0, 0, 'O(n²):', 'crece explosivamente', { tone: 'err' }),
          ],
        },
        {
          tag: 'COMPARATIVA',
          titulo: 'Las cuatro familias cara a cara para n = 16',
          cuerpo: 'De izquierda a derecha: O(1) = 1, O(log n) = 4, O(n) = 16, O(n²) = 256. Elegir bien la estructura de datos cambia el orden de magnitud.',
          lines: [2, 7, 14],
          datos: [
            { label: 'O(1) / O(log n)', valor: '1 / 4 ops ✓', activo: true },
            { label: 'O(n) / O(n²)', valor: '16 / 256 ops', activo: false },
          ],
          caption: 'Resumen visual del coste para n = 16.',
          scene: () => [
            ...barRow([1, 4, 16, 64], {
              peak: 64,
              toneOf: (_v, i) => ['ok', 'info', 'warn', 'err'][i],
              subOf: (_v, i) => ['O(1)', 'O(log)', 'O(n)', 'O(n²)'][i],
            }),
            badge('bo', 0, 0, 'regla:', 'evita O(n²) si existe O(n)', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'memory-pointers': {
    id: 'memory-pointers',
    titulo: 'Memoria y punteros',
    subtitulo: 'La RAM como celdas numeradas, direcciones (&) y desreferenciación (*)',
    resumen: 'La memoria es una fila de casillas numeradas. Una variable guarda un valor; un puntero guarda el número de casilla de otra variable.',
    analogia: 'Casilleros numerados: x vive en la casilla 102 y guarda 42. El puntero p vive en la casilla 105 y guarda el número 102: «p sabe dónde está x».',
    lab: 'memory-pointers',
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_swap', to: '/ejercicio/ft_swap' },
      { label: 'ft_memset', to: '/libft/ft_memset' },
      { label: 'ft_lstadd_front', to: '/libft/ft_lstadd_front' },
    ],
    keys: [
      { code: 'int x = 42;', desc: 'Coloca el valor 42 dentro de la celda de x (ej. dirección 102)' },
      { code: 'int *p = &x;', desc: '&x obtiene la dirección 102 y la guarda en el puntero p' },
      { code: '*p = 7;', desc: 'Sigue la dirección guardada en p (102) y cambia el contenido de x a 7' },
    ],
    quiz: {
      question: 'Si tenemos "int x = 42; int *p = &x;", ¿qué hace la instrucción "*p = 7;"?',
      options: [
        'Cambia la dirección que guarda p a la casilla 7',
        'Sigue la flecha de p hasta x y cambia el valor guardado en x de 42 a 7',
        'Crea una copia nueva de x en otra dirección',
      ],
      correct: 1,
      explanation: 'El asterisco (*) desreferencia p: entra en la casilla apuntada (x en 102) y sobrescribe su valor con 7.',
    },
    leccion: {
      titulo: 'Memoria y punteros',
      idea: 'Una dirección es simplemente un número de casilla. Un puntero guarda ese número para leer o escribir a distancia.',
      code: [
        'int  x = 42;',
        'int *p = &x;   /* p guarda 102 */',
        'int  v = *p;   /* lee 42 a través de p */',
        '*p = 7;        /* ahora x vale 7 */',
        'int *q = p;    /* dos punteros, misma celda */',
        'p = NULL;      /* no apunta a nada */',
      ].join('\n'),
      steps: [
        {
          tag: 'RAM',
          titulo: 'Celdas numeradas en fila',
          cuerpo: 'La memoria RAM es una tira continua de casillas. Cada casilla tiene una dirección única grabada en el borde (100, 101, 102…) y al principio está vacía.',
          lines: [1],
          datos: [{ label: 'direcciones', valor: '100 .. 106', activo: true }],
          caption: 'Siete casillas consecutivas de memoria vacías.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' }, { addr: '102' },
              { addr: '103' }, { addr: '104' }, { addr: '105' }, { addr: '106' },
            ]),
            badge('b', 0, 0, 'RAM:', 'celdas numeradas 100..106', { tone: 'info' }),
          ],
        },
        {
          tag: 'VARIABLE',
          titulo: 'Una variable es una celda con nombre',
          cuerpo: 'Al declarar int x = 42, el programa reserva la celda 102, le pega la etiqueta x y coloca el bloque 42 encima.',
          lines: [1],
          datos: [{ label: 'x en 102', valor: '42', activo: true }],
          caption: 'x ocupa la dirección 102 con valor 42.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' },
              { addr: '102', val: 42, tone: 'accent', hatch: true, tag: 'x', tagTone: 'base' },
              { addr: '103' }, { addr: '104' }, { addr: '105' }, { addr: '106' },
            ]),
            badge('b', 0, 0, '&x =', '102', { tone: 'accent' }),
          ],
        },
        {
          tag: 'APUNTAR',
          titulo: 'Un puntero guarda una dirección',
          cuerpo: 'Una celda puede guardar cualquier número, y una dirección es un número. Aquí p vive en 105 y guarda 102: apunta a x.',
          aviso: '«p sabe dónde está x», no «p es 42».',
          lines: [2],
          datos: [
            { label: 'x en 102', valor: '42', activo: false },
            { label: 'p en 105', valor: '102', activo: true },
          ],
          caption: 'p (105) guarda la dirección 102 y apunta hacia x.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' },
              { addr: '102', val: 42, tone: 'base', hatch: true, tag: 'x', tagTone: 'base' },
              { addr: '103' }, { addr: '104' },
              { addr: '105', val: 102, tone: 'accent', hatch: true, tag: 'p', tagTone: 'accent' },
              { addr: '106' },
            ]),
            graphEdge('ptr_arrow', { x: 5, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '', { tone: 'accent' }),
            badge('b', 0, 0, 'p =', '&x (102)', { tone: 'accent' }),
          ],
        },
        {
          tag: 'LEER *p',
          titulo: 'Sigue el puntero para leer el valor',
          cuerpo: 'Evaluar *p sigue la flecha desde la celda 105 hasta la 102 y devuelve el contenido que vive allí: 42.',
          lines: [3],
          datos: [
            { label: 'p', valor: '102 (dirección)', activo: false },
            { label: '*p', valor: '42 (valor en 102)', activo: true },
          ],
          caption: 'Desreferenciar (*) cruza el puente hasta la casilla 102.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' },
              { addr: '102', val: 42, tone: 'ok', hatch: true, tag: 'x', tagTone: 'ok' },
              { addr: '103' }, { addr: '104' },
              { addr: '105', val: 102, tone: 'info', tag: 'p', tagTone: 'info' },
              { addr: '106' },
            ]),
            arc('read_p', { x: 5, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, 'lee *p = 42', { tone: 'ok', lift: 52 }),
            badge('b', 0, 0, 'v = *p:', '42 ✓', { tone: 'ok' }),
          ],
        },
        {
          tag: 'ESCRIBIR *p',
          titulo: 'Escribe a través de él: *p = 7 cambia x',
          cuerpo: '*p = 7 viaja por la flecha y modifica la celda 102 a distancia. x cambia a 7 sin que nadie haya escrito el nombre x.',
          aviso: 'Así funciona ft_swap(&a, &b): modifica variables de main desde otra función.',
          lines: [4],
          datos: [
            { label: 'x en 102', valor: '7 (modificado!)', activo: true },
            { label: 'p en 105', valor: '102 (igual)', activo: false },
          ],
          caption: 'Escribir en *p modifica directamente el bloque en 102.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' },
              { addr: '102', val: 7, tone: 'accent', hatch: true, tag: 'x = 7', tagTone: 'accent' },
              { addr: '103' }, { addr: '104' },
              { addr: '105', val: 102, tone: 'info', tag: 'p', tagTone: 'info' },
              { addr: '106' },
            ]),
            arc('wr_p', { x: 5, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '*p = 7', { tone: 'accent', lift: 52 }),
            badge('b', 0, 0, 'efecto:', 'x ahora vale 7', { tone: 'accent' }),
          ],
        },
        {
          tag: 'ALIAS Y NULL',
          titulo: 'Dos punteros a la misma celda, o NULL (nada)',
          cuerpo: 'Copiar q = p copia el número 102: ambos apuntan a x. Poner p = NULL borra la flecha para indicar que ya no apunta a ninguna dirección válida.',
          lines: [5, 6],
          datos: [
            { label: 'q en 106', valor: '102 → x', activo: true },
            { label: 'p en 105', valor: 'NULL (0x0)', activo: true },
          ],
          caption: 'q mantiene el acceso a 102; p queda desconectado en NULL.',
          scene: () => [
            ...memorySlab([
              { addr: '100' }, { addr: '101' },
              { addr: '102', val: 7, tone: 'ok', tag: 'x', tagTone: 'ok' },
              { addr: '103' }, { addr: '104' },
              { addr: '105', val: 'NULL', tone: 'ghost', tag: 'p', tagTone: 'base' },
              { addr: '106', val: 102, tone: 'info', hatch: true, tag: 'q', tagTone: 'info' },
            ]),
            graphEdge('q_arrow', { x: 6, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '', { tone: 'info' }),
            badge('b', 0, 0, 'NULL:', 'nunca desreferenciar *p!', { tone: 'warn' }),
          ],
        },
      ],
    },
  },

  recursion: {
    id: 'recursion',
    titulo: 'Recursión y pila de llamadas',
    subtitulo: 'Cómo una función se apila a sí misma, toca el caso base y se deshace',
    resumen: 'Cada llamada recursiva abre un marco nuevo encima del anterior en la pila de llamadas. Al llegar al caso base, la torre se desarma devolviendo respuestas hacia abajo.',
    analogia: 'Como muñecas rusas o platos apilados: para calcular fact(4) o imprimir los dígitos de ft_putnbr(42), pausas cada marco encima del anterior y los resuelves al volver.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_putnbr_fd (Libft)', to: '/libft/ft_putnbr_fd' },
      { label: 'print_hex (Rank 02)', to: '/ejercicio/print_hex' },
      { label: 'flood_fill (Rank 02)', to: '/ejercicio/flood_fill' },
      { label: 'fprime (Rank 02)', to: '/ejercicio/fprime' },
    ],
    keys: [
      { code: 'if (n <= 1) return (1);', desc: 'Caso base: condición que detiene la recursión y empieza a devolver' },
      { code: 'return (n * fact(n - 1));', desc: 'Paso recursivo: reduce el problema acercándose al caso base' },
      { code: 'if (n > 9) ft_putnbr(n / 10);', desc: 'En 42: baja primero a los dígitos altos y escribe n % 10 al subir' },
    ],
    quiz: {
      question: 'En ft_putnbr_fd(42, 1), ¿por qué se llama a ft_putnbr_fd(n / 10) ANTES de imprimir n % 10 + \'0\'?',
      options: [
        'Porque C prohíbe llamar a write antes de una recursión',
        'Porque la pila pausa el dígito \'2\' mientras baja hasta el 4, y al desenrollarse imprime primero \'4\' y luego \'2\'',
        'Para ahorrar memoria en el heap',
      ],
      correct: 1,
      explanation: 'Al poner la llamada recursiva antes del write, la pila invierte el orden natural de % 10 y emite los dígitos de izquierda a derecha.',
    },
    leccion: {
      titulo: 'Recursión',
      idea: 'Toda recursión tiene dos mitades: apilar llamadas reduciendo la entrada hasta el caso base, y deshacer la pila devolviendo el resultado.',
      code: [
        'int\tfact(int n)',
        '{',
        '\tif (n == 1)',
        '\t\treturn (1);           /* caso base */',
        '\treturn (n * fact(n - 1)); /* copia más pequeña */',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'LLAMAR',
          titulo: 'Una función que se llama a sí misma',
          cuerpo: 'Queremos fact(4). Como 4 != 1, no sabe la respuesta todavía: se pausa en la base de la pila y pide ayuda a fact(3).',
          lines: [1, 5],
          datos: [
            { label: 'En ejecución', valor: 'fact(4)', activo: true },
            { label: 'Marcos en pila', valor: '1', activo: false },
          ],
          caption: 'Primer marco colocado sobre el pedestal de la pila.',
          scene: () => [
            ...stackFrames(
              [{ key: 'f4', label: 'fact(4)', note: 'necesita fact(3)', tone: 'accent', hatch: true }],
              { capacity: 4, capacityLabel: 'espacio para 4 llamadas' }
            ),
          ],
        },
        {
          tag: 'APILAR',
          titulo: 'Las llamadas se amontonan en vertical',
          cuerpo: 'fact(3) llama a fact(2), que espera en la pila encima de fact(3). Cada marco guarda su propio valor de n esperando su turno.',
          lines: [5],
          datos: [
            { label: 'En ejecución', valor: 'fact(2)', activo: true },
            { label: 'En espera', valor: 'fact(4), fact(3)', activo: false },
            { label: 'Marcos en pila', valor: '3', activo: true },
          ],
          caption: 'Cada llamada abre un marco nuevo encima del anterior.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'f4', label: 'fact(4)', note: 'necesita fact(3)', tone: 'base', hatch: false },
                { key: 'f3', label: 'fact(3)', note: 'necesita fact(2)', tone: 'base', hatch: false },
                { key: 'f2', label: 'fact(2)', note: 'necesita fact(1)', tone: 'accent', hatch: true },
              ],
              { capacity: 4, capacityLabel: 'espacio para 4 llamadas' }
            ),
          ],
        },
        {
          tag: 'CASO BASE',
          titulo: 'El caso base: fact(1) devuelve 1 directamente',
          cuerpo: 'fact(1) es distinta: no necesita otra llamada. Es el caso base donde la pila deja de crecer y empieza a responder.',
          aviso: 'Toda recursión necesita un caso base, y cada llamada debe acercarse a él o tendrás Stack Overflow.',
          lines: [3, 4],
          datos: [
            { label: 'En ejecución', valor: 'fact(1) → 1', activo: true },
            { label: 'En espera', valor: 'fact(4), fact(3), fact(2)', activo: false },
            { label: 'Marcos en pila', valor: '4 (máximo)', activo: true },
          ],
          caption: 'Cima de la pila: el caso base detiene el crecimiento.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'f4', label: 'fact(4)', note: 'necesita fact(3)', tone: 'base', hatch: false },
                { key: 'f3', label: 'fact(3)', note: 'necesita fact(2)', tone: 'base', hatch: false },
                { key: 'f2', label: 'fact(2)', note: 'necesita fact(1)', tone: 'base', hatch: false },
                { key: 'f1', label: 'fact(1)', note: 'devuelve 1', tone: 'accent', hatch: true, noteTone: 'accent' },
              ],
              { capacity: 4, capacityLabel: 'espacio para 4 llamadas' }
            ),
          ],
        },
        {
          tag: 'DESHACER',
          titulo: 'Devolver la respuesta y bajar un piso',
          cuerpo: 'fact(1) sale de la pila entregando 1. Ahora fact(2) despierta, multiplica 2 × 1 = 2 y se lo pasa al marco de abajo.',
          lines: [5],
          datos: [
            { label: 'fact(2)', valor: '2 × 1 = 2 ✓', activo: true },
            { label: 'Marcos en pila', valor: '3', activo: false },
          ],
          caption: 'La pila empieza a encoger entregando resultados.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'f4', label: 'fact(4)', note: 'espera fact(3)', tone: 'base', hatch: false },
                { key: 'f3', label: 'fact(3)', note: 'espera fact(2)', tone: 'base', hatch: false },
                { key: 'f2', label: 'fact(2)', note: '2 × 1 = 2 ✓', tone: 'ok', hatch: true, noteTone: 'ok' },
              ],
              { capacity: 4, capacityLabel: 'espacio para 4 llamadas' }
            ),
          ],
        },
        {
          tag: 'SUBIR',
          titulo: 'fact(3) recibe 2 y devuelve 3 × 2 = 6',
          cuerpo: 'Cada marco que esperaba recibe el valor exacto que necesitaba y libera su hueco en la pila. Igual hace ft_putnbr_fd al escribir sus restos % 10.',
          lines: [5],
          datos: [
            { label: 'fact(3)', valor: '3 × 2 = 6 ✓', activo: true },
            { label: 'Marcos en pila', valor: '2', activo: false },
          ],
          caption: 'Dos marcos restantes: fact(3) resuelve 6.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'f4', label: 'fact(4)', note: 'espera fact(3)', tone: 'base', hatch: false },
                { key: 'f3', label: 'fact(3)', note: '3 × 2 = 6 ✓', tone: 'ok', hatch: true, noteTone: 'ok' },
              ],
              { capacity: 4, capacityLabel: 'espacio para 4 llamadas' }
            ),
          ],
        },
        {
          tag: 'RESPUESTA',
          titulo: 'fact(4) cierra la torre: 4 × 6 = 24',
          cuerpo: 'El marco original multiplica 4 × 6 = 24 y devuelve el resultado final. La pila queda completamente vacía.',
          lines: [5, 6],
          datos: [
            { label: 'return', valor: '24 ✓', activo: true },
            { label: 'Marcos en pila', valor: '1 → 0', activo: true },
          ],
          caption: 'Último marco resuelto: fact(4) = 24.',
          scene: () => [
            ...stackFrames(
              [{ key: 'f4', label: 'fact(4)', note: '4 × 6 = 24 ✓', tone: 'ok', hatch: true, noteTone: 'ok' }],
              { capacity: 4, capacityLabel: 'pila resuelta ✓' }
            ),
          ],
        },
      ],
    },
  },

  'stack-heap': {
    id: 'stack-heap',
    titulo: 'Stack vs Heap (malloc y free)',
    subtitulo: 'Ciclo de vida de las variables: memoria automática frente a memoria dinámica',
    resumen: 'El Stack apila variables locales y las borra automáticamente al salir de la función. El Heap (malloc) sobrevive al return hasta que llamas a free.',
    analogia: 'Stack = mesa de trabajo temporal (al terminar se limpia entera). Heap = almacén con llave (malloc te da la dirección; si pierdes la llave sin hacer free, tienes una fuga).',
    lab: 'stack',
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_strdup (Libft)', to: '/libft/ft_strdup' },
      { label: 'ft_calloc (Libft)', to: '/libft/ft_calloc' },
      { label: 'ft_range (Rank 02)', to: '/ejercicio/ft_range' },
      { label: 'ft_split (Libft)', to: '/libft/ft_split' },
    ],
    keys: [
      { code: 'char buf[10];', desc: 'Stack: rápido y automático, pero MUERE al hacer return' },
      { code: 'char *s = malloc(len + 1);', desc: 'Heap: vive fuera de la función; SIEMPRE comprobar if (!s)' },
      { code: 'free(s); s = NULL;', desc: 'Devuelve el bloque al sistema y evita punteros colgantes' },
    ],
    quiz: {
      question: '¿Por qué no podemos devolver la dirección de un array local "char tmp[10]; return (tmp);"?',
      options: [
        'Porque los arrays no tienen dirección de memoria',
        'Porque tmp vive en el Stack y se destruye en cuanto termina la función (dangling pointer)',
        'Porque return solo acepta números int',
      ],
      correct: 1,
      explanation: 'Al terminar la función se destruye su marco del Stack. Para devolver memoria nueva hay que reservarla en el Heap con malloc().',
    },
    leccion: {
      titulo: 'Stack vs Heap',
      idea: 'Usa Stack para variables temporales dentro de la función; usa malloc en el Heap cuando el dato deba sobrevivir al return.',
      code: [
        'char\t*make_copy(void)',
        '{',
        '\tchar\tlocal[3] = "hi";',
        '\tchar\t*heap = malloc(3);',
        '\tif (!heap) return (NULL);',
        '\tft_memcpy(heap, local, 3);',
        '\treturn (heap); /* sobrevive al return */',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'STACK LOCAL',
          titulo: 'local[3] nace dentro del marco de la función en el Stack',
          cuerpo: 'Al entrar en make_copy(), se apila un marco con local = "hi". Es instantáneo pero temporal.',
          lines: [1, 3],
          datos: [{ label: 'local', valor: '"hi" (Stack)', activo: true }],
          caption: 'Marco de make_copy en el Stack con su variable local.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'sm', label: 'main()', note: 'espera ptr', tone: 'base', hatch: false },
                { key: 'sf', label: 'local "hi"', note: 'muere al salir', tone: 'warn', hatch: true, noteTone: 'warn' },
              ],
              { title: 'STACK', capacity: 3 }
            ),
          ],
        },
        {
          tag: 'MALLOC HEAP',
          titulo: 'malloc(3) reserva un bloque independiente en el Heap',
          cuerpo: 'El Heap es un terreno separado que NO desaparece al volver de la función. Comprobamos siempre if (!heap) return (NULL).',
          lines: [4, 5],
          datos: [
            { label: 'heap', valor: '3 bytes (basura)', activo: true },
            { label: 'guardia', valor: 'if (!heap) NULL', activo: false },
          ],
          caption: 'Stack arriba; bloque nuevo del Heap en el carril inferior.',
          scene: () => [
            ...charRow('hi', { y: 0, prefix: 'st', terminator: true, toneOf: () => 'warn' }),
            ...charRow('???', { y: 3, prefix: 'hp', terminator: false, toneOf: () => 'ghost' }),
            callout('ls', 4.3, 0, 'Stack (local)', { dx: 18, dy: -8, tone: 'warn' }),
            callout('lh', 4.3, 3, 'Heap (malloc)', { dx: 18, dy: -8, tone: 'accent' }),
            badge('b', 0, 0, 'malloc(3):', 'zona persistente', { tone: 'accent' }),
          ],
        },
        {
          tag: 'COPIAR',
          titulo: 'Copiamos los bytes del Stack al Heap',
          cuerpo: 'Transferimos "hi\\0" al bloque del Heap. Ahora existe una copia independiente que no depende del marco local.',
          lines: [6],
          datos: [{ label: 'heap', valor: '"hi\\0" ✓', activo: true }],
          caption: 'Los 3 bytes viajan del Stack temporal al Heap.',
          scene: () => [
            ...charRow('hi', { y: 0, prefix: 'st', terminator: true, toneOf: () => 'base' }),
            ...charRow('hi', { y: 3, prefix: 'hp', terminator: true, toneOf: () => 'ok' }),
            arc('cp', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, 'memcpy(3B)', { tone: 'ok' }),
            badge('b', 0, 0, 'copia:', 'Stack → Heap ✓', { tone: 'ok' }),
          ],
        },
        {
          tag: 'RETURN',
          titulo: 'El Stack desaparece; el bloque del Heap sobrevive',
          cuerpo: 'Al ejecutar return (heap), local[3] se destruye automáticamente, pero la dirección en el Heap sigue intacta para main.',
          aviso: 'Quien recibe un puntero del Heap hereda la responsabilidad de liberarlo con free().',
          lines: [7],
          datos: [
            { label: 'local (Stack)', valor: 'destruido', activo: false },
            { label: 'heap', valor: '"hi\\0" vivo ✓', activo: true },
          ],
          caption: 'Solo sobrevive la memoria reservada en el Heap.',
          scene: () => [
            ...charRow('hi', { y: 0, prefix: 'st', terminator: true, toneOf: () => 'ghost' }),
            ...charRow('hi', { y: 3, prefix: 'hp', terminator: true, toneOf: () => 'ok' }),
            pointer('ph', 0, 3, 'return heap ✓', { dy: 64, tone: 'ok' }),
            badge('b', 0, 0, 'tras return:', 'Heap intacto ✓', { tone: 'ok' }),
          ],
        },
        {
          tag: 'FREE',
          titulo: 'free(heap) cierra el ciclo sin fugas (0 leaks)',
          cuerpo: 'Cuando main termina de usar la cadena, llama a free(heap) y pone el puntero a NULL para evitar use-after-free.',
          lines: [7, 8],
          datos: [{ label: 'leaks', valor: '0 bytes ✓', activo: true }],
          caption: 'Todo malloc debe tener su free correspondiente.',
          scene: () => [
            ...memorySlab([
              { addr: '0x0', val: null },
              { addr: '0x1', val: null },
              { addr: '0x2', val: null },
            ]),
            badge('b', 0, 0, 'free(heap):', '0 leaks ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'strings-null': {
    id: 'strings-null',
    titulo: 'Strings en C y el carácter \\0',
    subtitulo: 'Por qué un string es un array de chars cerrado con byte 0',
    resumen: 'En C no existe tipo String con longitud guardada. Un texto son caracteres contiguos en memoria rematados obligatoriamente por el byte cero (\'\\0\').',
    analogia: 'Un tren de vagones con una letra en cada vagón. El último vagón es un tope apagado (\\0): el bucle avanza hasta tocar ese tope.',
    lab: 'memory-string',
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_strlen (Rank 02)', to: '/ejercicio/ft_strlen' },
      { label: 'ft_putstr (Rank 02)', to: '/ejercicio/ft_putstr' },
      { label: 'ft_strlcpy (Libft)', to: '/libft/ft_strlcpy' },
    ],
    keys: [
      { code: 'while (str[i] != \'\\0\')', desc: 'Recorre cada carácter hasta encontrar el byte nulo final' },
      { code: 'while (*str) str++;', desc: 'Forma idiomática en C: \'\\0\' vale 0 (falso), cualquier letra es verdadero' },
      { code: 'malloc(len + 1)', desc: 'El +1 reserva el byte obligatorio para escribir el \'\\0\' al final' },
    ],
    quiz: {
      question: '¿Por qué al copiar "hola" con malloc necesitamos reservar 5 bytes en lugar de 4?',
      options: [
        'Por alineación obligatoria de 64 bits',
        'Porque "hola" tiene 4 letras más 1 byte obligatorio para el terminador \'\\0\'',
        'Para guardar la longitud al inicio de la cadena',
      ],
      correct: 1,
      explanation: 'Sin el 5º byte para \'\\0\', funciones como ft_strlen o printf seguirían leyendo basura de la RAM.',
    },
    leccion: {
      titulo: 'Strings y \\0',
      idea: 'Nadie guarda la longitud de una cadena en C: el byte \'\\0\' es la única frontera que detiene los bucles.',
      code: [
        'size_t\tft_strlen(const char *s)',
        '{',
        '\tsize_t\ti = 0;',
        '\twhile (s[i] != \'\\0\')',
        '\t\ti++;',
        '\treturn (i);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'EN RAM',
          titulo: '"42!" ocupa 4 bytes en memoria, no 3',
          cuerpo: 'Cada carácter ocupa 1 byte contiguo (índices 0, 1, 2) y el compilador añade automáticamente \'\\0\' en el índice 3.',
          lines: [1, 3],
          datos: [
            { label: 'letras', valor: '3 (\'4\', \'2\', \'!\')', activo: false },
            { label: 'bytes en RAM', valor: '4 (con \\0)', activo: true },
          ],
          caption: 'Tres caracteres visibles más el centinela \\0.',
          scene: () => [
            ...indexedArray(['4', '2', '!', '\\0'], { toneOf: (_v, i) => (i === 3 ? 'ghost' : 'base') }),
            pointer('pi', 0, 0, 's[0]', { dy: 66, tone: 'accent' }),
            badge('b', 0, 0, 'memoria:', '3 letras + 1 byte \\0', { tone: 'info' }),
          ],
        },
        {
          tag: 'CAMINAR',
          titulo: 'while (s[i]) avanza mientras el byte sea distinto de 0',
          cuerpo: 'En índice 0 (\'4\' = 52), índice 1 (\'2\' = 50) e índice 2 (\'!\' = 33), el byte es distinto de 0 → verdadero → i++.',
          lines: [4, 5],
          datos: [
            { label: 'i', valor: '2', activo: true },
            { label: 's[2]', valor: "'!' (33 != 0)", activo: true },
          ],
          caption: 'El cursor recorre cada celda sin saber de antemano cuántas hay.',
          scene: () => [
            ...indexedArray(['4', '2', '!', '\\0'], { toneOf: (_v, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'ghost') }),
            rangeWindow('w', 0, 2, 0, '', { tone: 'ok' }),
            pointer('pi', 2, 0, 'i = 2', { dy: 66, tone: 'accent' }),
            badge('b', 0, 0, 's[2] != 0:', 'sigue', { tone: 'accent' }),
          ],
        },
        {
          tag: 'FRENO \\0',
          titulo: 'Al pisar \'\\0\' (0), el bucle se detiene al instante',
          cuerpo: 'En i = 3, s[3] vale 0 (falso). El while termina justo ahí y devuelve i = 3 (las letras reales, sin contar el \\0).',
          aviso: 'Olvidar escribir dest[i] = \'\\0\' al construir una cadena hace que el bucle siga leyendo memoria ajena.',
          lines: [4, 6],
          datos: [
            { label: 's[3]', valor: "'\\0' (0 = falso)", activo: true },
            { label: 'return (i)', valor: '3 ✓', activo: true },
          ],
          caption: 'El terminador frena el bucle con exactitud.',
          scene: () => [
            ...indexedArray(['4', '2', '!', '\\0'], { toneOf: (_v, i) => (i < 3 ? 'ok' : 'err') }),
            pointer('pi', 3, 0, 'freno \\0 → ret 3', { dy: 66, tone: 'ok' }),
            badge('b', 0, 0, 'return:', '3 ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'ascii-numbers': {
    id: 'ascii-numbers',
    titulo: 'Código ASCII: las letras son números',
    subtitulo: 'Aritmética de caracteres: ±32, dígitos - \'0\' y rotaciones circulares',
    resumen: 'Un char en C es un entero pequeño de 8 bits: \'0\' es 48, \'A\' es 65 y \'a\' es 97. Por eso puedes restar, sumar y comparar letras directamente.',
    analogia: 'El abecedario es una regla numerada: pasar de \'a\' (97) a \'A\' (65) es siempre restar 32; convertir \'7\' (55) en el número 7 es restar \'0\' (48).',
    lab: 'ascii',
    recorridoEjemplo: 'rot_13',
    relacionados42: [
      { label: 'rot_13 (Rank 02)', to: '/ejercicio/rot_13' },
      { label: 'ulstr (Rank 02)', to: '/ejercicio/ulstr' },
      { label: 'ft_toupper (Libft)', to: '/libft/ft_toupper' },
      { label: 'ft_atoi (Libft)', to: '/libft/ft_atoi' },
    ],
    keys: [
      { code: 'c - 32  /  c + 32', desc: 'Minúscula ↔ Mayúscula (\'a\' 97 - 32 = \'A\' 65)' },
      { code: 'c - \'0\'', desc: 'Convierte carácter dígito \'7\' (55) en entero 7 (55 - 48)' },
      { code: '(c - \'a\' + 13) % 26 + \'a\'', desc: 'Rotación circular en el alfabeto (rot_13, rotone)' },
    ],
    quiz: {
      question: '¿Cuánto vale la expresión en C: \'c\' - \'a\'?',
      options: [
        '2 (la distancia en el alfabeto entre a y c: 99 - 97)',
        '99',
        'Error de compilación: no se pueden restar letras',
      ],
      correct: 0,
      explanation: '\'c\' es 99 y \'a\' es 97. Restarlos da 2, su índice en base 0 dentro del alfabeto.',
    },
    leccion: {
      titulo: 'Aritmética ASCII',
      idea: 'No memorices tablas: recuerda tres anclas (\'0\'=48, \'A\'=65, \'a\'=97) y las tres operaciones (±32, -\'0\', % 26).',
      code: [
        'int  d = c - \'0\';        /* \'7\' (55) → 7 */',
        'char u = c - 32;         /* \'a\' (97) → \'A\' (65) */',
        'char r = (c - \'a\' + 13) % 26 + \'a\';',
      ].join('\n'),
      steps: [
        {
          tag: '3 ANCLAS',
          titulo: 'Tres bloques ordenados en la tabla ASCII',
          cuerpo: 'Los dígitos (48..57), las mayúsculas (65..90) y las minúsculas (97..122) son consecutivos. Entre \'Z\' y \'a\' hay 6 símbolos que nunca debes mezclar.',
          lines: [1, 2],
          datos: [
            { label: "'0'..'9'", valor: '48..57', activo: true },
            { label: "'A'..'Z' / 'a'..'z'", valor: '65..90 / 97..122', activo: true },
          ],
          caption: 'Las tres islas clave del código ASCII.',
          scene: () => [
            ...indexedArray(['0', '9', 'A', 'Z', 'a', 'z'], {
              rimOf: (_v, i) => ['48', '57', '65', '90', '97', '122'][i],
              toneOf: (_v, i) => (i < 2 ? 'ok' : i < 4 ? 'info' : 'accent'),
            }),
            rangeWindow('w0', 0, 1, 0, '', { tone: 'ok' }),
            rangeWindow('w1', 2, 3, 0, '', { tone: 'info' }),
            rangeWindow('w2', 4, 5, 0, '', { tone: 'accent' }),
            badge('b', 0, 0, 'anclas:', '48 · 65 · 97', { tone: 'info' }),
          ],
        },
        {
          tag: 'SALTO ±32',
          titulo: 'Mayúsculas y minúsculas están separadas por 32',
          cuerpo: '\'a\' (97) - 32 = \'A\' (65). Restar 32 sube a mayúscula y sumar 32 baja a minúscula para las 26 letras.',
          lines: [2],
          datos: [{ label: "'a' - 32", valor: "65 ('A')", activo: true }],
          caption: 'Dos carriles paralelos a distancia exacta de 32.',
          scene: () => [
            ...charRow(['a', 'm', 'z'], { y: 0, prefix: 'lo', terminator: false, toneOf: () => 'accent' }),
            ...charRow(['A', 'M', 'Z'], { y: 3, prefix: 'up', terminator: false, toneOf: () => 'ok' }),
            arc('s0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, '-32', { tone: 'accent' }),
            arc('s2', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, '-32', { tone: 'ok' }),
            badge('b', 0, 0, 'distancia:', '±32 (bit 5)', { tone: 'accent' }),
          ],
        },
        {
          tag: 'MÓDULO 26',
          titulo: 'Rotación circular sin salirse del alfabeto',
          cuerpo: 'Restas \'a\' para llevar la letra a [0..25], sumas el desplazamiento (+13), aplicas % 26 para dar la vuelta y vuelves a sumar \'a\'.',
          aviso: 'Sin % 26, sumar 13 a \'z\' caería en símbolos raros fuera del alfabeto.',
          lines: [3],
          datos: [{ label: "'z' + 13 (mod 26)", valor: "'m' ✓", activo: true }],
          caption: 'El módulo 26 envuelve el final del alfabeto con el principio.',
          scene: () => [
            ...indexedArray(['a', 'm', 'n', 'z'], {
              rimOf: (_v, i) => ['0', '12', '13', '25'][i],
              toneOf: (_v, i) => (i === 3 ? 'accent' : i === 1 ? 'ok' : 'base'),
            }),
            arc('rot', { x: 3, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, '+13 % 26', { tone: 'accent', lift: 56 }),
            badge('b', 0, 0, 'rot_13:', "'z' → 'm' ✓", { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'two-pointers': {
    id: 'two-pointers',
    titulo: 'Dos punteros',
    subtitulo: 'Dos índices coordinados que acotan el problema en O(n) sin bucles anidados',
    resumen: 'Colocar dos cursores (left y right) en extremos opuestos o a distinto ritmo permite invertir cadenas, recortar bordes o buscar parejas en una sola pasada.',
    analogia: 'Dos dedos que empiezan en los extremos de una fila ordenada y se acercan al centro descartando de golpe lo que no sirve.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_strrev (Rank 02)', to: '/ejercicio/ft_strrev' },
      { label: 'ft_strtrim (Libft)', to: '/libft/ft_strtrim' },
      { label: 'last_word (Rank 02)', to: '/ejercicio/last_word' },
      { label: 'wdmatch (Rank 02)', to: '/ejercicio/wdmatch' },
    ],
    keys: [
      { code: 'left = 0; right = len - 1;', desc: 'Arranca en ambos extremos para converger hacia el centro' },
      { code: 'while (left < right)', desc: 'Frena cuando se cruzan; cada paso descarta al menos 1 elemento' },
      { code: 'swap(s[left++], s[right--]);', desc: 'Patrón exacto de ft_strrev en O(n) y espacio O(1)' },
    ],
    quiz: {
      question: 'En una fila ordenada de 7 números, ¿por qué Dos Punteros encuentra una suma objetivo en O(n) en vez de O(n²)?',
      options: [
        'Porque ordena los números dos veces',
        'Porque cada comparación descarta definitivamente un extremo completo (left++ o right--), haciendo como máximo n pasos',
        'Porque usa malloc para duplicar el array',
      ],
      correct: 1,
      explanation: 'Si la suma es demasiado grande, right-- descarta el mayor; si es muy pequeña, left++ descarta el menor. Nunca retroceden.',
    },
    leccion: {
      titulo: 'Dos punteros',
      idea: 'Dos índices que se acercan reducen un problema de parejas de O(n²) a O(n) con cero memoria extra.',
      code: [
        'int\tfind_pair(int *a, int n, int target)',
        '{',
        '\tint left = 0, right = n - 1;',
        '\twhile (left < right)',
        '\t{',
        '\t\tint sum = a[left] + a[right];',
        '\t\tif (sum == target) return (1);',
        '\t\tif (sum < target) left++;',
        '\t\telse right--;',
        '\t}',
        '\treturn (0);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'FILA ORDENADA',
          titulo: 'Arrancar en los dos extremos: left = 0, right = 6',
          cuerpo: 'Buscamos dos números que sumen 14 en [1, 4, 5, 7, 10, 12, 15]. Al empezar en ambos bordes, la suma es 1 + 15 = 16 (demasiado grande).',
          lines: [3, 4, 6],
          datos: [
            { label: 'a[0] + a[6]', valor: '1 + 15 = 16 (> 14)', activo: true },
            { label: 'miradas', valor: '1 de 21 parejas', activo: false },
          ],
          caption: 'Extremos activos: 1 + 15 = 16 se pasa de 14.',
          scene: () => [
            ...indexedArray([1, 4, 5, 7, 10, 12, 15], { toneOf: (_v, i) => (i === 0 || i === 6 ? 'accent' : 'base') }),
            pointer('pl', 0, 0, 'left', { dy: 68, tone: 'accent' }),
            pointer('pr', 6, 0, 'right', { dy: 68, tone: 'accent' }),
            badge('t', 0, 0, 'objetivo:', '14 · suma = 16', { tone: 'warn' }),
          ],
        },
        {
          tag: 'ACOTAR',
          titulo: 'Demasiado grande: right entra (descarta 15 para siempre)',
          cuerpo: 'Como 15 sumado al más pequeño ya pasa de 14, 15 no sirve con nadie. Movemos right a 5: ahora 1 + 12 = 13 (< 14).',
          aviso: '1 es demasiado pequeño para emparejarse con nada de lo que queda.',
          lines: [6, 9],
          datos: [
            { label: 'a[0] + a[5]', valor: '1 + 12 = 13 (< 14)', activo: true },
            { label: 'descartado', valor: '15 (fuera)', activo: false },
          ],
          caption: '15 queda descartado en gris; right entra a la posición 5.',
          scene: () => [
            ...indexedArray([1, 4, 5, 7, 10, 12, 15], {
              toneOf: (_v, i) => (i === 6 ? 'ghost' : i === 0 || i === 5 ? 'accent' : 'base'),
            }),
            pointer('pl', 0, 0, 'left', { dy: 68, tone: 'accent' }),
            pointer('pr', 5, 0, 'right', { dy: 68, tone: 'accent' }),
            badge('t', 0, 0, '1 + 12 = 13:', 'muy poco → left++', { tone: 'warn' }),
          ],
        },
        {
          tag: 'SUBIR LEFT',
          titulo: 'Demasiado pequeño: left entra a 1 → 4 + 12 = 16',
          cuerpo: 'Descartamos 1 y subimos left a 1 (valor 4). 4 + 12 = 16 vuelve a pasarse de 14, así que toca entrar con right.',
          lines: [6, 8, 9],
          datos: [
            { label: 'a[1] + a[5]', valor: '4 + 12 = 16 (> 14)', activo: true },
            { label: 'miradas', valor: '3', activo: false },
          ],
          caption: '1 y 15 descartados; la pareja activa es 4 y 12.',
          scene: () => [
            ...indexedArray([1, 4, 5, 7, 10, 12, 15], {
              toneOf: (_v, i) => (i === 0 || i === 6 ? 'ghost' : i === 1 || i === 5 ? 'accent' : 'base'),
            }),
            pointer('pl', 1, 0, 'left', { dy: 68, tone: 'accent' }),
            pointer('pr', 5, 0, 'right', { dy: 68, tone: 'accent' }),
            badge('t', 0, 0, '4 + 12 = 16:', 'se pasa → right--', { tone: 'warn' }),
          ],
        },
        {
          tag: 'ENCONTRADO',
          titulo: 'right entra a 4: 4 + 10 = 14 ✓ en solo 4 pasos',
          cuerpo: 'a[1] + a[4] = 4 + 10 = 14 coincide exactamente con el objetivo. En vez de probar 21 parejas, bastaron 4 comparaciones.',
          lines: [6, 7],
          datos: [
            { label: 'pareja', valor: '4 + 10 = 14 ✓', activo: true },
            { label: 'complejidad', valor: 'O(n) / O(1)', activo: true },
          ],
          caption: 'Pareja encontrada en tiempo lineal O(n).',
          scene: () => [
            ...indexedArray([1, 4, 5, 7, 10, 12, 15], {
              toneOf: (_v, i) => (i === 1 || i === 4 ? 'ok' : i === 0 || i >= 5 ? 'ghost' : 'base'),
            }),
            arc('match', { x: 1, y: 0, z: 1 }, { x: 4, y: 0, z: 1 }, '4 + 10 = 14 ✓', { tone: 'ok', bidi: true, lift: 52 }),
            pointer('pl', 1, 0, 'left = 1', { dy: 68, tone: 'ok' }),
            pointer('pr', 4, 0, 'right = 4', { dy: 68, tone: 'ok' }),
            badge('t', 0, 0, 'resultado:', 'encontrado en 4 pasos ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'sliding-window-flags': {
    id: 'sliding-window-flags',
    titulo: 'Ventana deslizante y banderas',
    subtitulo: 'Recordar contexto pasado con una variable de estado (flag)',
    resumen: 'Una ventana deslizante o una bandera booleana (int flag = 0) recuerda en qué estado estás mientras recorres un texto una sola vez.',
    analogia: 'Un semáforo: al ver espacios levantas la bandera «espacio pendiente = 1», pero solo imprimes el espacio cuando aparece la siguiente palabra.',
    lab: 'flags',
    recorridoEjemplo: 'str_capitalizer',
    relacionados42: [
      { label: 'epur_str (Rank 02)', to: '/ejercicio/epur_str' },
      { label: 'expand_str (Rank 02)', to: '/ejercicio/expand_str' },
      { label: 'str_capitalizer (Rank 02)', to: '/ejercicio/str_capitalizer' },
      { label: 'ft_strnstr (Libft)', to: '/libft/ft_strnstr' },
    ],
    keys: [
      { code: 'int flag = 0;', desc: 'Recuerda si vimos un separador antes de la palabra siguiente' },
      { code: 'if (flag) write(1, " ", 1);', desc: 'Solo suelta el espacio cuando confirmas que viene otra palabra' },
      { code: 'flag = 0;', desc: 'Baja la bandera inmediatamente después de imprimir el separador' },
    ],
    quiz: {
      question: 'En epur_str o expand_str, ¿por qué se guarda flag = 1 al ver espacios en vez de imprimirlos de inmediato?',
      options: [
        'Para evitar imprimir espacios sobrantes al final si la cadena termina en espacios',
        'Porque write no acepta el carácter espacio',
        'Para invertir el orden de las palabras',
      ],
      correct: 0,
      explanation: 'Aplazar la escritura hasta ver una letra nueva elimina automáticamente espacios duplicados y espacios finales.',
    },
    leccion: {
      titulo: 'Banderas y ventana',
      idea: 'Una bandera aplaza la decisión hasta tener certeza: así nunca emites espacios de más al inicio ni al final.',
      code: [
        'int flag = 0;',
        'while (s[i]) {',
        '\tif (s[i] == \' \') flag = 1;',
        '\telse {',
        '\t\tif (flag) write(1, " ", 1);',
        '\t\tflag = 0;',
        '\t\twrite(1, &s[i], 1);',
        '\t}',
        '\ti++;',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'PALABRA 1',
          titulo: 'Primera palabra con flag = 0: escribe directo',
          cuerpo: 'Mientras recorremos "hi", flag vale 0 así que imprime \'h\' e \'i\' sin nada delante.',
          lines: [1, 4, 7],
          datos: [
            { label: 'flag', valor: '0', activo: false },
            { label: 'salida', valor: '"hi"', activo: true },
          ],
          caption: 'Ventana sobre la primera palabra.',
          scene: () => [
            ...charRow('hi  42  ', { terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : 'base') }),
            rangeWindow('w', 0, 1, 0, '', { tone: 'ok' }),
            pointer('p', 1, 0, 'i = 1', { dy: 64, tone: 'ok' }),
            badge('b', 0, 0, 'flag =', '0 (escribe)', { tone: 'ok' }),
          ],
        },
        {
          tag: 'ESPACIOS',
          titulo: 'Ve espacios: levanta flag = 1 pero NO escribe aún',
          cuerpo: 'Los dos espacios en [2..3] activan flag = 1. Aplazamos la escritura hasta confirmar que existe otra palabra detrás.',
          aviso: 'Si la cadena acabara aquí, flag se quedaría en 1 y jamás escribiría espacios al final.',
          lines: [3],
          datos: [
            { label: 'flag', valor: '1 (esperando)', activo: true },
            { label: 'salida', valor: '"hi"', activo: false },
          ],
          caption: 'Espacios absorbidos por la bandera.',
          scene: () => [
            ...charRow('hi  42  ', { terminator: false, toneOf: (_c, i) => (i < 2 ? 'ok' : i < 4 ? 'warn' : 'base') }),
            rangeWindow('w', 2, 3, 0, '', { tone: 'warn' }),
            pointer('p', 3, 0, 'flag = 1', { dy: 64, tone: 'warn' }),
            badge('b', 0, 0, 'flag =', '1 (en espera)', { tone: 'warn' }),
          ],
        },
        {
          tag: 'DISPARO',
          titulo: 'Al ver \'4\', suelta 1 espacio, baja flag = 0 y escribe "42"',
          cuerpo: 'Como flag == 1 y llega una letra real, imprime un único separador, resetea flag = 0 y continúa con "42".',
          lines: [5, 6, 7],
          datos: [
            { label: 'flag', valor: '1 → 0', activo: true },
            { label: 'salida', valor: '"hi 42" ✓', activo: true },
          ],
          caption: 'Un solo separador entre palabras; cola final ignorada.',
          scene: () => [
            ...charRow('hi  42  ', { terminator: false, toneOf: (_c, i) => (i < 2 || (i >= 4 && i < 6) ? 'ok' : 'ghost') }),
            rangeWindow('w', 4, 5, 0, '', { tone: 'ok' }),
            pointer('p', 5, 0, 'flag = 0 ✓', { dy: 64, tone: 'ok' }),
            badge('b', 0, 0, 'salida:', '"hi 42" ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'argc-argv': {
    id: 'argc-argv',
    titulo: 'Argumentos: argc y argv',
    subtitulo: 'Cómo recibe parámetros un programa C desde la terminal',
    resumen: 'argc cuenta cuántas palabras se escribieron en la terminal (incluido el nombre del ejecutable) y argv es el array de punteros a cada cadena.',
    analogia: 'argc es el contador de sobres recibidos; argv[0] es la etiqueta del programa y argv[1] es el primer argumento útil que escribió el usuario.',
    lab: 'argv',
    recorridoEjemplo: 'do_op',
    relacionados42: [
      { label: 'do_op (Rank 02)', to: '/ejercicio/do_op' },
      { label: 'paramsum (Rank 02)', to: '/ejercicio/paramsum' },
      { label: 'first_word (Rank 02)', to: '/ejercicio/first_word' },
    ],
    keys: [
      { code: 'if (argc == 2)', desc: 'Verifica que el usuario pasó exactamente 1 argumento tras ./a.out' },
      { code: 'argv[1][i]', desc: 'Accede al carácter i dentro del primer argumento' },
      { code: 'write(1, "\\n", 1);', desc: 'Regla 42: si argc no coincide, imprime solo un salto de línea' },
    ],
    quiz: {
      question: 'Si ejecutas "./a.out hello world", ¿cuánto vale argc y qué contiene argv[1]?',
      options: [
        'argc = 2, argv[1] = "hello world"',
        'argc = 3, argv[1] = "hello"',
        'argc = 3, argv[1] = "./a.out"',
      ],
      correct: 1,
      explanation: 'argv[0] = "./a.out", argv[1] = "hello", argv[2] = "world". Total: argc = 3.',
    },
    leccion: {
      titulo: 'argc y argv',
      idea: 'argv es una lista de punteros a strings: cada argv[k] es una cadena independiente acabada en \'\\0\'.',
      code: [
        'int\tmain(int argc, char **argv)',
        '{',
        '\tif (argc == 3)',
        '\t\tft_putstr(argv[1]);',
        '\twrite(1, "\\n", 1);',
        '\treturn (0);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'TABLA argv',
          titulo: './a.out "hi" "42" genera argc = 3 punteros',
          cuerpo: 'argv[0] siempre es el nombre del programa. Tus argumentos empiezan siempre en argv[1], y argv[argc] vale NULL.',
          lines: [1, 3],
          datos: [
            { label: 'argc', valor: '3', activo: true },
            { label: 'argv[0..2]', valor: '"./a.out", "hi", "42"', activo: true },
          ],
          caption: 'Tabla de punteros argv terminada en NULL.',
          scene: () => [
            ...indexedArray(['./a.out', '"hi"', '"42"', 'NULL'], {
              rimOf: (_v, i) => `argv[${i}]`,
              toneOf: (_v, i) => (i === 1 ? 'accent' : i === 3 ? 'ghost' : 'base'),
            }),
            badge('b', 0, 0, 'argc =', '3 argumentos', { tone: 'info' }),
          ],
        },
        {
          tag: 'DOBLE ÍNDICE',
          titulo: 'argv[1] apunta a la fila de caracteres "hi\\0"',
          cuerpo: 'Como argv es char **, argv[1] es un char * (la cadena) y argv[1][0] es la letra \'h\'.',
          aviso: 'Si accedes a argv[1] sin comprobar if (argc >= 2), leerás NULL y tendrás Segfault.',
          lines: [3, 4],
          datos: [
            { label: 'argv[1]', valor: '"hi"', activo: true },
            { label: 'argv[1][0]', valor: "'h'", activo: true },
          ],
          caption: 'argv[1] apunta directamente a la primera celda de "hi\\0".',
          scene: () => [
            ...indexedArray(['argv[0]', 'argv[1]', 'argv[2]'], { y: 0, prefix: 'av', toneOf: (_v, i) => (i === 1 ? 'accent' : 'base') }),
            ...charRow('hi', { y: 3, prefix: 's1', terminator: true, toneOf: (_c, i) => (i === 0 ? 'ok' : 'base') }),
            arc('pt', { x: 1, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'apunta a "hi"', { tone: 'accent' }),
            badge('b', 0, 0, 'argv[1][0]:', "'h' ✓", { tone: 'ok' }),
          ],
        },
        {
          tag: 'GUARDIA 42',
          titulo: 'Si argc falla, solo imprime "\\n" y devuelve 0',
          cuerpo: 'En casi todos los programas del examen de 42, un número incorrecto de argumentos no imprime error: solo escribe un salto de línea y retorna 0.',
          lines: [3, 5, 6],
          datos: [
            { label: 'si argc != 3', valor: 'write(1, "\\n", 1)', activo: true },
            { label: 'return', valor: '0 ✓', activo: false },
          ],
          caption: 'Comportamiento estándar de los programas del examen 42.',
          scene: () => [
            ...charRow(['h', 'i', '\\n'], { terminator: false, toneOf: (_c, i) => (i === 2 ? 'accent' : 'ok') }),
            pointer('pn', 2, 0, 'siempre \\n', { dy: 64, tone: 'accent' }),
            badge('b', 0, 0, 'norma 42:', 'return (0) ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },
}
