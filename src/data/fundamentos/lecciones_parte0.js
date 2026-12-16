import {
  arc,
  badge,
  charRow,
  graphEdge,
  graphNode,
  indexedArray,
  memorySlab,
  pointer,
  rangeWindow,
  stackFrames,
} from '../../components/iso/scenes.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Fundamentos — Capítulo 00: Desde cero (6 lecciones esenciales).
   Diseñado para quien empieza a programar desde cero en C y 42:
   ¿Qué es un programa?, Variables y tipos, Decisiones/bucles, Funciones y
   return, Arrays e índices (0..n-1) y Diferencias entre valor, índice y puntero.
   ──────────────────────────────────────────────────────────────────────────── */

export const fundamentosParte0 = {
  'what-is-program': {
    id: 'what-is-program',
    titulo: '¿Qué es un programa?',
    subtitulo: 'De tu código fuente en C al ejecutable que corre paso a paso en la CPU',
    resumen: 'Un programa en C es una receta de instrucciones que se compila a código máquina con cc y siempre arranca en la función main(), ejecutando línea tras línea hasta return (0).',
    analogia: 'Tu archivo .c es una receta escrita en español; el compilador (cc) la traduce al idioma del robot de cocina (CPU), que siempre empieza por el paso 1 de main().',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_putstr (write)', to: '/ejercicio/ft_putstr' },
      { label: 'fizzbuzz (programa)', to: '/ejercicio/fizzbuzz' },
      { label: 'ft_putchar_fd', to: '/libft/ft_putchar_fd' },
    ],
    keys: [
      { code: 'cc -Wall -Wextra -Werror main.c', desc: 'Traduce tu código .c a un ejecutable ./a.out y exige cero avisos' },
      { code: 'int main(void) { ... return (0); }', desc: 'Puerta de entrada obligatoria de cualquier programa ejecutable' },
      { code: 'write(1, "42\\n", 3);', desc: 'Envía 3 bytes directamente a la salida estándar (pantalla, fd = 1)' },
    ],
    quiz: {
      question: '¿Por qué función empieza SIEMPRE a ejecutarse un programa en C y qué indica return (0)?',
      options: [
        'Empieza por la primera función que escribas arriba; return (0) indica error',
        'Empieza siempre por main(); return (0) avisa al sistema operativo de que todo salió bien',
        'Empieza por write(); return (0) borra la memoria',
      ],
      correct: 1,
      explanation: 'El sistema operativo busca siempre el símbolo main() para arrancar. Devolver 0 es la convención universal de «éxito sin errores».',
    },
    leccion: {
      titulo: '¿Qué es un programa?',
      idea: 'Un programa no corre magia: se compila de texto a binario y la CPU ejecuta una instrucción detrás de otra empezando por main().',
      code: [
        '#include <unistd.h>',
        '',
        'int\tmain(void)',
        '{',
        '\twrite(1, "42", 2);',
        '\twrite(1, "\\n", 1);',
        '\treturn (0);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'COMPILAR',
          titulo: 'El compilador (cc) traduce tu texto .c a binario ./a.out',
          cuerpo: 'El procesador no entiende texto en inglés ni C. Primero cc revisa la sintaxis (con -Wall -Wextra -Werror en 42) y genera el ejecutable.',
          aviso: 'Un error de compilación significa que ni siquiera se creó el ejecutable; léelo siempre desde la primera línea de error.',
          lines: [1, 3],
          datos: [
            { label: 'fuente', valor: 'main.c (texto)', activo: false },
            { label: 'binario', valor: './a.out (máquina)', activo: true },
          ],
          caption: 'Flujo de compilación: texto .c → cc → ejecutable en CPU.',
          scene: () => [
            graphNode('src', 0, 1, 'main.c', { tone: 'info' }),
            graphNode('cc', 3, 1, 'cc', { tone: 'accent', hatch: true }),
            graphNode('bin', 6, 1, './a.out', { tone: 'ok' }),
            graphEdge('e1', { x: 0, y: 1 }, { x: 3, y: 1 }, 'traduce', { tone: 'accent' }),
            graphEdge('e2', { x: 3, y: 1 }, { x: 6, y: 1 }, 'crea', { tone: 'ok' }),
            badge('b', 0, 0, '42 flags:', '-Wall -Wextra -Werror', { tone: 'info' }),
          ],
        },
        {
          tag: 'SECUENCIA',
          titulo: 'La CPU entra en main() y ejecuta línea a línea',
          cuerpo: 'Un programa corre en orden estricto de arriba hacia abajo. Primero ejecuta la línea 5 y solo cuando termina pasa a la línea 6.',
          lines: [3, 5],
          datos: [
            { label: 'línea actual', valor: '5 · write(1, "42", 2)', activo: true },
            { label: 'pantalla (fd 1)', valor: '"42"', activo: true },
          ],
          caption: 'Instrucción 1 ejecutándose: envía "42" a stdout.',
          scene: () => [
            ...indexedArray(['main()', 'write "42"', 'write \\n', 'return 0'], {
              rimOf: (_v, i) => `paso ${i + 1}`,
              toneOf: (_v, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base'),
            }),
            pointer('pc', 1, 0, 'CPU aquí', { dy: 66, tone: 'accent' }),
            badge('b', 0, 0, 'stdout:', '"42"', { tone: 'accent' }),
          ],
        },
        {
          tag: 'SALIDA',
          titulo: 'Línea 6 emite el salto de línea "\\n"',
          cuerpo: 'En 42 casi toda salida termina en "\\n" (byte 10). Sin ese salto de línea, el cursor del terminal se queda pegado al texto y Moulinette falla el test.',
          lines: [6],
          datos: [
            { label: 'línea actual', valor: '6 · write(1, "\\n", 1)', activo: true },
            { label: 'stdout', valor: '"42\\n"', activo: true },
          ],
          caption: 'Segunda instrucción completada: la salida ya tiene salto de línea.',
          scene: () => [
            ...indexedArray(['main()', 'write "42"', 'write \\n', 'return 0'], {
              rimOf: (_v, i) => `paso ${i + 1}`,
              toneOf: (_v, i) => (i <= 1 ? 'ok' : i === 2 ? 'accent' : 'base'),
            }),
            pointer('pc', 2, 0, 'CPU aquí', { dy: 66, tone: 'accent' }),
            badge('b', 0, 0, 'stdout:', '"42\\n"', { tone: 'ok' }),
          ],
        },
        {
          tag: 'RETURN 0',
          titulo: 'return (0) cierra el programa y devuelve código 0 al SO',
          cuerpo: 'Cuando llega a return (0), el proceso termina, el sistema operativo recupera toda su memoria y recibe el código 0 («todo correcto»).',
          lines: [7],
          datos: [
            { label: 'exit code', valor: '0 (éxito) ✓', activo: true },
            { label: 'estado', valor: 'terminado limpio', activo: false },
          ],
          caption: 'Programa finalizado con código de salida 0.',
          scene: () => [
            ...indexedArray(['main()', 'write "42"', 'write \\n', 'return 0'], {
              rimOf: (_v, i) => `paso ${i + 1}`,
              toneOf: () => 'ok',
            }),
            pointer('pc', 3, 0, 'exit 0 ✓', { dy: 66, tone: 'ok' }),
            badge('b', 0, 0, 'programa:', 'completado ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'variables-types': {
    id: 'variables-types',
    titulo: 'Variables y tipos de datos',
    subtitulo: 'Cajas con nombre en la RAM y por qué importa su tamaño (char, int, long)',
    resumen: 'Una variable reserva un espacio en memoria con nombre y tipo. El tipo decide cuántos bytes ocupa y qué rango de números cabe sin desbordar.',
    analogia: 'Piensa en cajas de mudanza con etiqueta: una cajita pequeña (char, 1 byte) guarda una letra; una mediana (int, 4 bytes) un número hasta ~2.147 millones; una grande (long, 8 bytes) protege casos extremos como INT_MIN.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_atoi (int)', to: '/ejercicio/ft_atoi' },
      { label: 'ft_putnbr_fd (long)', to: '/libft/ft_putnbr_fd' },
      { label: 'ft_itoa (INT_MIN)', to: '/libft/ft_itoa' },
    ],
    keys: [
      { code: 'char c = \'A\';', desc: '1 byte (8 bits): guarda un carácter ASCII o entero pequeño' },
      { code: 'int n = 42;', desc: '4 bytes (32 bits): enteros desde -2.147.483.648 hasta +2.147.483.647' },
      { code: 'long big = n;', desc: '8 bytes (64 bits): evita overflow al negar INT_MIN en putnbr/itoa' },
    ],
    quiz: {
      question: 'Si ejecutas int x = 5; y después x = x + 3;, ¿qué ocurre en memoria?',
      options: [
        'Se crean dos variables distintas llamadas x',
        'Se lee el 5 de la caja x, se suma 3 y se sobrescribe la misma caja con 8',
        'x se queda en 5 porque en C las variables no cambian',
      ],
      correct: 1,
      explanation: 'El operador = en C no es igualdad matemática: es asignación. Calcula el lado derecho (5 + 3 = 8) y guarda el resultado dentro de la misma caja x.',
    },
    leccion: {
      titulo: 'Variables y tipos de datos',
      idea: 'Declarar una variable reserva su caja en la RAM; asignar con = mete un valor nuevo sobrescribiendo el anterior.',
      code: [
        'char\tc = \'A\';       // 1 byte',
        'int\t\tx = 5;         // 4 bytes',
        'x = x + 3;           // ahora x vale 8',
        'long\tbig = 2147483648; // 8 bytes (no desborda)',
      ].join('\n'),
      steps: [
        {
          tag: 'DECLARAR',
          titulo: 'Cada variable ocupa su propia casilla etiquetada en RAM',
          cuerpo: 'Cuando declaras char c = \'A\' e int x = 5, C reserva espacio distinto para cada una. Las ranuras vacías alrededor siguen libres.',
          lines: [1, 2],
          datos: [
            { label: 'c (char · 1B)', valor: "'A' (65)", activo: true },
            { label: 'x (int · 4B)', valor: '5', activo: true },
          ],
          caption: 'Variables en la RAM: cada una tiene dirección, nombre y valor.',
          scene: () => [
            ...memorySlab([
              { addr: '1B · char', val: "'A'", tone: 'info', tag: 'c', tagTone: 'info' },
              { addr: 'libre', val: null },
              { addr: '4B · int', val: '5', tone: 'accent', hatch: true, tag: 'x', tagTone: 'accent' },
              { addr: 'libre', val: null },
            ]),
          ],
        },
        {
          tag: 'SOBRESCRIBIR',
          titulo: 'x = x + 3 lee el 5, calcula 8 y pisa la misma caja',
          cuerpo: 'Una variable solo guarda un valor a la vez. Al ejecutar x = x + 3, el 5 desaparece y la casilla de x pasa a contener 8.',
          aviso: 'Nunca confundas = (asignar valor) con == (comparar si son iguales). if (x = 0) asigna 0 y siempre evalúa falso.',
          lines: [3],
          datos: [
            { label: 'antes', valor: 'x = 5', activo: false },
            { label: 'después', valor: 'x = 8', activo: true },
          ],
          caption: 'La asignación actualiza el contenido dentro de la misma caja.',
          scene: () => [
            ...memorySlab([
              { addr: '1B · char', val: "'A'", tone: 'base', tag: 'c', tagTone: 'base' },
              { addr: 'libre', val: null },
              { addr: '4B · int', val: '8', tone: 'ok', tag: 'x = 5+3', tagTone: 'ok' },
              { addr: 'libre', val: null },
            ]),
            badge('b', 1, 0, 'x:', '5 → 8 ✓', { tone: 'ok' }),
          ],
        },
        {
          tag: 'TAMAÑOS',
          titulo: 'Elegir el tipo correcto evita desbordamientos (overflow)',
          cuerpo: 'En un int de 32 bits el máximo es 2.147.483.647. Si sumas 1 o niegas INT_MIN (-2147483648), da la vuelta a negativo; por eso en 42 subimos a long (8 bytes).',
          lines: [4],
          datos: [
            { label: 'char / int / long', valor: '1B / 4B / 8B', activo: true },
            { label: 'long big', valor: '2147483648 seguro ✓', activo: true },
          ],
          caption: 'Tres tipos distintos conviviendo en memoria con sus capacidades.',
          scene: () => [
            ...memorySlab([
              { addr: '1B · char', val: "'A'", tone: 'base', tag: 'c', tagTone: 'base' },
              { addr: '4B · int', val: '8', tone: 'base', tag: 'x', tagTone: 'base' },
              { addr: 'libre', val: null },
              { addr: '8B · long', val: '2147M+', tone: 'ok', tag: 'big ✓', tagTone: 'ok' },
            ]),
            badge('b', 1, 0, 'overflow:', 'evitado con long ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'conditions-loops': {
    id: 'conditions-loops',
    titulo: 'Decisiones (if) y bucles (while)',
    subtitulo: 'Cómo un programa elige caminos y repite tareas sin copiar código',
    resumen: 'if/else permite tomar una decisión según una condición verdadera (≠ 0) o falsa (0). while repite un bloque mientras la condición siga siendo cierta: siempre necesita inicio, condición y avance.',
    analogia: 'if es una bifurcación en la carretera con un cartel. while es una pista circular donde das vueltas contando con i++ hasta que el cartel te deja salir.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'fizzbuzz (if/else + while)', to: '/ejercicio/fizzbuzz' },
      { label: 'tab_mult (while 1..9)', to: '/ejercicio/tab_mult' },
      { label: 'ft_strlen (while str[i])', to: '/ejercicio/ft_strlen' },
    ],
    keys: [
      { code: 'if (cond) { ... } else { ... }', desc: 'En C, 0 es FALSO y cualquier número distinto de 0 es VERDADERO' },
      { code: 'int i = 0; while (i < n) { ... i++; }', desc: 'Los 3 pilares de todo bucle: inicio (i=0), freno (i<n) y avance (i++)' },
      { code: '&& (Y) · || (O) · ! (NO)', desc: 'Operadores lógicos con cortocircuito de izquierda a derecha' },
    ],
    quiz: {
      question: '¿Qué sucede si escribes int i = 0; while (i < 5) { write(1, "a", 1); } pero olvidas poner i++; dentro?',
      options: [
        'C suma 1 automáticamente al final de cada vuelta',
        'El bucle no termina nunca (bucle infinito) porque i siempre vale 0 < 5',
        'Solo imprime una "a" y termina',
      ],
      correct: 1,
      explanation: 'Sin modificar la variable de control (i++), la condición i < 5 jamás cambia a falsa y el programa se queda atrapado indefinidamente.',
    },
    leccion: {
      titulo: 'Decisiones (if) y bucles (while)',
      idea: 'Controla el flujo del programa: ramifica con if/else y repite de forma segura con while (inicio + condición + avance).',
      code: [
        '/* 1. Decisión */',
        'if (n >= 0)',
        '\twrite(1, "+", 1);',
        'else',
        '\twrite(1, "-", 1);',
        '',
        '/* 2. Bucle while: inicio, freno, avance */',
        'int\ti = 0;',
        'while (i < 4)',
        '{',
        '\tprocesar(i);',
        '\ti++;',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'BIFURCACIÓN if',
          titulo: 'if (n >= 0) elige un solo camino y descarta el otro',
          cuerpo: 'Con n = -5, la condición n >= 0 vale 0 (falso). La ejecución salta el bloque if y entra directamente por la rama else.',
          lines: [2, 4, 5],
          datos: [
            { label: 'n', valor: '-5', activo: true },
            { label: 'n >= 0', valor: '0 (falso) → rama else', activo: true },
          ],
          caption: 'Bifurcación condicional: solo una de las dos ramas se ejecuta.',
          scene: () => [
            graphNode('cond', 0, 1.5, 'n >= 0?', { tone: 'accent', hatch: true }),
            graphNode('yes', 3.4, 0, 'if: "+"', { tone: 'ghost' }),
            graphNode('no', 3.4, 3, 'else: "-"', { tone: 'ok' }),
            graphEdge('e1', { x: 0, y: 1.5 }, { x: 3.4, y: 0 }, 'sí', { tone: 'base', dashed: true }),
            graphEdge('e2', { x: 0, y: 1.5 }, { x: 3.4, y: 3 }, 'no (-5)', { tone: 'ok' }),
          ],
        },
        {
          tag: 'INICIO while',
          titulo: 'Todo bucle while arranca inicializando su contador: i = 0',
          cuerpo: 'Comprobamos 0 < 4 (verdadero) y entramos a procesar la posición 0. Sin inicializar i = 0, contendría basura aleatoria de la RAM.',
          lines: [8, 9, 11],
          datos: [
            { label: 'i', valor: '0 (< 4 → entra)', activo: true },
            { label: 'vueltas', valor: '1 de 4', activo: false },
          ],
          caption: 'Primera iteración en i = 0.',
          scene: () => [
            ...indexedArray(['0', '1', '2', '3'], {
              rimOf: (_v, i) => `vuelta ${i + 1}`,
              toneOf: (_v, i) => (i === 0 ? 'accent' : 'base'),
            }),
            pointer('pi', 0, 0, 'i = 0', { dy: 66, tone: 'accent' }),
            badge('bw', 0, 0, 'condición:', '0 < 4 (sí)', { tone: 'accent' }),
          ],
        },
        {
          tag: 'AVANCE i++',
          titulo: 'i++ acerca el bucle hacia su condición de parada',
          cuerpo: 'Tras procesar 0 y 1, i vale 2. Cada vuelta cumple el contrato de acercarse al límite 4.',
          aviso: 'En la Norma de 42 se usa while (no for). Revisa siempre que i++ se ejecute en TODAS las ramas del bucle.',
          lines: [9, 11, 12],
          datos: [
            { label: 'i', valor: '2 (< 4 → sigue)', activo: true },
            { label: 'hechas', valor: '0, 1', activo: false },
          ],
          caption: 'Avance paso a paso hacia el límite.',
          scene: () => [
            ...indexedArray(['0', '1', '2', '3'], {
              rimOf: (_v, i) => `vuelta ${i + 1}`,
              toneOf: (_v, i) => (i < 2 ? 'ok' : i === 2 ? 'accent' : 'base'),
            }),
            arc('step', { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, 'i++', { tone: 'accent', lift: 44 }),
            pointer('pi', 2, 0, 'i = 2', { dy: 66, tone: 'accent' }),
          ],
        },
        {
          tag: 'SALIDA',
          titulo: 'Cuando i llega a 4, 4 < 4 es falso y sale del bucle ✓',
          cuerpo: 'Las 4 posiciones (0, 1, 2, 3) se procesaron exactamente una vez. Al salir, i vale 4.',
          lines: [9, 13],
          datos: [
            { label: 'i final', valor: '4 (4 < 4 es falso)', activo: true },
            { label: 'estado', valor: 'sale del while ✓', activo: true },
          ],
          caption: 'Bucle terminado limpiamente tras 4 vueltas.',
          scene: () => [
            ...indexedArray(['0', '1', '2', '3'], {
              rimOf: (_v, i) => `vuelta ${i + 1}`,
              toneOf: () => 'ok',
            }),
            badge('bw', 0, 0, 'i = 4:', 'fin del while ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'functions-return': {
    id: 'functions-return',
    titulo: 'Funciones, parámetros y return',
    subtitulo: 'Dividir código en piezas reutilizables: paso por copia vs valor devuelto',
    resumen: 'Una función recibe parámetros (copias de los valores), hace su trabajo en su propio marco de pila y devuelve un resultado con return (o nada si es void).',
    analogia: 'Llamar a una función es encargar una operación a un ayudante dándole una fotocopia de tus números: él calcula en su propia libreta y te devuelve el resultado final.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_strlen (devuelve int)', to: '/ejercicio/ft_strlen' },
      { label: 'ft_putstr (void)', to: '/ejercicio/ft_putstr' },
      { label: 'ft_swap (punteros)', to: '/ejercicio/ft_swap' },
    ],
    keys: [
      { code: 'int doble(int x) { return (x * 2); }', desc: 'Tipo de retorno (int), nombre, parámetro y valor devuelto' },
      { code: 'void ft_putstr(char *s)', desc: 'void significa que la función hace una acción (write) y no devuelve valor' },
      { code: 'Paso por valor', desc: 'Cambiar x dentro de doble(x) NO cambia la variable original de main()' },
    ],
    quiz: {
      question: 'En C, si llamas a sumar_uno(n) pasando un int n (sin punteros) y dentro haces n = n + 1; sin return, ¿cambia n en main()?',
      options: [
        'Sí, porque tienen el mismo nombre n',
        'No: la función recibió una copia local de n; para modificar el original necesitas punteros (*p) o usar return',
        'Provoca un Segmentation Fault',
      ],
      correct: 1,
      explanation: 'En C todos los argumentos se pasan por valor (copia). La variable n dentro de la función vive en otro marco de pila y desaparece al terminar.',
    },
    leccion: {
      titulo: 'Funciones, parámetros y return',
      idea: 'Cada llamada abre un marco temporal arriba de main(), trabaja con copias de los argumentos y devuelve el resultado con return.',
      code: [
        'int\tdoble(int x)',
        '{',
        '\treturn (x * 2);',
        '}',
        '',
        'int\tmain(void)',
        '{',
        '\tint\ta = 21;',
        '\tint\tr = doble(a);   // r recibe 42',
        '\treturn (0);',
        '}',
      ].join('\n'),
      steps: [
        {
          tag: 'LLAMAR',
          titulo: 'main() guarda a = 21 y llama a doble(a)',
          cuerpo: 'main() se pausa en la línea 9 y envía una copia del valor 21 como parámetro x a la función doble.',
          lines: [6, 8, 9],
          datos: [
            { label: 'main: a', valor: '21', activo: true },
            { label: 'llamada', valor: 'doble(21)', activo: true },
          ],
          caption: 'main() activo en la base de la pila.',
          scene: () => [
            ...stackFrames(
              [{ key: 'm', label: 'main()', note: 'a = 21 · llama doble(21)', tone: 'accent', hatch: true }],
              { title: 'PILA DE FUNCIONES', capacity: 2, capacityLabel: '1 marco' }
            ),
          ],
        },
        {
          tag: 'COPIA LOCAL',
          titulo: 'doble(21) abre su propio marco con su copia x = 21',
          cuerpo: 'x vive en el marco superior. Aunque doble modificara x = 999, la variable a de main() seguiría valiendo 21 intacta.',
          aviso: 'Esta es exactamente la razón por la que ft_swap necesita int *a, int *b: pasando int a solo intercambiarías copias.',
          lines: [1, 3],
          datos: [
            { label: 'doble: x', valor: '21 (copia local)', activo: true },
            { label: 'cálculo', valor: '21 * 2 = 42', activo: true },
          ],
          caption: 'Nuevo marco apilado encima de main() con x = 21.',
          scene: () => [
            ...stackFrames(
              [
                { key: 'm', label: 'main()', note: 'espera retorno en r', tone: 'base' },
                { key: 'd', label: 'doble(21)', note: 'calcula 21 * 2 = 42', tone: 'accent', hatch: true },
              ],
              { title: 'PILA DE FUNCIONES', capacity: 2, capacityLabel: '2 marcos' }
            ),
          ],
        },
        {
          tag: 'RETURN',
          titulo: 'return (42) destruye el marco de doble y entrega 42 a r',
          cuerpo: 'El marco de doble desaparece de la pila y main() reanuda la línea 9 guardando el valor devuelto 42 dentro de r.',
          lines: [3, 9, 10],
          datos: [
            { label: 'main: a', valor: '21 (intacta)', activo: false },
            { label: 'main: r', valor: '42 ✓', activo: true },
          ],
          caption: 'doble() terminó; main() continúa con r = 42.',
          scene: () => [
            ...stackFrames(
              [{ key: 'm', label: 'main()', note: 'recibió r = 42 ✓', tone: 'ok', hatch: false }],
              { title: 'PILA DE FUNCIONES', capacity: 2, capacityLabel: 'return 42 ↑' }
            ),
            badge('br', 0, 0, 'r =', '42 ✓', { tone: 'ok' }),
          ],
        },
      ],
    },
  },

  'arrays-indices': {
    id: 'arrays-indices',
    titulo: 'Arrays e índices (0 .. n - 1)',
    subtitulo: 'Celdas consecutivas en memoria y por qué en C siempre se empieza en 0',
    resumen: 'Un array agrupa N valores del mismo tipo pegados uno tras otro en memoria. El índice i mide cuántos saltos das desde el primer elemento: por eso el primero es 0 y el último es n - 1.',
    analogia: 'Un edificio de apartamentos contiguos: el índice no es el número de puerta sino cuántos pasos das desde el portal. 0 pasos = primer elemento; 3 pasos = cuarto elemento.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'max (recorrer array)', to: '/ejercicio/max' },
      { label: 'ft_range (crear array)', to: '/ejercicio/ft_range' },
      { label: 'sort_int_tab', to: '/ejercicio/sort_int_tab' },
    ],
    keys: [
      { code: 'int a[4] = {10, 20, 30, 40};', desc: '4 enteros consecutivos en memoria: índices válidos 0, 1, 2 y 3' },
      { code: 'a[0] // primero · a[len - 1] // último', desc: 'Regla universal: el último elemento siempre está en longitud - 1' },
      { code: 'a[4] // ¡FUERA DE LÍMITES!', desc: 'C no frena automáticamente: leer a[len] lee basura o provoca crash' },
    ],
    quiz: {
      question: 'Si declaras int notas[5]; con 5 elementos, ¿cuál es el índice del último elemento válido?',
      options: [
        'notas[5]',
        'notas[4] (porque los 5 índices válidos son 0, 1, 2, 3 y 4)',
        'notas[1]',
      ],
      correct: 1,
      explanation: 'Al empezar en 0, un array de tamaño n ocupa exactamente las posiciones 0 .. n - 1. Acceder a notas[5] se sale de la memoria reservada.',
    },
    leccion: {
      titulo: 'Arrays e índices (0 .. n - 1)',
      idea: 'Un índice es un desplazamiento desde el inicio: +0 es el primer elemento, +i salta i casillas y llegar a n se sale del array.',
      code: [
        'int\ta[4] = {10, 20, 30, 40};',
        'int\tfirst = a[0];    // 10 (salto +0)',
        'int\tthird = a[2];    // 30 (salto +2)',
        'int\tlast  = a[4 - 1];// 40 (índice 3)',
      ].join('\n'),
      steps: [
        {
          tag: 'ÍNDICE 0',
          titulo: 'a[0] vale 10: cero saltos desde el principio',
          cuerpo: 'Los números en el borde oscuro (0, 1, 2, 3) son los índices; los cubos de encima (10, 20, 30, 40) son los valores guardados dentro.',
          lines: [1, 2],
          datos: [
            { label: 'índice', valor: '0 (salto +0)', activo: true },
            { label: 'valor a[0]', valor: '10', activo: true },
          ],
          caption: 'Borde oscuro = índice; cubo superior = valor almacenado.',
          scene: () => [
            ...indexedArray([10, 20, 30, 40], {
              toneOf: (_v, i) => (i === 0 ? 'accent' : 'base'),
            }),
            pointer('p0', 0, 0, 'a[0] = 10', { dy: 66, tone: 'accent' }),
          ],
        },
        {
          tag: 'ACCESO O(1)',
          titulo: 'a[2] salta directamente 2 casillas hasta 30 en O(1)',
          cuerpo: 'Como todas las celdas están pegadas y miden igual, la CPU calcula dirección_base + 2 * 4 bytes al instante sin recorrer a[0] ni a[1].',
          lines: [3],
          datos: [
            { label: 'índice', valor: '2 (salto +2)', activo: true },
            { label: 'valor a[2]', valor: '30', activo: true },
          ],
          caption: 'Salto directo en tiempo constante O(1) hasta el índice 2.',
          scene: () => [
            ...indexedArray([10, 20, 30, 40], {
              toneOf: (_v, i) => (i === 2 ? 'ok' : 'base'),
            }),
            arc('jmp', { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '+2 casillas', { tone: 'ok', lift: 46 }),
            pointer('p2', 2, 0, 'a[2] = 30', { dy: 66, tone: 'ok' }),
          ],
        },
        {
          tag: 'LÍMITE len - 1',
          titulo: 'El último válido es a[3]; a[4] ya está fuera del array',
          cuerpo: 'En un array de 4 elementos, el índice 3 es la frontera segura. Tocar a[4] lee memoria que no te pertenece (error «off-by-one»).',
          aviso: 'El bug más frecuente al empezar: escribir while (i <= len) en vez de while (i < len) y leer una celda de más.',
          lines: [4],
          datos: [
            { label: 'último válido', valor: 'a[3] = 40 ✓', activo: true },
            { label: 'a[4]', valor: '¡fuera de límites! ✗', activo: true },
          ],
          caption: 'Frontera segura [0..3] frente a celda prohibida [4].',
          scene: () => [
            rangeWindow('ok', 0, 3, 0, 'válido [0..3]', { tone: 'ok' }),
            ...indexedArray([10, 20, 30, 40, '?'], {
              toneOf: (_v, i) => (i === 3 ? 'ok' : i === 4 ? 'err' : 'base'),
            }),
            pointer('p3', 3, 0, 'len - 1 ✓', { dy: 66, tone: 'ok' }),
            pointer('p4', 4, 0, 'fuera ✗', { dy: 66, tone: 'err' }),
          ],
        },
      ],
    },
  },

  'value-vs-pointer': {
    id: 'value-vs-pointer',
    titulo: 'Valor vs índice vs puntero',
    subtitulo: 'La diferencia definitiva que desbloquea C y el examen de 42',
    resumen: 'Un valor es el dato (42), un índice es la posición dentro de un array (i = 2), una dirección es el lugar real en RAM (&x = 102) y un puntero es una variable que guarda esa dirección para leer o modificar el dato original.',
    analogia: 'Valor = el libro ("42"). Índice = "3.º libro de la estantería". Dirección = "Estantería 102". Puntero = un post-it que lleva escrito "102" para ir directo a ese libro.',
    lab: null,
    recorridoEjemplo: null,
    relacionados42: [
      { label: 'ft_swap (*a y *b)', to: '/ejercicio/ft_swap' },
      { label: 'ft_strpbrk (devuelve char *)', to: '/ejercicio/ft_strpbrk' },
      { label: 'ft_striteri (&s[i])', to: '/libft/ft_striteri' },
    ],
    keys: [
      { code: 'int x = 42;       // valor', desc: 'Dato directo guardado en la celda 102' },
      { code: 'int i = 2;        // índice', desc: 'Número relativo dentro de un array: arr[i]' },
      { code: 'int *p = &x;      // puntero', desc: 'Guarda la dirección 102; *p = 99 cambia x desde cualquier función' },
    ],
    quiz: {
      question: '¿Cuál es la diferencia esencial entre guardar un índice int i = 2 y guardar un puntero int *p = &a[2]?',
      options: [
        'No hay ninguna diferencia; ambos son exactamente lo mismo',
        'El índice necesita el array (a[i]) para encontrar el dato; el puntero guarda directamente la dirección exacta de esa celda en RAM (*p)',
        'Los punteros solo funcionan con letras y los índices solo con números',
      ],
      correct: 1,
      explanation: 'Un índice es relativo a un array (necesitas saber de qué array). Un puntero guarda la dirección absoluta en RAM y permite acceder o mutar la celda directamente con *p.',
    },
    leccion: {
      titulo: 'Valor vs índice vs puntero',
      idea: 'Distingue de un vistazo qué guarda cada casilla: un dato normal, un índice de posición o una dirección que apunta a otra celda.',
      code: [
        'int\ta[3] = {10, 20, 42};',
        'int\ti = 2;          // índice: posición 2',
        'int\tval = a[i];     // copia del valor 42',
        'int\t*p = &a[2];     // puntero a la celda 102',
        '*p = 99;            // modifica a[2] en RAM',
      ].join('\n'),
      steps: [
        {
          tag: 'VALOR vs ÍNDICE',
          titulo: 'i = 2 es la posición; val = 42 es una COPIA del dato',
          cuerpo: 'a[2] contiene 42 en la dirección 102. Si haces val = a[2] y luego cambias val = 0, el array a[2] ni se entera porque val era solo una copia.',
          lines: [1, 2, 3],
          datos: [
            { label: 'índice i', valor: '2 (posición en a)', activo: true },
            { label: 'copia val', valor: '42 (independiente)', activo: true },
          ],
          caption: 'El índice 2 señala la tercera celda; val solo copia su número.',
          scene: () => [
            ...memorySlab([
              { addr: '100 [0]', val: '10', tone: 'base' },
              { addr: '101 [1]', val: '20', tone: 'base' },
              { addr: '102 [2]', val: '42', tone: 'accent', hatch: true, tag: 'i = 2', tagTone: 'accent' },
              { addr: 'libre', val: null },
              { addr: '104', val: '42', tone: 'info', tag: 'val (copia)', tagTone: 'info' },
            ]),
            arc('cp', { x: 2, y: 0, z: 1 }, { x: 4, y: 0, z: 1 }, 'copia 42', { tone: 'info', lift: 46 }),
          ],
        },
        {
          tag: 'PUNTERO &a[2]',
          titulo: 'int *p = &a[2] guarda la DIRECCIÓN 102, no el 42',
          cuerpo: 'p vive en su propia casilla (104), pero dentro no guarda 42 sino «102»: la dirección real de a[2] en la RAM.',
          aviso: 'Léelo siempre así: p es «dónde está a[2]» (102); *p es «lo que hay dentro de esa celda» (42).',
          lines: [4],
          datos: [
            { label: 'p (en 104)', valor: '102 (dirección)', activo: true },
            { label: '*p', valor: '42 (valor en 102)', activo: true },
          ],
          caption: 'La flecha recta conecta la dirección guardada en p con la celda 102.',
          scene: () => [
            ...memorySlab([
              { addr: '100 [0]', val: '10', tone: 'base' },
              { addr: '101 [1]', val: '20', tone: 'base' },
              { addr: '102 [2]', val: '42', tone: 'accent', hatch: true, tag: 'a[2]', tagTone: 'accent' },
              { addr: 'libre', val: null },
              { addr: '104', val: '102', tone: 'info', tag: 'p = &a[2]', tagTone: 'info' },
            ]),
            graphEdge('ep', { x: 4, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '', { tone: 'accent' }),
          ],
        },
        {
          tag: 'MUTAR *p',
          titulo: '*p = 99 sigue la flecha y modifica el a[2] original',
          cuerpo: 'A diferencia de una copia, escribir en *p viaja por la dirección 102 y cambia el dato real dentro del array. Ahora a[2] vale 99.',
          lines: [5],
          datos: [
            { label: 'p (dirección)', valor: '102 (no cambia)', activo: false },
            { label: 'a[2] / *p', valor: '42 → 99 ✓', activo: true },
          ],
          caption: 'Desreferenciar *p altera directamente la celda 102 en memoria.',
          scene: () => [
            ...memorySlab([
              { addr: '100 [0]', val: '10', tone: 'base' },
              { addr: '101 [1]', val: '20', tone: 'base' },
              { addr: '102 [2]', val: '99', tone: 'ok', tag: 'a[2] = 99 ✓', tagTone: 'ok' },
              { addr: 'libre', val: null },
              { addr: '104', val: '102', tone: 'info', tag: 'p', tagTone: 'info' },
            ]),
            graphEdge('ep', { x: 4, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '*p = 99', { tone: 'ok' }),
          ],
        },
      ],
    },
  },
}
