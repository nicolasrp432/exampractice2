/* ─────────────────────────────────────────────────────────────────────────────
   Currículo estructurado de la Academia de Fundamentos (5 módulos, 16 lecciones).

   Une los fundamentos universales de algoritmos y estructuras de datos
   (Big-O, Memoria/Punteros, Recursión, Dos Punteros, Pilas/Colas, Hashing,
   Ordenación, Divide y Vencerás, Grafos/BFS/DFS y Bits/Máscaras) con los
   ejercicios reales de 42 (Rank 02 y Libft) y sus laboratorios interactivos.
   ──────────────────────────────────────────────────────────────────────────── */

export const FUNDAMENTOS_MODULOS = [
  {
    id: '00-desde-cero',
    numero: '00',
    titulo: 'Desde cero: bases de C',
    lecciones: [
      'what-is-program',
      'variables-types',
      'conditions-loops',
      'functions-return',
      'arrays-indices',
      'value-vs-pointer',
    ],
  },
  {
    id: '01-fundamentos',
    numero: '01',
    titulo: 'Fundamentos de C',
    lecciones: ['big-o', 'memory-pointers', 'recursion', 'stack-heap'],
  },
  {
    id: '02-arrays-cadenas',
    numero: '02',
    titulo: 'Arrays y cadenas',
    lecciones: ['strings-null', 'ascii-numbers', 'two-pointers', 'sliding-window-flags', 'argc-argv'],
  },
  {
    id: '03-estructuras',
    numero: '03',
    titulo: 'Estructuras de datos',
    lecciones: ['linked-lists', 'stacks-queues', 'hashing-lookup'],
  },
  {
    id: '04-algoritmos',
    numero: '04',
    titulo: 'Algoritmos esenciales',
    lecciones: ['sorting-searching', 'divide-conquer', 'graphs-flood-fill'],
  },
  {
    id: '05-bits',
    numero: '05',
    titulo: 'Manipulación de bits',
    lecciones: ['bits-masks'],
  },
]

export const TODAS_LAS_LECCIONES_IDS = FUNDAMENTOS_MODULOS.flatMap((m) => m.lecciones)

/** Índice ligero (sin escenas) para búsqueda global ⌘K sin engordar el bundle raíz. */
export const FUNDAMENTOS_INDICE = [
  { id: 'what-is-program', modulo: '00', titulo: '¿Qué es un programa?', subtitulo: 'Código fuente, cc, main(), write y return (0)' },
  { id: 'variables-types', modulo: '00', titulo: 'Variables y tipos de datos', subtitulo: 'char (1B), int (4B), long (8B) y asignación =' },
  { id: 'conditions-loops', modulo: '00', titulo: 'Decisiones (if) y bucles (while)', subtitulo: 'Bifurcación if/else y ciclos while con i++' },
  { id: 'functions-return', modulo: '00', titulo: 'Funciones, parámetros y return', subtitulo: 'Paso por copia, marcos de pila y void vs retorno' },
  { id: 'arrays-indices', modulo: '00', titulo: 'Arrays e índices (0 .. n - 1)', subtitulo: 'Celdas contiguas, acceso O(1) y límites seguros' },
  { id: 'value-vs-pointer', modulo: '00', titulo: 'Valor vs índice vs puntero', subtitulo: 'Diferencia visual entre dato, posición, &x y *p' },
  { id: 'big-o', modulo: '01', titulo: 'Notación Big-O', subtitulo: 'O(1), O(log n), O(n) y O(n²)' },
  { id: 'memory-pointers', modulo: '01', titulo: 'Memoria y punteros', subtitulo: 'Direcciones RAM, &x y desreferenciación *p' },
  { id: 'recursion', modulo: '01', titulo: 'Recursión y pila de llamadas', subtitulo: 'Caso base, call stack, fact() y ft_putnbr' },
  { id: 'stack-heap', modulo: '01', titulo: 'Stack vs Heap (malloc y free)', subtitulo: 'Ciclo de vida de variables y memoria dinámica' },
  { id: 'strings-null', modulo: '02', titulo: 'Strings y el byte nulo \\0', subtitulo: 'Cadenas en C, char * y fin de cadena' },
  { id: 'ascii-numbers', modulo: '02', titulo: 'Código ASCII y caracteres', subtitulo: 'Las letras son números: +32, -32 y c - \'0\'' },
  { id: 'two-pointers', modulo: '02', titulo: 'Dos punteros (left / right)', subtitulo: 'Convergencia desde extremos en O(n)' },
  { id: 'sliding-window-flags', modulo: '02', titulo: 'Ventana deslizante y banderas', subtitulo: 'Subarreglos contiguos y estados en texto' },
  { id: 'argc-argv', modulo: '02', titulo: 'argc y argv (parámetros de main)', subtitulo: 'Cómo recibe argumentos un programa de 42' },
  { id: 'linked-lists', modulo: '03', titulo: 'Listas enlazadas (t_list)', subtitulo: 'Nodos en el Heap y punteros ->next hasta NULL' },
  { id: 'stacks-queues', modulo: '03', titulo: 'Pilas y colas (LIFO y FIFO)', subtitulo: 'Push/pop en cima vs enqueue/dequeue' },
  { id: 'hashing-lookup', modulo: '03', titulo: 'Hashing y tabla seen[256]', subtitulo: 'Acceso directo O(1) para union e inter' },
  { id: 'sorting-searching', modulo: '04', titulo: 'Ordenar y buscar', subtitulo: 'Bubble Sort (sort_int_tab) y búsqueda binaria O(log n)' },
  { id: 'divide-conquer', modulo: '04', titulo: 'Divide y vencerás', subtitulo: 'Partir en mitades, merge y Euclides (pgcd)' },
  { id: 'graphs-flood-fill', modulo: '04', titulo: 'Grafos, BFS/DFS y Flood Fill', subtitulo: 'Aristas ponderadas y propagación en 4 direcciones' },
  { id: 'bits-masks', modulo: '05', titulo: 'Bits y máscaras', subtitulo: 'AND, OR, XOR, ~mask y desplazamientos << >>' },
]

export function moduloDeLeccion(leccionId) {
  for (const mod of FUNDAMENTOS_MODULOS) {
    const pos = mod.lecciones.indexOf(leccionId)
    if (pos >= 0) {
      return {
        modulo: mod,
        indiceEnModulo: pos + 1,
        totalEnModulo: mod.lecciones.length,
      }
    }
  }
  return {
    modulo: FUNDAMENTOS_MODULOS[0],
    indiceEnModulo: 1,
    totalEnModulo: FUNDAMENTOS_MODULOS[0].lecciones.length,
  }
}

export function vecinosFundamento(leccionId) {
  const idx = TODAS_LAS_LECCIONES_IDS.indexOf(leccionId)
  return {
    prev: idx > 0 ? TODAS_LAS_LECCIONES_IDS[idx - 1] : null,
    next: idx >= 0 && idx < TODAS_LAS_LECCIONES_IDS.length - 1 ? TODAS_LAS_LECCIONES_IDS[idx + 1] : null,
  }
}
