import {
  arc,
  badge,
  linkArrow,
  nodeRow,
  pointer,
} from '../../../components/iso/scenes.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Bonus: 9 funciones sobre listas enlazadas t_list.
   Cada lección tiene 5–6 pasos detallados con claves consistentes.
   ──────────────────────────────────────────────────────────────────────────── */

export const leccionesBonusListas = {
  ft_lstnew: {
    titulo: 'ft_lstnew',
    idea: 'Reservar sizeof(t_list) en el heap, guardar content y cerrar siempre next = NULL.',
    code: [
      '#include "libft.h"',
      '',
      't_list\t*ft_lstnew(void *content)',
      '{',
      '\tt_list\t*node;',
      '',
      '\tnode = (t_list *)malloc(sizeof(t_list));',
      '\tif (!node)',
      '\t\treturn (NULL);',
      '\tnode->content = content;',
      '\tnode->next = NULL;',
      '\treturn (node);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstnew
Prototipo   : t_list *ft_lstnew(void *content);
Permitidas  : malloc
--------------------------------------------------------------------------------
Reserva con malloc y devuelve un nuevo nodo. La variable miembro 'content' se
inicializa con 'content' y la variable 'next' con NULL.`,
    trampas: [
      'Olvidar node->next = NULL: next quedaría con basura y cualquier bucle while (lst) provocará segfault.',
      'Reservar sizeof(t_list *) (8 bytes) en vez de sizeof(t_list) (16 bytes del struct).',
      'Intentar hacer malloc/strdup de content: solo se guarda el puntero void * recibido.',
    ],
    steps: [
      {
        tag: 'STRUCT t_list',
        titulo: 'Anatomía de un nodo: void *content + struct s_list *next',
        cuerpo: 'Un nodo t_list son dos punteros juntos en memoria: uno al dato (content) y otro al siguiente nodo (next).',
        lines: [3, 5],
        datos: [{ label: 'sizeof(t_list)', valor: '2 punteros (16B)', activo: true }],
        caption: 'Estructura de dos campos de t_list.',
        scene: () => [
          { key: 'n0', x: 0, y: 0, h: 1, label: 'content', sub: 'void * (8B)', tone: 'info' },
          { key: 'n1', x: 1, y: 0, h: 1, label: 'next', sub: 't_list * (8B)', tone: 'accent' },
          badge('b', 0, 0, 'struct:', 'sizeof(t_list) = 16B', { tone: 'info' }),
        ],
      },
      {
        tag: 'MALLOC',
        titulo: 'malloc(sizeof(t_list)) entrega un bloque con basura',
        cuerpo: 'Pedimos espacio para el struct completo (no t_list *) y verificamos if (!node) return (NULL).',
        lines: [7, 8, 9],
        datos: [{ label: 'if (!node)', valor: 'return NULL', activo: true }],
        caption: 'Recién reservado: content y next contienen basura.',
        scene: () => [
          { key: 'n0', x: 0, y: 0, h: 1, label: '?', sub: 'content', tone: 'warn' },
          { key: 'n1', x: 1, y: 0, h: 1, label: '?', sub: 'next', tone: 'warn' },
          pointer('pn', 0, 0, 'node (basura)', { dy: -82, tone: 'warn' }),
          badge('b', 0, 0, 'malloc:', 'sin inicializar', { tone: 'warn' }),
        ],
      },
      {
        tag: 'CONTENT',
        titulo: 'node->content = content guarda la dirección del dato',
        cuerpo: 'No copiamos los bytes del dato; enlazamos el puntero void * tal cual llega (incluso si content es NULL).',
        lines: [10],
        datos: [{ label: 'node->content', valor: '"42"', activo: true }],
        caption: 'Campo content apuntando al dato "42".',
        scene: () => [
          { key: 'n0', x: 0, y: 0, h: 1, label: '"42"', sub: 'content ✓', tone: 'ok' },
          { key: 'n1', x: 1, y: 0, h: 1, label: '?', sub: 'next (aún ?)', tone: 'warn' },
          pointer('pn', 0, 0, 'content = "42"', { dy: -82, tone: 'ok' }),
          badge('b', 0, 0, 'paso 1:', 'node->content', { tone: 'accent' }),
        ],
      },
      {
        tag: 'NEXT = NULL',
        titulo: 'node->next = NULL cierra la cola del nodo',
        cuerpo: 'Sin esta línea, next apuntaría a basura y las funciones como ft_lstsize o ft_lstclear leerían memoria inválida.',
        aviso: 'Siempre inicializa next = NULL al construir un nodo nuevo.',
        lines: [11],
        datos: [{ label: 'node->next', valor: 'NULL ✓', activo: true }],
        caption: 'El enlace next queda cerrado en NULL.',
        scene: () => [
          ...nodeRow(['"42"'], { prefix: 'n', toneOf: () => 'ok' }),
          linkArrow('lk', { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, 'next', { tone: 'ok' }),
          badge('b', 0, 0, 'paso 2:', 'next = NULL ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (node) — nodo aislado listo en O(1)',
        cuerpo: 'Devuelve el puntero al nuevo nodo, listo para insertarse con lstadd_front o lstadd_back.',
        lines: [12],
        datos: [{ label: 'return', valor: 'node ✓', activo: true }],
        caption: 'Nodo válido devuelto en tiempo O(1).',
        scene: () => [
          ...nodeRow(['"42"'], { prefix: 'n', toneOf: () => 'ok' }),
          pointer('pn', 0, 0, 'return node ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', 'node (O(1)) ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstadd_front: {
    titulo: 'ft_lstadd_front',
    idea: 'PRIMERO enganchar new->next = *lst, DESPUÉS mover la cabeza *lst = new.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_lstadd_front(t_list **lst, t_list *new)',
      '{',
      '\tif (lst != NULL && new != NULL)',
      '\t{',
      '\t\tnew->next = *lst;',
      '\t\t*lst = new;',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstadd_front
Prototipo   : void ft_lstadd_front(t_list **lst, t_list *new);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Añade el nodo 'new' al principio de la lista 'lst'.`,
    trampas: [
      'Invertir el orden (*lst = new; new->next = *lst;): pierdes el puntero a [A] y creas un bucle infinito sobre new!',
      'No comprobar lst != NULL && new != NULL.',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'Tenemos *lst → [A] → [B] y un nodo nuevo [NEW]',
        cuerpo: 'Recibimos t_list **lst (doble puntero) porque necesitamos cambiar a dónde apunta la variable cabeza del llamador.',
        lines: [3, 5],
        datos: [
          { label: '*lst', valor: '[A]', activo: true },
          { label: 'new', valor: '[NEW]', activo: true },
        ],
        caption: '[NEW] arriba; lista actual [A → B → NULL] abajo.',
        scene: () => [
          ...nodeRow(['NEW'], { y: 0, prefix: 'nw', toneOf: () => 'accent' }).slice(0, 1),
          ...nodeRow(['A', 'B'], { y: 3, prefix: 'ls', toneOf: () => 'base' }),
          pointer('pl', 0, 3, '*lst', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'objetivo:', 'insertar al frente', { tone: 'accent' }),
        ],
      },
      {
        tag: 'TRAMPA ORDEN',
        titulo: 'Si hicieras *lst = new primero → ¡pierdes [A] y creas ciclo!',
        cuerpo: 'Si sobrescribes *lst antes de salvarlo, nadie recuerda dónde estaba [A → B] (fuga de memoria) y new->next = *lst apuntaría a sí mismo.',
        aviso: 'El orden de las líneas 7 y 8 es sagrado.',
        lines: [7, 8],
        datos: [{ label: 'error fatal', valor: 'new->next = new (ciclo!)', activo: true }],
        caption: 'Mover *lst antes de enganchar rompe la cadena.',
        scene: () => [
          ...nodeRow(['NEW'], { y: 0, prefix: 'nw', toneOf: () => 'err' }).slice(0, 1),
          ...nodeRow(['A', 'B'], { y: 3, prefix: 'ls', toneOf: () => 'ghost' }),
          pointer('pl', 0, 0, '*lst perdido!', { dy: -82, tone: 'err' }),
          badge('b', 0, 0, 'orden inverso:', 'fuga + ciclo ✗', { tone: 'err' }),
        ],
      },
      {
        tag: 'PASO 1',
        titulo: 'PRIMERO: new->next = *lst',
        cuerpo: 'Enganchamos la salida de [NEW] al primer nodo actual [A]. Ahora [NEW] sostiene toda la cadena vieja.',
        lines: [7],
        datos: [{ label: 'new->next', valor: '[A]', activo: true }],
        caption: 'new->next apunta a [A] mientras *lst aún sigue ahí.',
        scene: () => [
          ...nodeRow(['NEW'], { y: 0, prefix: 'nw', toneOf: () => 'accent' }).slice(0, 1),
          ...nodeRow(['A', 'B'], { y: 3, prefix: 'ls', toneOf: (_t, i) => (i === 0 ? 'info' : 'base') }),
          arc('lk', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'new->next', { tone: 'accent' }),
          pointer('pl', 0, 3, '*lst (aún A)', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'paso 1:', 'new->next = *lst', { tone: 'accent' }),
        ],
      },
      {
        tag: 'PASO 2',
        titulo: 'DESPUÉS: *lst = new mueve la cabeza',
        cuerpo: 'Ahora sí movemos *lst para que apunte a [NEW]. Si *lst era NULL, new->next quedó en NULL y *lst apunta a new.',
        lines: [8],
        datos: [{ label: '*lst', valor: '[NEW] ✓', activo: true }],
        caption: 'La cabeza apunta ahora al nuevo primer nodo.',
        scene: () => [
          ...nodeRow(['NEW', 'A', 'B'], { prefix: 'ls', toneOf: (_t, i) => (i === 0 ? 'ok' : 'base') }),
          linkArrow('l0', { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, 'next', { tone: 'ok' }),
          pointer('pl', 0, 0, '*lst = new ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'paso 2:', '*lst = new ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'O(1)',
        titulo: 'Lista resultante: NEW → A → B → NULL',
        cuerpo: 'Insertar al principio de una lista enlazada cuesta siempre O(1) sin importar cuántos nodos haya.',
        lines: [7, 8, 10],
        datos: [{ label: 'lista', valor: 'NEW → A → B → NULL ✓', activo: true }],
        caption: 'Inserción al frente en tiempo constante O(1).',
        scene: () => [
          ...nodeRow(['NEW', 'A', 'B'], { prefix: 'ls', toneOf: () => 'ok' }),
          badge('b', 0, 0, 'O(1):', 'NEW → A → B ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstsize: {
    titulo: 'ft_lstsize',
    idea: 'Recorrer mientras lst != NULL sumando 1 en cada nodo y saltando con lst = lst->next.',
    code: [
      '#include "libft.h"',
      '',
      'int\tft_lstsize(t_list *lst)',
      '{',
      '\tint\tcount;',
      '',
      '\tcount = 0;',
      '\twhile (lst)',
      '\t{',
      '\t\tcount++;',
      '\t\tlst = lst->next;',
      '\t}',
      '\treturn (count);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstsize
Prototipo   : int ft_lstsize(t_list *lst);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Cuenta el número de nodos de una lista.`,
    trampas: [
      'Usar while (lst->next): se dejaría el último nodo sin contar y haría segfault con lst == NULL.',
      'Creer que mover lst cambia la lista original: lst entra por valor (copia del puntero).',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'count = 0; lst entra por valor sobre [A]',
        cuerpo: 'Podemos avanzar lst sin perder la cabeza en el llamador. Si lst fuera NULL, ni entra al while y devuelve 0.',
        lines: [3, 5, 7],
        datos: [{ label: 'count', valor: '0', activo: true }],
        caption: 'Inicio en el primer nodo con count = 0.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pl', 0, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'count =', '0', { tone: 'info' }),
        ],
      },
      {
        tag: 'NODO 1',
        titulo: 'Cuenta [A] (count = 1) y salta a lst->next ([B])',
        cuerpo: 'lst != NULL es cierto: suma 1 y sigue el puntero next hasta el segundo nodo.',
        lines: [8, 10, 11],
        datos: [{ label: 'count', valor: '1', activo: true }],
        caption: 'Primer nodo contado; puntero salta a [B].',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          linkArrow('l0', { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, '->next', { tone: 'ok' }),
          pointer('pl', 1, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'count =', '1', { tone: 'accent' }),
        ],
      },
      {
        tag: 'NODO 2',
        titulo: 'Cuenta [B] (count = 2) y salta a [C]',
        cuerpo: 'Segunda iteración: suma count = 2 y avanza a [C].',
        lines: [8, 10, 11],
        datos: [{ label: 'count', valor: '2', activo: true }],
        caption: 'Dos nodos contados; apuntando a [C].',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i < 2 ? 'ok' : 'accent') }),
          linkArrow('l1', { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '->next', { tone: 'accent' }),
          pointer('pl', 2, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'count =', '2', { tone: 'accent' }),
        ],
      },
      {
        tag: 'NODO 3',
        titulo: 'Cuenta [C] (count = 3) y salta a NULL',
        cuerpo: 'Tercera vuelta: cuenta el último nodo [C] (count = 3) y lst pasa a valer C->next = NULL.',
        aviso: 'lst entra por valor (copia del puntero): mover lst = lst->next nunca modifica la cabeza en el llamador.',
        lines: [8, 10, 11],
        datos: [
          { label: 'count', valor: '3', activo: true },
          { label: 'lst', valor: 'NULL', activo: true },
        ],
        caption: 'Tras contar el último nodo, lst cae en NULL.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: () => 'ok' }),
          pointer('pl', 3, 0, 'lst == NULL', { dy: 62, tone: 'warn' }),
          badge('b', 0, 0, 'count =', '3 (en NULL)', { tone: 'warn' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'while (NULL) falla → return (3)',
        cuerpo: 'Al evaluar NULL como falso, sale del bucle y retorna count = 3.',
        lines: [8, 13],
        datos: [{ label: 'return (count)', valor: '3 ✓', activo: true }],
        caption: 'Recorrido O(n) terminado en NULL.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: () => 'ok' }),
          badge('b', 0, 0, 'return:', '3 ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstlast: {
    titulo: 'ft_lstlast',
    idea: 'Comprobar lst != NULL y detenerse cuando lst->next == NULL (un paso antes que lstsize).',
    code: [
      '#include "libft.h"',
      '',
      't_list\t*ft_lstlast(t_list *lst)',
      '{',
      '\tif (!lst)',
      '\t\treturn (NULL);',
      '\twhile (lst->next)',
      '\t\tlst = lst->next;',
      '\treturn (lst);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstlast
Prototipo   : t_list *ft_lstlast(t_list *lst);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Devuelve el último nodo de la lista.`,
    trampas: [
      'No poner if (!lst) return (NULL): evaluar lst->next sobre NULL hace segfault.',
      'Escribir while (lst) en lugar de while (lst->next): se pasaría del último nodo y devolvería siempre NULL.',
    ],
    steps: [
      {
        tag: 'GUARDIA NULL',
        titulo: 'Proteger if (!lst) return (NULL) antes de leer lst->next',
        cuerpo: 'Una lista vacía no tiene nodos ni campo next. Comprobar !lst al principio evita desreferenciar NULL.',
        lines: [3, 5, 6],
        datos: [{ label: 'si !lst', valor: 'return NULL', activo: true }],
        caption: 'Nunca leas lst->next sin confirmar que lst existe.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pl', 0, 0, 'lst != NULL ✓', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'guardia:', 'if (!lst) NULL', { tone: 'info' }),
        ],
      },
      {
        tag: 'AVANZA [A]',
        titulo: 'En [A]: A->next es [B] (≠ NULL) → salta a [B]',
        cuerpo: 'Mientras haya un nodo después del actual, podemos avanzar con seguridad.',
        lines: [7, 8],
        datos: [{ label: 'A->next', valor: '[B] ≠ NULL', activo: true }],
        caption: 'Mira un nodo hacia delante antes de dar el paso.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'ghost' : i === 1 ? 'accent' : 'base') }),
          linkArrow('l0', { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, '->next', { tone: 'accent' }),
          pointer('pl', 1, 0, 'lst = [B]', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'en [A]:', 'next != NULL', { tone: 'accent' }),
        ],
      },
      {
        tag: 'AVANZA [B]',
        titulo: 'En [B]: B->next es [C] (≠ NULL) → salta a [C]',
        cuerpo: 'Como [B] todavía apunta a [C], avanza un paso más.',
        lines: [7, 8],
        datos: [{ label: 'B->next', valor: '[C] ≠ NULL', activo: true }],
        caption: 'Salta desde [B] hasta el último nodo [C].',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i < 2 ? 'ghost' : 'accent') }),
          linkArrow('l1', { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '->next', { tone: 'accent' }),
          pointer('pl', 2, 0, 'lst = [C]', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'en [B]:', 'next != NULL', { tone: 'accent' }),
        ],
      },
      {
        tag: 'FRENO [C]',
        titulo: 'En [C]: C->next es NULL → frena ENCIMA de [C]',
        cuerpo: 'Aquí while (lst->next) es falso. NO da el paso hacia NULL; queda detenido justo sobre el último nodo.',
        aviso: 'Si la lista tuviera 1 solo nodo [A], C->next sería NULL desde el principio y devolvería [A].',
        lines: [7],
        datos: [{ label: 'C->next', valor: 'NULL (para!)', activo: true }],
        caption: 'Parada exacta sobre el nodo final.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 2 ? 'ok' : 'ghost') }),
          pointer('pl', 2, 0, 'next == NULL', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'freno:', 'C->next == NULL', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (lst) devuelve el puntero al nodo [C]',
        cuerpo: 'Retorna la dirección de [C] en O(n).',
        lines: [9],
        datos: [{ label: 'return', valor: '[C] ✓', activo: true }],
        caption: 'Último nodo localizado.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 2 ? 'ok' : 'ghost') }),
          pointer('pl', 2, 0, 'return [C] ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', '[C] ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstadd_back: {
    titulo: 'ft_lstadd_back',
    idea: 'Si *lst está vacía, *lst = new; si no, avanzar curr hasta curr->next == NULL y enganchar curr->next = new.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_lstadd_back(t_list **lst, t_list *new)',
      '{',
      '\tt_list\t*curr;',
      '',
      '\tif (!lst || !new)',
      '\t\treturn ;',
      '\tif (!*lst)',
      '\t\t*lst = new;',
      '\telse',
      '\t{',
      '\t\tcurr = *lst;',
      '\t\twhile (curr->next)',
      '\t\t\tcurr = curr->next;',
      '\t\tcurr->next = new;',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstadd_back
Prototipo   : void ft_lstadd_back(t_list **lst, t_list *new);
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Añade el nodo 'new' al final de la lista 'lst'.`,
    trampas: [
      'Olvidar if (!*lst) *lst = new;: con lista vacía, curr sería NULL y curr->next haría segfault.',
      'Avanzar hasta curr == NULL en vez de curr->next == NULL: no podrías modificar el next del último nodo.',
    ],
    steps: [
      {
        tag: 'CASO VACÍA',
        titulo: 'Validar !lst || !new y comprobar si !*lst',
        cuerpo: 'Si *lst es NULL (lista vacía), no hay cola que buscar: simplemente ponemos *lst = new y acabamos.',
        aviso: 'La guarda if (!*lst) es vital: con lista vacía no existe último nodo y curr->next haría segfault.',
        lines: [7, 9, 10],
        datos: [{ label: 'si !*lst', valor: '*lst = new', activo: true }],
        caption: 'Caso especial cuando la lista está vacía.',
        scene: () => [
          ...nodeRow(['NEW'], { prefix: 'nw', toneOf: () => 'info' }),
          pointer('pc', 0, 0, 'si *lst==NULL → *lst=new', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'caso vacío:', '*lst = new', { tone: 'info' }),
        ],
      },
      {
        tag: 'CURSOR curr',
        titulo: 'Si hay nodos, curr = *lst empieza en [A]',
        cuerpo: 'Nunca movemos *lst directamente (perderíamos el principio de la lista!). Usamos el cursor auxiliar curr.',
        lines: [13],
        datos: [
          { label: 'curr', valor: '[A]', activo: true },
          { label: 'new', valor: '[NEW]', activo: false },
        ],
        caption: 'Lista [A → B] arriba; nuevo nodo [NEW] abajo.',
        scene: () => [
          ...nodeRow(['A', 'B'], { y: 0, prefix: 'ls', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          ...nodeRow(['NEW'], { y: 3, prefix: 'nw', toneOf: () => 'info' }).slice(0, 1),
          pointer('pc', 0, 0, 'curr = *lst', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'curr:', '[A] (cabeza)', { tone: 'accent' }),
        ],
      },
      {
        tag: 'BUSCAR COLA',
        titulo: 'while (curr->next) lleva curr hasta el último nodo [B]',
        cuerpo: 'Como A->next es [B] (≠ NULL), curr salta a [B]. Allí B->next es NULL, así que el bucle frena sobre [B].',
        lines: [14, 15],
        datos: [{ label: 'curr', valor: '[B] (curr->next == NULL)', activo: true }],
        caption: 'curr se detiene sobre la cola actual [B].',
        scene: () => [
          ...nodeRow(['A', 'B'], { y: 0, prefix: 'ls', toneOf: (_t, i) => (i === 1 ? 'accent' : 'ghost') }),
          ...nodeRow(['NEW'], { y: 3, prefix: 'nw', toneOf: () => 'info' }).slice(0, 1),
          pointer('pc', 1, 0, 'curr = [B]', { dy: -82, tone: 'accent' }),
          badge('b', 0, 0, 'cola:', '[B] encontrado', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ENLAZAR',
        titulo: 'curr->next = new conecta [B] con [NEW]',
        cuerpo: 'Sobrescribimos el campo next del último nodo [B] (que era NULL) con la dirección de [NEW].',
        lines: [16],
        datos: [{ label: 'B->next', valor: '[NEW] ✓', activo: true }],
        caption: '[B] apunta ahora hacia [NEW].',
        scene: () => [
          ...nodeRow(['A', 'B'], { y: 0, prefix: 'ls', toneOf: (_t, i) => (i === 1 ? 'ok' : 'base') }),
          ...nodeRow(['NEW'], { y: 3, prefix: 'nw', toneOf: () => 'ok' }).slice(0, 1),
          arc('lk', { x: 1, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'curr->next', { tone: 'ok' }),
          badge('b', 0, 0, 'enlaza:', 'B->next = NEW', { tone: 'ok' }),
        ],
      },
      {
        tag: 'LISTA FINAL',
        titulo: 'Cadena completa: A → B → NEW → NULL',
        cuerpo: '*lst sigue apuntando intacto a [A] y [NEW] cierra la lista al final en tiempo O(n).',
        lines: [16, 17, 18],
        datos: [{ label: 'lista', valor: 'A → B → NEW → NULL ✓', activo: true }],
        caption: 'Nuevo nodo añadido al final en O(n).',
        scene: () => [
          ...nodeRow(['A', 'B', 'NEW'], { prefix: 'ls', toneOf: (_t, i) => (i === 2 ? 'ok' : 'base') }),
          pointer('pc', 2, 0, 'nueva cola ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'O(n):', 'A → B → NEW ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstdelone: {
    titulo: 'ft_lstdelone',
    idea: 'Liberar primero el contenido con del(lst->content) y después el nodo con free(lst). Nunca al revés.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_lstdelone(t_list *lst, void (*del)(void*))',
      '{',
      '\tif (lst && del)',
      '\t{',
      '\t\tdel(lst->content);',
      '\t\tfree(lst);',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstdelone
Prototipo   : void ft_lstdelone(t_list *lst, void (*del)(void *));
Permitidas  : free
--------------------------------------------------------------------------------
Toma como parámetro un nodo 'lst' y libera la memoria de su contenido usando la
función 'del', además de liberar el nodo. La memoria de 'next' no debe liberarse.`,
    trampas: [
      'Hacer free(lst) ANTES de del(lst->content): leer lst->content tras liberar lst es use-after-free!',
      'Liberar lst->next: ft_lstdelone borra solo un nodo; el llamador se encarga del resto.',
    ],
    steps: [
      {
        tag: 'ANATOMÍA',
        titulo: 'El nodo [B] apunta a un bloque "data" en el heap y a [C]',
        cuerpo: 'Queremos borrar [B] sin causar fugas de memoria ni destruir a su vecino [C].',
        lines: [3, 5],
        datos: [
          { label: 'B->content', valor: '"data" (heap)', activo: true },
          { label: 'B->next', valor: '[C] (no tocar)', activo: false },
        ],
        caption: 'Nodo [B] arriba; su contenido "data" en heap abajo.',
        scene: () => [
          ...nodeRow(['B', 'C'], { y: 0, prefix: 'nd', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          ...nodeRow(['data'], { y: 3, prefix: 'dt', toneOf: () => 'info' }).slice(0, 1),
          arc('ct', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'content', { tone: 'info' }),
          badge('b', 0, 0, 'guardia:', 'if (lst && del)', { tone: 'info' }),
        ],
      },
      {
        tag: 'TRAMPA UAF',
        titulo: 'Si hicieras free(lst) primero → Use-After-Free!',
        cuerpo: 'Una vez ejecutado free(lst), el puntero lst apunta a memoria devuelta al sistema. Leer lst->content después es comportamiento indefinido.',
        aviso: 'Valgrind / AddressSanitizer reportaría "Invalid read of size 8".',
        lines: [7, 8],
        datos: [{ label: 'free antes', valor: 'use-after-free ✗', activo: true }],
        caption: 'Nunca liberes el contenedor antes que su contenido.',
        scene: () => [
          ...nodeRow(['freed!'], { y: 0, prefix: 'nd', toneOf: () => 'err' }).slice(0, 1),
          ...nodeRow(['data (fuga!)'], { y: 3, prefix: 'dt', toneOf: () => 'err' }).slice(0, 1),
          badge('b', 0, 0, 'error:', 'use-after-free ✗', { tone: 'err' }),
        ],
      },
      {
        tag: 'PASO 1 · DEL',
        titulo: 'Primero: del(lst->content) libera "data"',
        cuerpo: 'Llamamos a la función del pasando lst->content mientras el struct lst aún es completamente válido.',
        lines: [7],
        datos: [{ label: '1º', valor: 'del(B->content) ✓', activo: true }],
        caption: 'El contenido interior se libera primero con seguridad.',
        scene: () => [
          ...nodeRow(['B', 'C'], { y: 0, prefix: 'nd', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          ...nodeRow(['freed'], { y: 3, prefix: 'dt', toneOf: () => 'ghost' }).slice(0, 1),
          arc('dl', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'del(content)', { tone: 'err' }),
          badge('b', 0, 0, 'paso 1:', 'del(lst->content)', { tone: 'accent' }),
        ],
      },
      {
        tag: 'PASO 2 · FREE',
        titulo: 'Después: free(lst) libera el struct del nodo [B]',
        cuerpo: 'Ahora que el payload ya está liberado, hacemos free(lst) sobre el nodo.',
        lines: [8],
        datos: [{ label: '2º', valor: 'free(B) ✓', activo: true }],
        caption: 'El struct del nodo [B] se libera limpiamente.',
        scene: () => [
          ...nodeRow(['freed', 'C'], { y: 0, prefix: 'nd', toneOf: (_t, i) => (i === 0 ? 'ghost' : 'ok') }),
          pointer('p0', 0, 0, 'free(lst) ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'paso 2:', 'free(lst) ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'VECINO SALVO',
        titulo: 'El nodo [C] (next) permanece intacto',
        cuerpo: 'ft_lstdelone no toca lst->next: quien la invoca decide qué hacer con [C].',
        lines: [8, 9, 10],
        datos: [{ label: '[C]', valor: 'intacto ✓', activo: true }],
        caption: '0 fugas y vecino preservado.',
        scene: () => [
          ...nodeRow(['C'], { y: 0, prefix: 'nd', toneOf: () => 'ok' }),
          badge('b', 0, 0, 'listo:', '1 nodo liberado ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstclear: {
    titulo: 'ft_lstclear',
    idea: 'Guardar next = current->next ANTES de destruir current, repetir hasta NULL y dejar *lst = NULL.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_lstclear(t_list **lst, void (*del)(void*))',
      '{',
      '\tt_list\t*next;',
      '\tt_list\t*current;',
      '',
      '\tif (lst && del)',
      '\t{',
      '\t\tcurrent = *lst;',
      '\t\twhile (current)',
      '\t\t{',
      '\t\t\tnext = current->next;',
      '\t\t\tdel(current->content);',
      '\t\t\tfree(current);',
      '\t\t\tcurrent = next;',
      '\t\t}',
      '\t\t*lst = NULL;',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstclear
Prototipo   : void ft_lstclear(t_list **lst, void (*del)(void *));
Permitidas  : free
--------------------------------------------------------------------------------
Elimina y libera el nodo dado y todos los consecutivos usando 'del' y free.
Finalmente, el puntero a la lista debe quedar puesto a NULL.`,
    trampas: [
      'Leer current->next DESPUÉS de free(current): use-after-free inmediato.',
      'Olvidar *lst = NULL al acabar: el llamador conservaría un puntero colgante (dangling pointer) a memoria liberada.',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'current = *lst apunta a [A] en [A → B → C → NULL]',
        cuerpo: 'Comprobamos lst && del y preparamos el cursor current en la cabeza de la lista.',
        lines: [3, 8, 10],
        datos: [{ label: 'current', valor: '[A]', activo: true }],
        caption: 'Tres nodos por liberar en cadena.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pc', 0, 0, 'current', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'inicio:', 'current = *lst', { tone: 'accent' }),
        ],
      },
      {
        tag: 'SALVAR NEXT',
        titulo: 'Paso clave: next = current->next ([B]) ANTES de free',
        cuerpo: 'Anotamos la dirección de [B] en `next` antes de destruir [A]. Sin esto, perderíamos el puente al resto de la lista.',
        aviso: 'Regla de oro al liberar una lista: SIEMPRE guarda next = current->next antes de llamar a free(current).',
        lines: [11, 13],
        datos: [
          { label: 'current', valor: '[A]', activo: true },
          { label: 'next', valor: '[B] (a salvo)', activo: true },
        ],
        caption: 'Dos punteros coordinados: current y next.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'accent' : i === 1 ? 'info' : 'base') }),
          pointer('pc', 0, 0, 'current', { dy: -82, tone: 'accent' }),
          pointer('pn', 1, 0, 'next (a salvo)', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, '1º:', 'next = curr->next', { tone: 'info' }),
        ],
      },
      {
        tag: 'BORRA [A]',
        titulo: 'del(A->content) → free(A) → current = next ([B])',
        cuerpo: 'Libera el contenido y el nodo [A], y salta con seguridad a [B] usando el puntero guardado en `next`.',
        lines: [14, 15, 16],
        datos: [
          { label: 'liberado', valor: '[A]', activo: true },
          { label: 'current', valor: '[B]', activo: true },
        ],
        caption: '[A] liberado; current continúa en [B].',
        scene: () => [
          ...nodeRow(['free', 'B', 'C'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'ghost' : i === 1 ? 'accent' : 'base') }),
          pointer('pc', 1, 0, 'current = [B]', { dy: -82, tone: 'accent' }),
          pointer('pn', 2, 0, 'next = [C]', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'paso:', '[A] liberado ✓', { tone: 'warn' }),
        ],
      },
      {
        tag: 'BORRA [B]',
        titulo: 'Salva next = [C], libera [B] y salta a [C]',
        cuerpo: 'Repite exactamente el mismo protocolo seguro sobre el segundo nodo.',
        lines: [13, 14, 15, 16],
        datos: [
          { label: 'liberados', valor: '[A], [B]', activo: true },
          { label: 'current', valor: '[C]', activo: true },
        ],
        caption: 'Solo queda [C] por liberar.',
        scene: () => [
          ...nodeRow(['free', 'free', 'C'], { prefix: 'n', toneOf: (_t, i) => (i < 2 ? 'ghost' : 'accent') }),
          pointer('pc', 2, 0, 'current = [C]', { dy: -82, tone: 'accent' }),
          pointer('pn', 3, 0, 'next = NULL', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'paso:', '[B] liberado ✓', { tone: 'warn' }),
        ],
      },
      {
        tag: 'BORRA [C]',
        titulo: 'Libera el último nodo [C] y current pasa a NULL',
        cuerpo: 'Guarda next = NULL, libera [C] y current = NULL detiene el bucle.',
        lines: [11, 14, 15, 16],
        datos: [{ label: 'current', valor: 'NULL (fin while)', activo: true }],
        caption: 'Toda la cadena ha sido liberada.',
        scene: () => [
          ...nodeRow(['free', 'free', 'free'], { prefix: 'n', toneOf: () => 'ghost' }),
          pointer('pc', 3, 0, 'current == NULL', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'heap:', '0 fugas ✓', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RESET *LST',
        titulo: '*lst = NULL evita punteros colgantes en el llamador',
        cuerpo: 'Pone la variable original del llamador a NULL para que nadie vuelva a acceder a la memoria recién liberada.',
        lines: [18],
        datos: [{ label: '*lst', valor: 'NULL ✓', activo: true }],
        caption: 'Lista completamente vacía y puntero a NULL.',
        scene: () => [
          { key: 'head', x: 0, y: 0, h: 1, label: '*lst', sub: 'cabeza', tone: 'info' },
          { key: 'nfin', x: 2, y: 0, h: 1, label: 'NULL', sub: 'sin dangling ptr', tone: 'ok' },
          linkArrow('clr', { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '= NULL', { tone: 'ok' }),
          pointer('pc', 0, 0, '*lst = NULL ✓', { dy: -82, tone: 'ok' }),
          badge('b', 0, 0, 'final:', '*lst = NULL ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstiter: {
    titulo: 'ft_lstiter',
    idea: 'Recorrer cada nodo aplicando f(lst->content) in-place sin alterar punteros ni reservar memoria.',
    code: [
      '#include "libft.h"',
      '',
      'void\tft_lstiter(t_list *lst, void (*f)(void *))',
      '{',
      '\tif (lst && f)',
      '\t{',
      '\t\twhile (lst)',
      '\t\t{',
      '\t\t\tf(lst->content);',
      '\t\t\tlst = lst->next;',
      '\t\t}',
      '\t}',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstiter
Prototipo   : void ft_lstiter(t_list *lst, void (*f)(void *));
Permitidas  : Ninguna
--------------------------------------------------------------------------------
Itera la lista 'lst' y aplica la función 'f' al contenido de cada nodo.`,
    trampas: [
      'No validar if (lst && f) antes del while.',
      'Llamar f(lst) en lugar de f(lst->content).',
    ],
    steps: [
      {
        tag: 'GUARDIA',
        titulo: 'Validar lst && f sobre [a] → [b] → [c]',
        cuerpo: 'Si la lista está vacía o el puntero a función es NULL, no hace nada. Si ambos existen, empieza en el primer nodo.',
        lines: [3, 5, 7],
        datos: [{ label: 'nodo actual', valor: '[a]', activo: true }],
        caption: 'Tres nodos listos para transformarse in-place.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          pointer('pl', 0, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'guardia:', 'if (lst && f)', { tone: 'info' }),
        ],
      },
      {
        tag: 'APLICA [0]',
        titulo: 'f(lst->content) transforma "a" → "A" y avanza',
        cuerpo: 'Invoca el callback sobre el contenido del primer nodo y salta a lst->next.',
        aviso: 'f recibe lst->content (el dato), NO el struct lst: la estructura de nodos y sus enlaces next no se tocan.',
        lines: [9, 10],
        datos: [{ label: 'nodo 0', valor: '"a" → "A"', activo: true }],
        caption: 'Primer nodo transformado; salta al segundo.',
        scene: () => [
          ...nodeRow(['A', 'b', 'c'], { prefix: 'n', toneOf: (_t, i) => (i === 0 ? 'ok' : i === 1 ? 'accent' : 'base') }),
          linkArrow('l0', { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, '->next', { tone: 'ok' }),
          pointer('pl', 1, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'f("a"):', '"A"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'APLICA [1]',
        titulo: 'f(lst->content) transforma "b" → "B" y avanza',
        cuerpo: 'Aplica f al contenido del segundo nodo sin tocar los enlaces next.',
        lines: [9, 10],
        datos: [{ label: 'nodo 1', valor: '"b" → "B"', activo: true }],
        caption: 'Segundo nodo transformado; salta al tercero.',
        scene: () => [
          ...nodeRow(['A', 'B', 'c'], { prefix: 'n', toneOf: (_t, i) => (i < 2 ? 'ok' : 'accent') }),
          linkArrow('l1', { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, '->next', { tone: 'accent' }),
          pointer('pl', 2, 0, 'lst', { dy: 62, tone: 'accent' }),
          badge('b', 0, 0, 'f("b"):', '"B"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'APLICA [2]',
        titulo: 'f(lst->content) transforma "c" → "C" y cae en NULL',
        cuerpo: 'Último nodo transformado; lst = lst->next pasa a NULL.',
        lines: [9, 10],
        datos: [{ label: 'nodo 2', valor: '"c" → "C"', activo: true }],
        caption: 'Tercer nodo transformado.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: () => 'ok' }),
          pointer('pl', 3, 0, 'lst == NULL', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'f("c"):', '"C"', { tone: 'ok' }),
        ],
      },
      {
        tag: 'FIN',
        titulo: 'Lista actualizada in-place: A → B → C → NULL',
        cuerpo: 'Cero asignaciones nuevas; cada nodo recibió f exactamente una vez en orden.',
        lines: [7, 12, 13],
        datos: [{ label: 'resultado', valor: 'A → B → C ✓', activo: true }],
        caption: 'Recorrido O(n) sin memoria extra.',
        scene: () => [
          ...nodeRow(['A', 'B', 'C'], { prefix: 'n', toneOf: () => 'ok' }),
          badge('b', 0, 0, 'O(n) / O(1):', 'A → B → C ✓', { tone: 'ok' }),
        ],
      },
    ],
  },

  ft_lstmap: {
    titulo: 'ft_lstmap',
    idea: 'Clonar toda la lista aplicando f a cada nodo; si un malloc falla a mitad, hacer rollback limpio con ft_lstclear.',
    code: [
      '#include "libft.h"',
      '',
      't_list\t*ft_lstmap(t_list *lst, void *(*f)(void *), void (*del)(void *))',
      '{',
      '\tt_list\t*new_lst;',
      '\tt_list\t*new_node;',
      '',
      '\tif (!lst || !f || !del)',
      '\t\treturn (NULL);',
      '\tnew_lst = NULL;',
      '\twhile (lst)',
      '\t{',
      '\t\tnew_node = ft_lstnew(f(lst->content));',
      '\t\tif (!new_node)',
      '\t\t{',
      '\t\t\tft_lstclear(&new_lst, del);',
      '\t\t\treturn (NULL);',
      '\t\t}',
      '\t\tft_lstadd_back(&new_lst, new_node);',
      '\t\tlst = lst->next;',
      '\t}',
      '\treturn (new_lst);',
      '}',
    ].join('\n'),
    subject: `Nombre      : ft_lstmap
Prototipo   : t_list *ft_lstmap(t_list *lst, void *(*f)(void *), void (*del)(void *));
Permitidas  : malloc, free
--------------------------------------------------------------------------------
Itera 'lst' y aplica 'f' al contenido de cada nodo para crear una lista nueva
en el heap. La función 'del' se usa para borrar el contenido si hace falta.`,
    trampas: [
      'Si ft_lstnew devuelve NULL a mitad del bucle, hacer return NULL sin ft_lstclear(&new_lst, del) fugará todos los nodos anteriores!',
      'No validar !lst || !f || !del.',
    ],
    steps: [
      {
        tag: 'INICIO',
        titulo: 'Validar !lst || !f || !del e iniciar new_lst = NULL',
        cuerpo: 'La lista original [a → b → c] arriba no se modifica. Abajo iremos construyendo una lista nueva en el heap.',
        lines: [8, 9, 10],
        datos: [
          { label: 'origen', valor: 'a → b → c', activo: false },
          { label: 'new_lst', valor: 'NULL', activo: true },
        ],
        caption: 'Origen inmutable arriba; new_lst vacía abajo.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: () => 'base' }),
          ...nodeRow([], { y: 3, prefix: 'n' }),
          pointer('pl', 0, 3, 'new_lst = NULL', { dy: 62, tone: 'info' }),
          badge('b', 0, 0, 'inicio:', 'new_lst = NULL', { tone: 'info' }),
        ],
      },
      {
        tag: 'NODO 1',
        titulo: 'Crear [A] = ft_lstnew(f("a")) y añadir al final',
        cuerpo: 'Aplica f("a") → "A", reserva un nodo nuevo y lo engancha como primer elemento de new_lst.',
        lines: [11, 13, 19, 20],
        datos: [{ label: 'new_lst', valor: '[A] → NULL', activo: true }],
        caption: 'Primer nodo clonado y añadido con ft_lstadd_back.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: (_t, i) => (i === 0 ? 'accent' : 'base') }),
          ...nodeRow(['A'], { y: 3, prefix: 'n', toneOf: () => 'ok' }),
          arc('m0', { x: 0, y: 0, z: 1 }, { x: 0, y: 3, z: 1 }, 'f + lstnew', { tone: 'ok' }),
          badge('b', 0, 0, 'new_lst:', '[A] → NULL', { tone: 'ok' }),
        ],
      },
      {
        tag: 'NODO 2',
        titulo: 'Crear [B] = ft_lstnew(f("b")) y enlazar detrás de [A]',
        cuerpo: 'ft_lstadd_back camina al final de new_lst y engancha [B]. lst avanza a [c].',
        lines: [13, 19, 20],
        datos: [{ label: 'new_lst', valor: '[A] → [B] → NULL', activo: true }],
        caption: 'La nueva lista crece nodo a nodo en orden.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: (_t, i) => (i === 1 ? 'accent' : 'base') }),
          ...nodeRow(['A', 'B'], { y: 3, prefix: 'n', toneOf: (_t, i) => (i === 1 ? 'accent' : 'ok') }),
          arc('m1', { x: 1, y: 0, z: 1 }, { x: 1, y: 3, z: 1 }, 'f + add_back', { tone: 'accent' }),
          badge('b', 0, 0, 'new_lst:', 'A → B → NULL', { tone: 'accent' }),
        ],
      },
      {
        tag: 'ROLLBACK MALLOC',
        titulo: 'Si falla malloc aquí: ft_lstclear(&new_lst, del) limpia todo!',
        cuerpo: 'Simulacro de fallo en el 3er nodo: si !new_node, NO podemos dejar [A] y [B] colgados en el heap. Llamamos ft_lstclear(&new_lst, del) y retornamos NULL.',
        aviso: 'Francinette fuerza un fallo de malloc a mitad de ft_lstmap para comprobar que no hay leaks.',
        lines: [14, 16, 17],
        datos: [{ label: 'si !new_node', valor: 'ft_lstclear + NULL', activo: true }],
        caption: 'Rollback atómico: libera todo lo parcial si falla malloc.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: (_t, i) => (i === 2 ? 'err' : 'base') }),
          ...nodeRow(['A', 'B'], { y: 3, prefix: 'n', toneOf: () => 'err' }),
          pointer('pl', 0, 3, 'ft_lstclear(&new_lst, del)', { dy: 62, tone: 'err' }),
          badge('b', 0, 0, 'si falla malloc:', '0 leaks ✓', { tone: 'err' }),
        ],
      },
      {
        tag: 'NODO 3',
        titulo: 'En caso normal: clona [C] y completa [A → B → C]',
        cuerpo: 'Crea [C] = ft_lstnew(f("c")), lo añade con add_back y lst llega a NULL.',
        lines: [13, 19, 20],
        datos: [{ label: 'new_lst', valor: '[A] → [B] → [C]', activo: true }],
        caption: 'Tercer nodo añadido al final.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: () => 'base' }),
          ...nodeRow(['A', 'B', 'C'], { y: 3, prefix: 'n', toneOf: (_t, i) => (i === 2 ? 'accent' : 'ok') }),
          arc('m2', { x: 2, y: 0, z: 1 }, { x: 2, y: 3, z: 1 }, 'f + lstnew', { tone: 'ok' }),
          badge('b', 0, 0, 'new_lst:', 'A → B → C', { tone: 'ok' }),
        ],
      },
      {
        tag: 'RETORNO',
        titulo: 'return (new_lst) dejando la lista original intacta',
        cuerpo: 'Ambas listas existen de forma independiente en el heap: [a → b → c] arriba y [A → B → C] abajo.',
        lines: [22],
        datos: [{ label: 'return', valor: 'new_lst (A→B→C) ✓', activo: true }],
        caption: 'Lista mapeada completa e independiente.',
        scene: () => [
          ...nodeRow(['a', 'b', 'c'], { y: 0, prefix: 'o', toneOf: () => 'base' }),
          ...nodeRow(['A', 'B', 'C'], { y: 3, prefix: 'n', toneOf: () => 'ok' }),
          pointer('pl', 0, 3, 'return new_lst ✓', { dy: 62, tone: 'ok' }),
          badge('b', 0, 0, 'return:', 'A → B → C ✓', { tone: 'ok' }),
        ],
      },
    ],
  },
}
