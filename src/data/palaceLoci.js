/* ─────────────────────────────────────────────────────────────────────────────
   Metadatos ligeros del Palacio de la Memoria (Método de Loci) para los 56
   ejercicios del Exam Rank 02.

   IMPORTANTE: No importar `src/data/index.js` aquí para mantener el bundle
   inicial pequeño y preservar la carga diferida de ejercicios completos.
   ──────────────────────────────────────────────────────────────────────────── */

export const PALACE_ROOM_MEDIA = {
  cocina: '/palace/cocina.webp',
  salon: '/palace/salon.webp',
  dormitorio: '/palace/dormitorio.webp',
  garaje: '/palace/garaje.webp',
}

export const PALACE_ROOM_ORDER = ['cocina', 'salon', 'dormitorio', 'garaje']

/**
 * Mapa completo de los 56 loci ordenados por habitación:
 *  · Cocina (Nivel 1): 12 ejercicios
 *  · Salón (Nivel 2): 19 ejercicios
 *  · Dormitorio (Nivel 3): 15 ejercicios
 *  · Garaje (Nivel 4): 10 ejercicios
 *
 * `anim` define la escultura cinética 3D en `Palace3DScene`:
 *   'elastic' | 'swap' | 'bits' | 'orbit' | 'slice' | 'ripple' | 'chain' | 'bars' | 'mirror' | 'pulse'
 */
export const PALACE_LOCI = {
  // ── Nivel 1 · Cocina (12) ──────────────────────────────────────────────────
  ft_strlen: {
    room: 'cocina',
    order: 1,
    locus: 'Nevera',
    anim: 'elastic',
    cue: 'El Alien Elástico estira su cuello pegado a la nevera contando cubos uno a uno hasta chocar con el tope \\0.',
  },
  ft_swap: {
    room: 'cocina',
    order: 2,
    locus: 'Fregadero',
    anim: 'swap',
    cue: 'El Sapo Mago usa un vaso temporal (tmp) sobre el fregadero para intercambiar el contenido de *a y *b en el aire.',
  },
  ft_putstr: {
    room: 'cocina',
    order: 3,
    locus: 'Ventana · Tele',
    anim: 'pulse',
    cue: 'La Tele en la ventana escupe cada letra con write(1, &str[i], 1) hasta apagarse en el cero final.',
  },
  ft_strcpy: {
    room: 'cocina',
    order: 4,
    locus: 'Alacena',
    anim: 'chain',
    cue: 'La Fotocopiadora en la alacena clona cada ingrediente de src[i] a dst[i] y sella la bolsa con \\0.',
  },
  fizzbuzz: {
    room: 'cocina',
    order: 5,
    locus: 'Microondas',
    anim: 'pulse',
    cue: 'El Microondas pita fizz en múltiplos de 3, buzz en los de 5 y explota fizzbuzz cuando coincide 15 antes que ambos.',
  },
  first_word: {
    room: 'cocina',
    order: 6,
    locus: 'Tabla de cortar',
    anim: 'slice',
    cue: 'El Cuchillo sobre la tabla ignora espacios iniciales, imprime la primera palabra y corta en seco al siguiente espacio.',
  },
  rev_print: {
    room: 'cocina',
    order: 7,
    locus: 'Espejo',
    anim: 'mirror',
    cue: 'El Reverendo camina hasta el final del espejo y hace moonwalk imprimiendo letra a letra hacia atrás hasta 0.',
  },
  rotone: {
    room: 'cocina',
    order: 8,
    locus: 'Especiero',
    anim: 'orbit',
    cue: 'El Ratón salta al bote siguiente del especiero (+1) y cuando llega a la z da la vuelta mágica hasta la a.',
  },
  rot_13: {
    room: 'cocina',
    order: 9,
    locus: 'Cajón 13',
    anim: 'orbit',
    cue: 'La ruleta del Cajón 13 gira exactamente media vuelta (+13 mod 26): aplicarla dos veces devuelve el texto intacto.',
  },
  repeat_alpha: {
    room: 'cocina',
    order: 10,
    locus: 'Percha del Loro',
    anim: 'bars',
    cue: 'El Loro Alfa en su percha grazna cada letra tantas veces como su posición en el alfabeto (a=1, b=2… z=26).',
  },
  search_and_replace: {
    room: 'cocina',
    order: 11,
    locus: 'Encimera',
    anim: 'slice',
    cue: 'El Ninja sobre la encimera verifica que ambos argumentos sean un solo carácter y sustituye cada objetivo al vuelo.',
  },
  ulstr: {
    room: 'cocina',
    order: 12,
    locus: 'Batidora',
    anim: 'mirror',
    cue: 'Ultrón en la batidora invierte el voltaje ASCII (±32): las mayúsculas bajan a minúsculas y las minúsculas suben.',
  },

  // ── Nivel 2 · Salón (19) ───────────────────────────────────────────────────
  alpha_mirror: {
    room: 'salon',
    order: 1,
    locus: 'Espejo Mágico',
    anim: 'mirror',
    cue: 'El Espejo Mágico refleja cada letra en su opuesta exacta: a↔z con la fórmula simétrica \'a\' + \'z\' - c.',
  },
  camel_to_snake: {
    room: 'salon',
    order: 2,
    locus: 'Alfombra',
    anim: 'elastic',
    cue: 'El Camello tropieza en la alfombra cada vez que ve una MAYÚSCULA: suelta un \'_\' y la convierte en minúscula (+32).',
  },
  do_op: {
    room: 'salon',
    order: 3,
    locus: 'Mesita',
    anim: 'pulse',
    cue: 'La Calculadora de la mesita convierte dos enteros con atoi, elige entre + - * / % y muestra el resultado con printf.',
  },
  max: {
    room: 'salon',
    order: 4,
    locus: 'Estantería',
    anim: 'bars',
    cue: 'El Guardián en lo alto de la estantería toma tab[0] como récord inicial y solo actualiza si encuentra un bloque mayor.',
  },
  ft_atoi: {
    room: 'salon',
    order: 5,
    locus: 'Sillón',
    anim: 'pulse',
    cue: 'El Traductor en el sillón salta espacios, anota un único signo (±1) y multiplica por 10 sumando cada dígito.',
  },
  ft_strcmp: {
    room: 'salon',
    order: 6,
    locus: 'Consola · Balanza',
    anim: 'bars',
    cue: 'La Balanza sobre la consola avanza mientras s1[i] == s2[i] y devuelve la diferencia exacta al primer desempate.',
  },
  ft_strcspn: {
    room: 'salon',
    order: 7,
    locus: 'Puerta',
    anim: 'slice',
    cue: 'El Guardia de la puerta cuenta pasos seguros en s hasta que un carácter choca contra la lista prohibida reject.',
  },
  ft_strdup: {
    room: 'salon',
    order: 8,
    locus: 'Clonadora',
    anim: 'chain',
    cue: 'La Clonadora mide len, reserva malloc(len + 1) en memoria y copia cada carácter cerrando con \\0.',
  },
  ft_strpbrk: {
    room: 'salon',
    order: 9,
    locus: 'Pecera',
    anim: 'ripple',
    cue: 'El Pescador lanza el anzuelo en la pecera y devuelve el puntero al primer carácter de s1 que muerde en s2.',
  },
  ft_strrev: {
    room: 'salon',
    order: 10,
    locus: 'Espejo Inversor',
    anim: 'mirror',
    cue: 'Dos manos a ambos extremos del Espejo Inversor intercambian inicio y fin in-place hasta cruzarse en el centro.',
  },
  inter: {
    room: 'salon',
    order: 11,
    locus: 'Archivador',
    anim: 'ripple',
    cue: 'El Archivero usa un sello seen[256] para imprimir una sola vez los caracteres que existen en s1 y también en s2.',
  },
  is_power_of_2: {
    room: 'salon',
    order: 12,
    locus: 'Lámpara',
    anim: 'bits',
    cue: 'La Lámpara binaria solo brilla si n > 0 y (n & (n - 1)) == 0: exactamente un único bit encendido en todo el número.',
  },
  last_word: {
    room: 'salon',
    order: 13,
    locus: 'Sofá',
    anim: 'slice',
    cue: 'El Detective salta al final del sofá, retrocede los espacios sobrantes, marca la última palabra y la lee hacia delante.',
  },
  print_bits: {
    room: 'salon',
    order: 14,
    locus: 'Radio',
    anim: 'bits',
    cue: 'El Locutor de la radio lee 8 bombillas de izquierda a derecha (i = 7..0) desplazando (octet >> i) & 1.',
  },
  reverse_bits: {
    room: 'salon',
    order: 15,
    locus: 'Reloj de Péndulo',
    anim: 'bits',
    cue: 'Durante 8 campanadas del péndulo empuja el bit menos significativo de octet dentro de res desplazado a la izquierda.',
  },
  swap_bits: {
    room: 'salon',
    order: 16,
    locus: 'Ventilador',
    anim: 'swap',
    cue: 'Las aspas del ventilador cruzan las dos mitades de 4 bits en un solo giro: (octet >> 4) | (octet << 4).',
  },
  union: {
    room: 'salon',
    order: 17,
    locus: 'Maceta',
    anim: 'ripple',
    cue: 'El Jardinero recorre primero s1 y luego s2 plantando en seen[256] cada carácter único sin repetir ninguno.',
  },
  wdmatch: {
    room: 'salon',
    order: 18,
    locus: 'Huellas en Alfombra',
    anim: 'chain',
    cue: 'El Detective sigue las huellas de s1 en estricto orden dentro de s2; si alcanza \\0 en s1, imprime la palabra entera.',
  },
  snake_to_camel: {
    room: 'salon',
    order: 19,
    locus: 'Pizarra',
    anim: 'elastic',
    cue: 'En la pizarra cada guion bajo \'_\' se borra y eleva a MAYÚSCULA (-32) la letra que viene justo detrás.',
  },

  // ── Nivel 3 · Dormitorio (15) ──────────────────────────────────────────────
  paramsum: {
    room: 'dormitorio',
    order: 1,
    locus: 'Mesita de Noche',
    anim: 'pulse',
    cue: 'El despertador de la mesita cuenta cuántos argumentos entraron (argc - 1, ignorando argv[0]) y escribe el número.',
  },
  tab_mult: {
    room: 'dormitorio',
    order: 2,
    locus: 'Póster de Pared',
    anim: 'bars',
    cue: 'El Póster en la pared despliega las 9 filas de la tabla del 1 al 9 imprimiendo todo con write puro sin printf.',
  },
  epur_str: {
    room: 'dormitorio',
    order: 3,
    locus: 'Baúl · Acordeón',
    anim: 'elastic',
    cue: 'El Acordeón sobre el baúl comprime huecos caóticos y guarda una bandera para soltar un único espacio antes de otra palabra.',
  },
  expand_str: {
    room: 'dormitorio',
    order: 4,
    locus: 'Persiana',
    anim: 'elastic',
    cue: 'La Persiana usa la misma bandera que epur_str pero abre exactamente tres espacios (\'   \') entre palabras.',
  },
  add_prime_sum: {
    room: 'dormitorio',
    order: 5,
    locus: 'Escritorio · Microscopio',
    anim: 'pulse',
    cue: 'El Microscopio analiza cada número k desde 2 hasta n; si ningún divisor lo parte, lo suma al frasco de primos.',
  },
  ft_range: {
    room: 'dormitorio',
    order: 6,
    locus: 'Litera Superior',
    anim: 'bars',
    cue: 'El Escalador reserva |end - start| + 1 peldaños con malloc y rellena paso a paso desde start hasta end.',
  },
  ft_rrange: {
    room: 'dormitorio',
    order: 7,
    locus: 'Escalera',
    anim: 'bars',
    cue: 'El Escalador al Revés baja la escalera reservando el mismo bloque pero empezando en end hasta alcanzar start.',
  },
  ft_list_size: {
    room: 'dormitorio',
    order: 8,
    locus: 'Bicicleta',
    anim: 'chain',
    cue: 'El Ciclista recorre cada eslabón de la cadena (lst = lst->next) sumando 1 hasta topar con NULL.',
  },
  hidenp: {
    room: 'dormitorio',
    order: 9,
    locus: 'Mapa · Lupa',
    anim: 'chain',
    cue: 'La Lupa busca s1 oculta en orden dentro de s2 en el mapa y responde \'1\' si llega al final de s1 o \'0\' si no.',
  },
  lcm: {
    room: 'dormitorio',
    order: 10,
    locus: 'Reloj de Engranes',
    anim: 'orbit',
    cue: 'Los dos engranajes del reloj coinciden en (a / pgcd(a, b)) * b: divide primero para evitar desbordar el entero.',
  },
  pgcd: {
    room: 'dormitorio',
    order: 11,
    locus: 'Mesa · Tijeras',
    anim: 'slice',
    cue: 'Las Tijeras de Euclides recortan la cinta más larga con el módulo (a, b) = (b, a % b) hasta que b vale 0.',
  },
  print_hex: {
    room: 'dormitorio',
    order: 12,
    locus: 'Caballete · Paleta',
    anim: 'bits',
    cue: 'La Paleta divide recursivamente entre 16 y pinta el resto en el índice de "0123456789abcdef".',
  },
  ft_atoi_base: {
    room: 'dormitorio',
    order: 13,
    locus: 'Enciclopedia',
    anim: 'orbit',
    cue: 'La Enciclopedia traduce cada carácter a su valor 0..base-1 y acumula res = res * str_base + val.',
  },
  str_capitalizer: {
    room: 'dormitorio',
    order: 14,
    locus: 'Tocador · Corona',
    anim: 'pulse',
    cue: 'La Corona en el tocador pone en MAYÚSCULA solo la primera letra tras un espacio o inicio y rebaja el resto.',
  },
  rstr_capitalizer: {
    room: 'dormitorio',
    order: 15,
    locus: 'Espejo Invertido',
    anim: 'mirror',
    cue: 'El Espejo Invertido mira al vecino siguiente: si es espacio o \\0 corona esa última letra en MAYÚSCULA.',
  },

  // ── Nivel 4 · Garaje (10) ──────────────────────────────────────────────────
  ft_itoa: {
    room: 'garaje',
    order: 1,
    locus: 'Caja Fuerte',
    anim: 'pulse',
    cue: 'La Caja Fuerte cuenta los dígitos (usando long para INT_MIN), pide malloc y rellena la combinación de atrás hacia delante.',
  },
  fprime: {
    room: 'garaje',
    order: 2,
    locus: 'Engranes Primos',
    anim: 'orbit',
    cue: 'El Destornillador prueba divisores i=2,3…; cada vez que divide imprime i, reinicia el ciclo y encadena con \'*\'.',
  },
  ft_split: {
    room: 'garaje',
    order: 3,
    locus: 'Sierra Circular',
    anim: 'slice',
    cue: 'La Sierra cuenta palabras, reserva el array char** con cierre NULL y corta una copia exacta para cada palabra.',
  },
  sort_list: {
    room: 'garaje',
    order: 4,
    locus: 'Banco · Nivel',
    anim: 'bars',
    cue: 'El Nivel de Burbuja compara pares con cmp(a, b): si falla el orden intercambia los data y reinicia desde la cabeza.',
  },
  rev_wstr: {
    room: 'garaje',
    order: 5,
    locus: 'Megáfono',
    anim: 'mirror',
    cue: 'El Megáfono lee desde el final del garaje, delimita cada palabra de derecha a izquierda y la proyecta separada por un espacio.',
  },
  rostring: {
    room: 'garaje',
    order: 6,
    locus: 'Cinta Transportadora',
    anim: 'orbit',
    cue: 'La Cinta aparta la primera palabra, saca todas las demás con un espacio y engancha la primera al final.',
  },
  sort_int_tab: {
    room: 'garaje',
    order: 7,
    locus: 'Mesa del Mecánico',
    anim: 'swap',
    cue: 'El Mecánico compara tab[i] con tab[i+1]: cuando están invertidos hace swap y reinicia el pase desde i = 0.',
  },
  ft_list_foreach: {
    room: 'garaje',
    order: 8,
    locus: 'Carril de Nodos',
    anim: 'chain',
    cue: 'El Director avanza por el carril de nodos aplicando (*f)(lst->data) en cada estación hasta llegar a NULL.',
  },
  ft_list_remove_if: {
    room: 'garaje',
    order: 9,
    locus: 'Cubo Eliminador',
    anim: 'slice',
    cue: 'Cuando cmp(cur->data, ref) == 0, el Eliminador tiende un puente al siguiente nodo y libera con free sin romper la lista.',
  },
  flood_fill: {
    room: 'garaje',
    order: 10,
    locus: 'Pizarra de Zonas',
    anim: 'ripple',
    cue: 'La Pintora comprueba límites y color objetivo, pinta \'F\' y propaga la ola recursiva en las 4 direcciones.',
  },
}

const DEFAULT_LOCUS = {
  room: 'cocina',
  order: 1,
  locus: 'Sala Principal',
  anim: 'pulse',
  cue: 'Visualiza el personaje actuando paso a paso en este punto del palacio.',
}

export function locusDe(id) {
  return PALACE_LOCI[id] || DEFAULT_LOCUS
}

/**
 * Devuelve la secuencia ordenada de loci para una habitación ('cocina' | 'salon' |
 * 'dormitorio' | 'garaje') o para la casa completa ('all').
 */
export function getRoomLociSequence(roomId = 'all') {
  const entries = Object.entries(PALACE_LOCI).map(([id, meta]) => ({ id, ...meta }))
  if (roomId && roomId !== 'all') {
    return entries
      .filter((item) => item.room === roomId)
      .sort((a, b) => a.order - b.order)
  }
  const roomRank = Object.fromEntries(PALACE_ROOM_ORDER.map((r, i) => [r, i]))
  return entries.sort((a, b) => {
    const rd = (roomRank[a.room] ?? 99) - (roomRank[b.room] ?? 99)
    return rd !== 0 ? rd : a.order - b.order
  })
}
