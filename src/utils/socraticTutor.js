/* ─────────────────────────────────────────────────────────────────────────────
   Motor Pedagógico Local del "Profesor 42 IA"

   Responde de forma amigable, puntual y visual incluso sin API Key o sin red.
   Emite los mismos bloques ```visual``` y ```followups``` que Gemini,
   adaptados al contexto real: Exam Rank 02, 42 Libft, Fundamentos o Plataforma.

   Sin imports con alias `@/` para poder usarse en server.ts, Vercel y node --test.
   ──────────────────────────────────────────────────────────────────────────── */

import { compactTutorContext } from './tutorPrompt.js'

const visualBlock = (obj) => `\n\`\`\`visual\n${JSON.stringify(obj)}\n\`\`\`\n`
const followupsBlock = (items) => `\n\`\`\`followups\n${JSON.stringify(items.slice(0, 3))}\n\`\`\``

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function hasAny(text, words) {
  return words.some((w) => text.includes(w))
}

/**
 * Inspección estática rápida de código C del estudiante.
 */
function inspectStudentCode(code, ctx) {
  const src = String(code || '').trim()
  if (!src || src === '// Tu código aquí' || src.length < 12) return null

  const issues = []
  const allowed = (ctx.funcionesPermitidas || []).map((f) => f.toLowerCase())
  const isProgram = ctx.kind === 'rank02' && ctx.tipoEntrega === 'programa'

  if (isProgram && !/\bargc\b/.test(src)) {
    issues.push({
      title: 'Falta comprobar `argc`',
      detail: 'Si se ejecuta sin argumentos y accedes a `argv[1]`, dará Segfault.',
      bad: 'int main(int ac, char **av)\n{\n    ft_putstr(av[1]);\n}',
      good: 'int main(int ac, char **av)\n{\n    if (ac == 2)\n        ft_putstr(av[1]);\n    write(1, "\\n", 1);\n    return (0);\n}',
    })
  }

  if (/\bwhile\s*\(\s*[a-zA-Z_]\w*\s*\+\+\s*\)/.test(src)) {
    issues.push({
      title: 'Cuidado con `while (ptr++)`',
      detail: 'Evalúas la dirección del puntero en vez del carácter `*ptr`, lo que suele causar Segfault.',
      bad: 'while (str++)\n    i++;',
      good: 'while (*str)\n{\n    i++;\n    str++;\n}',
    })
  }

  if (/\bmalloc\s*\(/.test(src) && !/if\s*\(\s*!|==\s*NULL|NULL\s*==/.test(src)) {
    issues.push({
      title: 'Protege el retorno de `malloc`',
      detail: 'En 42 siempre validamos `if (!ptr) return (NULL);` por si falla la reserva.',
      bad: 'res = malloc(len + 1);\nres[len] = \'\\0\';',
      good: 'res = malloc(len + 1);\nif (!res)\n    return (NULL);\nres[len] = \'\\0\';',
    })
  }

  // Funciones prohibidas típicas
  const forbiddenCheck = ['printf', 'strlen', 'strcpy', 'strcmp', 'atoi', 'strdup', 'puts']
  for (const fn of forbiddenCheck) {
    const re = new RegExp(`\\b${fn}\\s*\\(`)
    if (re.test(src) && !allowed.includes(fn) && ctx.nombre !== fn) {
      issues.push({
        title: `\`${fn}()\` no está permitida aquí`,
        detail: `En **${ctx.nombre || 'este ejercicio'}** solo puedes usar: ${allowed.length ? allowed.map((f) => `\`${f}\``).join(', ') : 'lógica propia sin funciones externas'}.`,
        bad: `${fn}(str); // KO en Moulinette`,
        good: allowed.includes('write')
          ? 'write(1, &c, 1); // Usa solo permitidas'
          : '// Impleméntalo con tu propio bucle while',
      })
      break
    }
  }

  if (isProgram && allowed.includes('write') && !/\\n/.test(src)) {
    issues.push({
      title: 'No olvides el salto de línea `\\n`',
      detail: 'Casi todos los programas de Rank 02 terminan con `write(1, "\\n", 1);` incluso sin argumentos.',
      bad: 'if (ac == 2)\n    solve(av[1]);\nreturn (0);',
      good: 'if (ac == 2)\n    solve(av[1]);\nwrite(1, "\\n", 1);\nreturn (0);',
    })
  }

  if (/\bif\s*\([^=!<>]*[^=!<>]=[^=][^)]*\)/.test(src)) {
    issues.push({
      title: 'Posible `=` en lugar de `==` dentro de un `if`',
      detail: 'Un solo `=` asigna valor; para comparar igualdad en C usa `==`.',
      bad: 'if (c = \'a\') // siempre verdadero',
      good: 'if (c == \'a\') // compara igualdad',
    })
  }

  return issues
}

/**
 * Construye un bloque visual adaptado al tipo de ejercicio o función activa.
 */
function buildContextVisual(ctx) {
  const name = (ctx.nombre || ctx.id || '').toLowerCase()

  // Bits
  if (name.includes('bit') || name.includes('power_of_2') || ctx.id === 'bits-masks') {
    return {
      type: 'bits',
      title: `Vista binaria interactiva · ${ctx.nombre || 'Bits en C'}`,
      interactive: true,
      frames: [
        { value: 65, highlight: [7], op: '(65 >> 7) & 1 → 0', note: 'Desplazas a la derecha y aplicas & 1 para aislar el bit 7.' },
        { value: 65, highlight: [6], op: '(65 >> 6) & 1 → 1', note: 'Bit 6 vale 1 (64). En print_bits escribes \'1\'.' },
        { value: 65, highlight: [0], op: '(65 >> 0) & 1 → 1', note: 'Bit 0 vale 1 (1). 64 + 1 = 65 (\'A\').' },
      ],
    }
  }

  // Listas enlazadas
  if (name.includes('list') || name.includes('lst') || ctx.categoria === 'listas' || ctx.id === 'linked-lists') {
    return {
      type: 'list',
      title: `Recorrido de nodos · ${ctx.nombre || 't_list'}`,
      nodes: ['N0', 'N1', 'N2'],
      frames: [
        { pointers: [{ name: 'curr', index: 0 }], active: 0, note: 'Empieza en el primer nodo sin perder el puntero head.' },
        { pointers: [{ name: 'curr', index: 1 }], active: 1, note: 'Avanza con curr = curr->next mientras curr != NULL.' },
        { pointers: [{ name: 'curr', index: 2 }], active: 2, note: 'Último nodo válido antes de la terminación.' },
        { pointers: [{ name: 'curr', index: 3 }], active: -1, note: 'curr == NULL → fin seguro del bucle.' },
      ],
    }
  }

  // Strings / arrays / memoria
  if (
    name.includes('str') ||
    name.includes('word') ||
    name.includes('mem') ||
    name.includes('rot') ||
    name.includes('alpha') ||
    name.includes('split') ||
    name.includes('rev') ||
    ctx.categoria === 'strings' ||
    ctx.categoria === 'memoria' ||
    ctx.id === 'strings-null'
  ) {
    return {
      type: 'memory',
      title: `Recorrido en memoria · ${ctx.nombre || 'char *'}`,
      baseAddr: '0x100',
      cells: ['4', '2', ' ', 'C', '\\0'],
      frames: [
        { pointers: [{ name: 'i', index: 0 }], active: [0], done: [], note: 'Arranca en el índice 0 (`s[0]`).' },
        { pointers: [{ name: 'i', index: 1 }], active: [1], done: [0], note: 'Procesa cada carácter y avanza `i++`.' },
        { pointers: [{ name: 'i', index: 2 }], active: [2], done: [0, 1], note: 'Atención a separadores (`\' \'`, `\'\\t\'`).' },
        { pointers: [{ name: 'i', index: 4 }], active: [4], done: [0, 1, 2, 3], state: 'ok', note: 'Cuando `s[i] == \'\\0\'`, el bucle se detiene seguro.' },
      ],
    }
  }

  // Flujo algorítmico por defecto
  return {
    type: 'flow',
    title: `Mapa mental · ${ctx.nombre || ctx.titulo || 'Algoritmo en C'}`,
    steps: [
      {
        label: '1. Guardias',
        state: ctx.tipoEntrega === 'programa' ? 'if (argc == 2)' : 'validar entrada',
        detail: 'Filtra argumentos inválidos o punteros NULL antes de tocar memoria.',
      },
      {
        label: '2. Núcleo',
        state: 'while (...)',
        detail: ctx.regla || 'Procesa elemento a elemento manteniendo clara la condición de parada.',
      },
      {
        label: '3. Salida limpia',
        state: ctx.tipoEntrega === 'programa' ? 'write "\\n" + return 0' : 'return resultado',
        detail: 'Asegura el formato exacto, terminador `\\0` si aplica y cero fugas.',
      },
    ],
  }
}

/**
 * Motor local completo: soporta tanto firma nueva ({ query, context, code, mode, testSummary, platformProgress })
 * como la firma heredada (query, exercise, code).
 */
export function generateSocraticResponse(arg1, arg2, arg3) {
  let query = ''
  let rawContext = null
  let code = ''
  let mode = 'guiado'
  let testSummary = ''
  let platformProgress = null

  if (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)) {
    query = arg1.message || arg1.query || ''
    rawContext = arg1.context || arg1.exerciseContext || null
    code = arg1.code || arg1.codeContext || ''
    mode = arg1.mode || 'guiado'
    testSummary = arg1.testSummary || ''
    platformProgress = arg1.platformProgress || null
  } else {
    query = arg1 || ''
    rawContext = arg2 || null
    code = arg3 || ''
  }

  const q = norm(query)
  const ctx = compactTutorContext(rawContext)
  const ctxName = ctx.nombre || ctx.titulo || 'C en 42'
  const wantsVisual =
    mode === 'visual' ||
    hasAny(q, ['anima', 'visual', 'diagrama', 'dibuja', 'esquema', 'verlo', 'memoria', 'paso a paso'])

  // ── 1. Preguntas sobre la plataforma / ruta de estudio / navegación ────────
  if (
    hasAny(q, [
      'plataforma',
      'como funciona',
      'por donde empiezo',
      'que estudio',
      'que hago',
      'siguiente',
      'donde practico',
      'donde encuentro',
      'secciones',
      'menu',
      'ayuda general',
    ])
  ) {
    const r2 = platformProgress ? `${platformProgress.rank02Done}/${platformProgress.rank02Total}` : '56 ejercicios'
    const lf = platformProgress ? `${platformProgress.libftDone}/${platformProgress.libftTotal}` : '43 funciones'
    const fn = platformProgress ? `${platformProgress.fundamentosDone}/${platformProgress.fundamentosTotal}` : '22 lecciones'

    return (
      `¡Claro! En **42 Prep Studio** tienes todo organizado para aprender C desde cero hasta aprobar el **Exam Rank 02** y dominar **Libft**:\n\n` +
      `- **Fundamentos** (${fn}): bases de C con laboratorios 3D de punteros, memoria, bits y listas.\n` +
      `- **42 Libft** (${lf}): tus 43 funciones de librería con animación + editor y tests reales.\n` +
      `- **Exam Rank 02** (${r2}): 4 habitaciones (Cocina → Garaje) con compilador real y simulador de examen.\n` +
      visualBlock({
        type: 'nav',
        title: 'Empieza donde más te ayude hoy',
        items: [
          { label: 'Academia de Fundamentos', to: '/fundamentos', badge: 'Labs 3D', desc: 'Punteros, memoria, strings y algoritmos' },
          { label: 'Proyecto 42 Libft', to: '/libft', badge: '43 funciones', desc: 'Parte 1, Parte 2 y Bonus t_list' },
          { label: 'Exam Rank 02 · Nivel 1', to: '/ejercicios/1', badge: 'Cocina', desc: 'Primeros ejercicios con Moulinette' },
          { label: 'Simulador de Examen', to: '/examen', badge: 'Cronómetro', desc: 'Entrena en condiciones reales' },
        ],
      }) +
      `¿Te gustaría reforzar primero un tema de C o entrar directo a un ejercicio?` +
      followupsBlock(['Explícame punteros visualmente', '¿Qué es Libft?', 'Entrenar Rank 02'])
    )
  }

  // ── 2. Revisión / análisis del código del estudiante ───────────────────────
  if (
    hasAny(q, ['revis', 'analiz', 'mi codigo', 'corrige', 'que falla', 'por que falla', 'no compila', 'no pasa', 'bug']) &&
    code &&
    code.trim().length > 12
  ) {
    const issues = inspectStudentCode(code, ctx)
    if (issues && issues.length > 0) {
      const top = issues[0]
      const extra = issues
        .slice(1, 3)
        .map((it) => `- **${it.title}**: ${it.detail}`)
        .join('\n')

      return (
        `He revisado tu código en **${ctxName}**${testSummary ? ` (${testSummary})` : ''}. Encontré el punto clave a corregir:\n\n` +
        `- **${top.title}**: ${top.detail}\n` +
        (extra ? `${extra}\n` : '') +
        visualBlock({
          type: 'compare',
          title: top.title,
          left: { label: 'Lo que falla', tone: 'err', code: top.bad, note: 'Causa error o KO en Moulinette.' },
          right: { label: 'Enfoque seguro', tone: 'ok', code: top.good, note: 'Protegido ante casos borde.' },
        }) +
        `Prueba ese ajuste y dime si ahora pasan los casos de prueba.` +
        followupsBlock(['Ver flujo paso a paso', 'Dame un caso borde', '¿Por qué da Segfault?'])
      )
    }

    return (
      `He revisado tu código en **${ctxName}** y la estructura general se ve limpia (guardias y llamadas en orden).\n\n` +
      `- Revisa los **casos límite**: cadena vacía \`""\`, múltiples espacios/tabs \`"  \\t  "\` o \`0\`.\n` +
      `- Comprueba que el último carácter impreso o \`'\\0'\` coincida exacto con el subject.\n` +
      visualBlock(buildContextVisual(ctx)) +
      `¿Qué salida exacta te está dando frente a la esperada? Pégamela y lo ubicamos en segundos.` +
      followupsBlock(['Dame casos trampa', 'Explícame la lógica', '¿Cómo depuro con GDB?'])
    )
  }

  // ── 3. Segfault / crashes / errores de memoria ─────────────────────────────
  if (hasAny(q, ['segfault', 'segmentation', 'sigsegv', 'crash', 'bus error', 'core dump', 'violacion de segmento'])) {
    return (
      `Un **Segmentation Fault** ocurre cuando tu código intenta leer o escribir en memoria que no le pertenece. Casi siempre es una de estas 3 causas:\n\n` +
      `1. **Leer \`argv[1]\` sin comprobar \`argc\`**: si ejecutas sin argumentos, \`argv[1]\` es \`NULL\`.\n` +
      `2. **Desreferenciar \`NULL\`**: entrar a \`*str\` o \`node->next\` cuando el puntero vale \`NULL\`.\n` +
      `3. **Pasarse del \`'\\0'\`**: olvidar reservar \`len + 1\` en \`malloc\` o escribir fuera del array.\n` +
      visualBlock({
        type: 'compare',
        title: 'Patrón clásico de Segfault vs código seguro',
        left: {
          label: 'Provoca Segfault',
          tone: 'err',
          code: 'char *s = argv[1]; // si argc < 2 → NULL\nwhile (s[i])       // 💥 crash',
          note: 'No validó si existe argumento ni puntero.',
        },
        right: {
          label: 'Blindado',
          tone: 'ok',
          code: 'if (argc == 2 && argv[1])\n{\n    while (argv[1][i])\n        i++;\n}',
          note: 'Comprueba antes de desreferenciar.',
        },
      }) +
      `¿En qué línea o con qué entrada concreta te salta el crash?` +
      followupsBlock(['Revisa mi código', 'Explícame punteros * y &', 'Cómo usar malloc sin fugas'])
    )
  }

  // ── 4. Punteros (* y &, aritmética, puntero a puntero **) ──────────────────
  if (hasAny(q, ['puntero', 'pointer', 'desreferenc', 'asterisco', 'ampersand', 'direccion de memoria', 'char **', 'doble puntero'])) {
    return (
      `Un **puntero** no guarda el dato directamente: guarda la **dirección de memoria** donde vive ese dato.\n\n` +
      `- \`&x\` obtiene la **dirección** de \`x\` ("¿dónde vives?").\n` +
      `- \`*p\` entra en esa dirección para **leer o modificar** el valor ("abre la puerta").\n` +
      `- \`p++\` mueve la flecha a la **siguiente casilla** según el tamaño del tipo (\`+1B\` en \`char*\`, \`+4B\` en \`int*\`).\n` +
      visualBlock({
        type: 'memory',
        title: 'Cómo se mueve un puntero char *p',
        baseAddr: '0x200',
        cells: ['H', 'o', 'l', 'a', '\\0'],
        frames: [
          { pointers: [{ name: 'p', index: 0 }], active: [0], note: 'p = 0x200 → *p vale \'H\'.' },
          { pointers: [{ name: 'p', index: 1 }], active: [1], done: [0], note: 'p++ ahora vale 0x201 → *p es \'o\'.' },
          { pointers: [{ name: 'p', index: 4 }], active: [4], done: [0, 1, 2, 3], state: 'ok', note: '*p == \'\\0\' (0 = falso) → fin del string.' },
        ],
      }) +
      `¿Tu duda es con \`*\` vs \`&\`, con pasar punteros a una función (\`ft_swap\`), o con punteros dobles \`char **\`?` +
      followupsBlock(['Diferencia Stack vs Heap', 'Explícame argc y argv', 'Ir al Lab 3D de punteros'])
    )
  }

  // ── 5. Malloc, free, Stack vs Heap, leaks ──────────────────────────────────
  if (hasAny(q, ['malloc', 'free', 'heap', 'stack', 'leak', 'fuga', 'memoria dinamica', 'valgrind', 'calloc'])) {
    return (
      `En C tienes dos zonas principales de memoria:\n\n` +
      `- **Stack (pila)**: variables locales rápidas; desaparecen automáticamente al salir de la función.\n` +
      `- **Heap (montón)**: memoria que pides con \`malloc(bytes)\` y **sobrevive al \`return\`**, hasta que llamas a \`free(ptr)\`.\n` +
      visualBlock({
        type: 'compare',
        title: 'Regla de oro con malloc en 42',
        left: {
          label: 'Error típico',
          tone: 'err',
          code: 'char *dup = malloc(len);\n// falta +1 para \'\\0\' y falta if (!dup)',
          note: 'Desborde de 1 byte y sin guardia NULL.',
        },
        right: {
          label: 'Patrón limpio',
          tone: 'ok',
          code: 'char *dup = malloc(sizeof(char) * (len + 1));\nif (!dup)\n    return (NULL);\ndup[len] = \'\\0\';',
          note: 'Tamaño exacto + protección + terminador.',
        },
      }) +
      `Recuerda: por cada \`malloc\` exitoso debe existir un \`free\` cuando termine de usarse.` +
      followupsBlock(['¿Cómo evitar leaks en ft_split?', '¿Por qué da Segfault?', 'Ver Lab Stack vs Heap'])
    )
  }

  // ── 6. Bits, operadores bitwise, máscaras ──────────────────────────────────
  if (hasAny(q, ['bit', 'binario', 'mascara', 'shift', '<<', '>>', 'bitwise', 'potencia de 2', 'nibble', 'xor'])) {
    return (
      `Cada \`unsigned char\` tiene **8 bits** (del bit 7 al bit 0). Con dos operadores resuelves casi todo en 42:\n\n` +
      `- **Leer el bit \`i\`**: \`(octet >> i) & 1\` (lo mueves al extremo derecho y filtras con \`& 1\`).\n` +
      `- **Intercambiar mitades** (\`swap_bits\`): \`(octet >> 4) | (octet << 4)\`.\n` +
      `- **Potencia de 2**: \`n > 0 && (n & (n - 1)) == 0\` (solo un bit encendido).\n` +
      visualBlock({
        type: 'bits',
        title: 'Prueba los 8 bits en vivo (haz clic en cada bit)',
        interactive: true,
        frames: [
          { value: 65, highlight: [6, 0], op: '65 = 01000001 (\'A\')', note: 'Toca cualquier casilla para encender/apagar bits.' },
          { value: 65 >> 4 | ((65 << 4) & 0xff), highlight: [4, 2], op: 'swap_bits(65) = 00010100', note: 'Los 4 bits altos y bajos cambian de lado.' },
        ],
      }) +
      `¿Quieres practicarlo en \`print_bits\`, \`reverse_bits\` o \`swap_bits\`?` +
      followupsBlock(['Explícame reverse_bits', '¿Cómo funciona ASCII?', 'Ver Lab 3D de bits'])
    )
  }

  // ── 7. Listas enlazadas (t_list) ───────────────────────────────────────────
  if (hasAny(q, ['lista', 't_list', 'linked', 'nodo', '->next', 'lstnew', 'lstadd', 'lstclear', 'sort_list', 'remove_if'])) {
    return (
      `Una **lista enlazada (\`t_list\`)** es una cadena de nodos en el Heap donde cada nodo guarda su \`content\` y un puntero \`next\` al siguiente nodo (el último apunta a \`NULL\`).\n\n` +
      `- **Nunca pierdas \`head\`**: usa siempre un puntero auxiliar \`curr\` para recorrer.\n` +
      `- **Al borrar/liberar**: guarda \`tmp = curr->next\` **antes** de hacer \`free(curr)\`.\n` +
      visualBlock({
        type: 'list',
        title: 'Recorrido seguro de t_list',
        nodes: ['head', 'nodo 1', 'nodo 2'],
        frames: [
          { pointers: [{ name: 'curr', index: 0 }], active: 0, note: 'curr = head (conservas el inicio intacto).' },
          { pointers: [{ name: 'curr', index: 1 }], active: 1, note: 'Avanzas con curr = curr->next.' },
          { pointers: [{ name: 'curr', index: 2 }], active: 2, note: 'Último nodo: su next apunta a NULL.' },
          { pointers: [{ name: 'curr', index: 3 }], active: -1, note: 'curr == NULL → el while (curr) termina.' },
        ],
      }) +
      `¿Necesitas ayuda para recorrer, insertar al principio/final o liberar sin perder el siguiente nodo?` +
      followupsBlock(['¿Por qué t_list **lst?', 'Ver Bonus de Libft', '¿Cómo liberar sin leaks?'])
    )
  }

  // ── 8. argc / argv ─────────────────────────────────────────────────────────
  if (hasAny(q, ['argc', 'argv', 'argumento', 'parametro del main', 'linea de comando'])) {
    return (
      `Cuando lanzas \`./a.out "hola" "42"\`, el sistema le entrega a \`main(int argc, char **argv)\`:\n\n` +
      `- **\`argc\`** = cantidad total de cadenas (incluyendo el nombre del programa, aquí \`3\`).\n` +
      `- **\`argv[0]\`** = \`"./a.out"\`, **\`argv[1]\`** = \`"hola"\`, **\`argv[2]\`** = \`"42"\`, **\`argv[3]\`** = \`NULL\`.\n` +
      visualBlock({
        type: 'memory',
        title: 'Mapa de argv para ./a.out "hola" "42"',
        cells: ['"./a.out"', '"hola"', '"42"', 'NULL'],
        frames: [
          { pointers: [{ name: 'argv[0]', index: 0 }], active: [0], note: 'argv[0] siempre es el ejecutable.' },
          { pointers: [{ name: 'argv[1]', index: 1 }], active: [1], done: [0], note: 'Tu primer argumento real (existe solo si argc >= 2).' },
          { pointers: [{ name: 'argv[3]', index: 3 }], active: [3], done: [0, 1, 2], state: 'ok', note: 'argv[argc] siempre es NULL.' },
        ],
      }) +
      `Por eso en un ejercicio de 1 argumento comprobamos siempre \`if (argc == 2)\`.` +
      followupsBlock(['Ver ejemplos de Rank 02', '¿Por qué da Segfault?', 'Explícame punteros'])
    )
  }

  // ── 9. ASCII y caracteres ──────────────────────────────────────────────────
  if (hasAny(q, ['ascii', 'mayuscula', 'minuscula', 'digito', 'char a int', "c - '0'", 'rot_13', 'rotone'])) {
    return (
      `En C, cada \`char\` es simplemente un **número entero pequeño** (tabla ASCII):\n\n` +
      `- **Dígitos**: \`'0'\` (48) a \`'9'\` (57) → el valor numérico es \`c - '0'\`.\n` +
      `- **Mayúsculas ↔ Minúsculas**: \`'A'\` (65) y \`'a'\` (97) se diferencian en **32** (\`+32\` baja, \`-32\` sube).\n` +
      visualBlock({
        type: 'flow',
        title: 'Trucos ASCII que usarás en medio examen',
        steps: [
          { label: 'Dígito → int', state: "c - '0'", detail: "'7' (55) - '0' (48) = 7" },
          { label: 'int → Dígito', state: "n + '0'", detail: "7 + 48 = 55 ('7') para write()" },
          { label: 'Mayús ↔ Minús', state: '± 32', detail: "'a' (97) - 32 = 'A' (65)" },
          { label: 'Rotación circular', state: "(c - 'a' + k) % 26 + 'a'", detail: 'Vuelve a la a después de la z sin desbordar.' },
        ],
      }) +
      `¿Quieres aplicarlo a un ejercicio concreto como \`ft_atoi\`, \`ulstr\` o \`rot_13\`?` +
      followupsBlock(['Explícame ft_atoi', 'Explícame rot_13', 'Ver Explorador ASCII'])
    )
  }

  // ── 10. Palacio de la Memoria / Mnemotecnia ────────────────────────────────
  if (hasAny(q, ['palacio', 'mnemo', 'recordar', 'memoriz', 'olvid'])) {
    if (ctx.palacio) {
      return (
        `Para recordar **${ctx.nombre}** sin dudar el día del examen:\n\n` +
        `- **Personaje**: ${ctx.palacio.personaje} (en **${ctx.palacio.habitacion}**).\n` +
        `- **Imagen mental**: ${ctx.palacio.historia}\n` +
        visualBlock({
          type: 'flow',
          title: `3 anclas rápidas · ${ctx.nombre}`,
          steps: [
            { label: 'Ancla 1 · Entrada', state: ctx.tipoEntrega === 'programa' ? 'argc' : 'parámetros', detail: 'Valida antes de empezar.' },
            { label: 'Ancla 2 · Acción', state: ctx.palacio.personaje, detail: 'Recuerda qué hace el personaje en el bucle principal.' },
            { label: 'Ancla 3 · Cierre', state: ctx.tipoEntrega === 'programa' ? '\\n' : 'return', detail: 'Terminación limpia según el subject.' },
          ],
        }) +
        `¿Quieres probar a escribir el esqueleto desde cero ahora?` +
        followupsBlock(['Ver flujo algorítmico', 'Casos trampa Moulinette', 'Ir al Palacio'])
      )
    }
    return (
      `El **Palacio de la Memoria** agrupa los 56 ejercicios de Rank 02 en 4 habitaciones (Cocina, Salón, Dormitorio y Garaje) para que recuerdes la idea clave de cada uno en segundos.\n` +
      visualBlock({
        type: 'nav',
        title: 'Explora el Palacio de la Memoria',
        items: [
          { label: 'Abrir Palacio de la Memoria', to: '/palacio', badge: '4 habitaciones', desc: 'Recorre los 56 ejercicios con anclas visuales' },
          { label: 'Flashcards de repaso', to: '/flashcards', badge: 'Sintaxis C', desc: 'Refuerza patrones sin memorizar a ciegas' },
        ],
      }) +
      `¿De qué ejercicio quieres que te recuerde la asociación?` +
      followupsBlock(['Nivel 1 · Cocina', 'Nivel 2 · Salón', 'Cómo estudiar mejor'])
    )
  }

  // ── 11. Trampas / Casos borde / Moulinette ─────────────────────────────────
  if (hasAny(q, ['trampa', 'moulinette', 'borde', 'extremo', 'edge', 'caso'])) {
    const traps = ctx.trampas || []
    const steps =
      traps.length > 0
        ? traps.slice(0, 4).map((t, idx) => ({
            label: `Trampa ${idx + 1}`,
            state: t.titulo,
            detail: t.descripcion,
            tone: 'warn',
          }))
        : [
            { label: 'Cadena vacía ""', state: "s[0] == '\\0'", detail: 'Tu bucle debe salir limpio en la primera iteración.', tone: 'warn' },
            { label: 'Sin argumentos', state: 'argc != 2', detail: 'En programas Rank 02: imprime solo `\\n` y retorna `0`.', tone: 'warn' },
            { label: 'Espacios y tabs', state: "' ' y '\\t'", detail: 'Nunca asumas solo espacios; Moulinette siempre mete tabs.', tone: 'warn' },
          ]

    return (
      `Los puntos donde más gente cae en **${ctxName}** ante la Moulinette:\n` +
      visualBlock({
        type: 'flow',
        title: `Checklist anti-KO · ${ctxName}`,
        steps,
      }) +
      `¿Cuál de estos casos aún no has probado en tu solución?` +
      followupsBlock(['Revisa mi código', 'Verlo animado', 'Explícame la lógica'])
    )
  }

  // ── 12. Contexto activo: Libft ─────────────────────────────────────────────
  if (ctx.kind === 'libft') {
    const allowed = ctx.funcionesPermitidas.length ? ctx.funcionesPermitidas.join(', ') : 'ninguna externa'
    const deps = ctx.dependencias.length ? ` (puedes apoyarte en \`${ctx.dependencias.join('`, `')}\`)` : ''
    return (
      `Vamos a dejar clarísimo **\`${ctx.nombre}\`** (${ctx.parte}):\n\n` +
      `- **Contrato**: \`${ctx.prototipo}\`\n` +
      `- **Idea clave**: ${ctx.resumen}\n` +
      `- **Regla**: \`${ctx.regla}\` · Complejidad **${ctx.complejidad?.tiempo || 'O(n)'}** · Permitidas: \`${allowed}\`${deps}.\n` +
      visualBlock(buildContextVisual(ctx)) +
      `¿Qué parte quieres atacar primero: los casos borde, el código paso a paso o revisar tu intento?` +
      followupsBlock(['Casos borde de ' + ctx.nombre, 'Revisa mi código', 'Ver complejidad y memoria'])
    )
  }

  // ── 13. Contexto activo: Rank 02 ───────────────────────────────────────────
  if (ctx.kind === 'rank02') {
    const allowed = ctx.funcionesPermitidas.length ? ctx.funcionesPermitidas.join(', ') : 'ninguna externa'
    const summary = ctx.feynman
      ? ctx.feynman.split('\n').slice(0, 2).join(' ')
      : ctx.descripcion || `Ejercicio de Nivel ${ctx.nivel} (${ctx.tipoEntrega}).`

    return (
      `Veamos **\`${ctx.nombre}\`** (Nivel ${ctx.nivel} · ${ctx.tipoEntrega}) de forma clara:\n\n` +
      `- **Objetivo**: ${summary}\n` +
      `- **Permitidas**: \`${allowed}\`${ctx.prototipo ? ` · **Prototipo**: \`${ctx.prototipo}\`` : ''}\n` +
      (wantsVisual || mode !== 'directo' ? visualBlock(buildContextVisual(ctx)) : '') +
      `¿Quieres que revisemos tu código actual, los casos trampa o cómo escribir la condición del bucle?` +
      followupsBlock(['Ver animación paso a paso', 'Casos trampa Moulinette', 'Revisa mi código'])
    )
  }

  // ── 14. Contexto activo: Fundamentos ───────────────────────────────────────
  if (ctx.kind === 'fundamentos') {
    return (
      `En esta lección (**${ctx.titulo}**) la clave es: ${ctx.subtitulo || 'entender cómo piensa la máquina en C'}.\n` +
      visualBlock(buildContextVisual(ctx)) +
      `Pregúntame cualquier parte que no termine de hacer clic o dime si quieres un ejemplo en C aplicado a un ejercicio real.` +
      followupsBlock(['Dame un ejemplo en C', '¿Dónde se usa en Rank 02?', 'Explícamelo más simple'])
    )
  }

  // ── 15. Respuesta general amigable (cualquier duda de programación) ────────
  return (
    `¡Hola! Soy tu **Profesor 42**. Puedo ayudarte con **cualquier duda de programación en C**, algoritmos, punteros, memoria, **42 Libft**, **Exam Rank 02** o sobre cómo usar la plataforma.\n\n` +
    `- Pregúntame algo puntual (ej. *"¿qué diferencia hay entre \`char *s\` y \`char s[]\`?"*) o selecciona un ejercicio arriba para que vea tu código en vivo.\n` +
    `- Si activas el modo **Visual**, te responderé con diagramas animados paso a paso.\n` +
    visualBlock({
      type: 'flow',
      title: 'Cómo puedo ayudarte ahora mismo',
      steps: [
        { label: 'Dudas de C', state: 'punteros · malloc · bits', detail: 'Explicaciones claras con diagramas interactivos.' },
        { label: 'Tu código', state: 'Rank 02 & Libft', detail: 'Detecto bugs, segfaults y casos borde sin arruinar el aprendizaje.' },
        { label: 'Ruta guiada', state: 'Plataforma', detail: 'Te indico exactamente qué lección o ejercicio practicar después.' },
      ],
    }) +
    `¿Sobre qué tema o ejercicio tienes dudas hoy?` +
    followupsBlock(['Explícame punteros visualmente', '¿Por qué da Segfault?', '¿Cómo funciona la plataforma?'])
  )
}
