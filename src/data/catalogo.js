/* ─────────────────────────────────────────────────────────────────────────────
   Catálogo: lo mínimo para listar un ejercicio sin cargarlo.

   GENERADO POR  scripts/gen-catalogo.mjs  —  no editar a mano.
   `src/data/catalogo.test.js` lo compara con los ejercicios reales, así que
   si cambias uno y no regeneras esto, el test falla.

   POR QUÉ EXISTE
   --------------
   `src/data/index.js` importa los 56 ejercicios de forma estática. La barra
   lateral y la portada tiran de él, y las dos están en el arranque, así que
   Rollup metía los 590 KB de datos —`campayoMetodo`, `palacio`, `trampas`,
   `gdbSteps`, cada versión de cada solución— en el chunk de entrada: se
   descargaban en TODA página, incluida la portada, que solo necesita contar
   cuántos ejercicios hay por nivel.

   Aquí están los campos que usan las vistas de lista y nada más.
   ──────────────────────────────────────────────────────────────────────────── */

export const catalogo = [
  {
    "id": "ft_strlen",
    "nombre": "ft_strlen",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "👽",
    "personaje": "El Alien Elástico",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "ft_swap",
    "nombre": "ft_swap",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "🧙",
    "personaje": "El Sapo Mago",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "ft_putstr",
    "nombre": "ft_putstr",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "📺",
    "personaje": "La Tele que grita letras",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "ft_strcpy",
    "nombre": "ft_strcpy",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "🖨️",
    "personaje": "La Fotocopiadora de recetas",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "fizzbuzz",
    "nombre": "fizzbuzz",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🎯",
    "personaje": "El Microondas que cuenta mal",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "first_word",
    "nombre": "first_word",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🔪",
    "personaje": "El Cuchillo",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "rev_print",
    "nombre": "rev_print",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🕺",
    "personaje": "El Reverendo Moonwalk",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "rotone",
    "nombre": "rotone",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🐀",
    "personaje": "El Ratón Teletransportador",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "rot_13",
    "nombre": "rot_13",
    "nivel": 1,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔐",
    "personaje": "Habitación 13 Rótulo Roto",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "repeat_alpha",
    "nombre": "repeat_alpha",
    "nivel": 1,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🦜",
    "personaje": "El Loro Alfa",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "search_and_replace",
    "nombre": "search_and_replace",
    "nivel": 1,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🥷",
    "personaje": "El Ninja Reemplazador",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "ulstr",
    "nombre": "ulstr",
    "nivel": 1,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🔄",
    "personaje": "Ultrón igualador",
    "habitacion": "cocina",
    "tieneSubject": true
  },
  {
    "id": "alpha_mirror",
    "nombre": "alpha_mirror",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔁",
    "personaje": "El Espejo del abecedario",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "camel_to_snake",
    "nombre": "camel_to_snake",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🐫",
    "personaje": "El Camello que tropieza",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "do_op",
    "nombre": "do_op",
    "nivel": 2,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🧮",
    "personaje": "La Calculadora de la mesita",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "max",
    "nombre": "max",
    "nivel": 2,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "⛰️",
    "personaje": "El Guardián del Pico",
    "habitacion": "salón",
    "tieneSubject": true
  },
  {
    "id": "ft_atoi",
    "nombre": "ft_atoi",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🔢",
    "personaje": "El Traductor de números",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "ft_strcmp",
    "nombre": "ft_strcmp",
    "nivel": 2,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "⚖️",
    "personaje": "La Balanza de strings",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "ft_strcspn",
    "nombre": "ft_strcspn",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🚧",
    "personaje": "El Guardia de la barricada",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "ft_strdup",
    "nombre": "ft_strdup",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🧬",
    "personaje": "La Clonadora de strings",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "ft_strpbrk",
    "nombre": "ft_strpbrk",
    "nivel": 2,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🎣",
    "personaje": "El Pescador de caracteres",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "ft_strrev",
    "nombre": "ft_strrev",
    "nivel": 2,
    "dificultad": "fácil",
    "tipoEntrega": "funcion",
    "emoji": "🪞",
    "personaje": "El Espejo Inversor",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "inter",
    "nombre": "inter",
    "nivel": 2,
    "dificultad": "difícil",
    "tipoEntrega": "programa",
    "emoji": "🗂️",
    "personaje": "El Archivero de Intersecciones",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "is_power_of_2",
    "nombre": "is_power_of_2",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🔍",
    "personaje": "El Detective de Potencias",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "last_word",
    "nombre": "last_word",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🕵️",
    "personaje": "El Detective de la Última Palabra",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "print_bits",
    "nombre": "print_bits",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "📻",
    "personaje": "El Locutor Binario",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "reverse_bits",
    "nombre": "reverse_bits",
    "nivel": 2,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🔄",
    "personaje": "El Reversificador de Bits",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "swap_bits",
    "nombre": "swap_bits",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🌀",
    "personaje": "El Intercambiador de Nibbles",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "union",
    "nombre": "union",
    "nivel": 2,
    "dificultad": "difícil",
    "tipoEntrega": "programa",
    "emoji": "🌱",
    "personaje": "El Jardinero de Caracteres",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "wdmatch",
    "nombre": "wdmatch",
    "nivel": 2,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🕵️",
    "personaje": "El Detective de Subsecuencias",
    "habitacion": "salon",
    "tieneSubject": true
  },
  {
    "id": "snake_to_camel",
    "nombre": "snake_to_camel",
    "nivel": 2,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🐍",
    "personaje": "El Cambia-Nombres",
    "habitacion": "salón",
    "tieneSubject": true
  },
  {
    "id": "paramsum",
    "nombre": "paramsum",
    "nivel": 3,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "🔢",
    "personaje": "El Contador de Argumentos",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "tab_mult",
    "nombre": "tab_mult",
    "nivel": 3,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "📋",
    "personaje": "El Póster de la Tabla",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "epur_str",
    "nombre": "epur_str",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🎹",
    "personaje": "El Acordeón de Una Nota",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "expand_str",
    "nombre": "expand_str",
    "nivel": 3,
    "dificultad": "fácil",
    "tipoEntrega": "programa",
    "emoji": "📐",
    "personaje": "El Acordeón de Tres Notas",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "add_prime_sum",
    "nombre": "add_prime_sum",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔬",
    "personaje": "El Microscopio de Primos",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "ft_range",
    "nombre": "ft_range",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🪜",
    "personaje": "El Escalador de la Litera",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "ft_rrange",
    "nombre": "ft_rrange",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🪜",
    "personaje": "El Escalador al Revés",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "ft_list_size",
    "nombre": "ft_list_size",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🔗",
    "personaje": "El Ciclista de la Cadena",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "hidenp",
    "nombre": "hidenp",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔎",
    "personaje": "La Lupa del Detective",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "lcm",
    "nombre": "lcm",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "⚙️",
    "personaje": "El Reloj de los Engranes",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "pgcd",
    "nombre": "pgcd",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "✂️",
    "personaje": "Las Tijeras de Euclides",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "print_hex",
    "nombre": "print_hex",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🎨",
    "personaje": "La Paleta de Colores Hex",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "ft_atoi_base",
    "nombre": "ft_atoi_base",
    "nivel": 3,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🔡",
    "personaje": "El Diccionario de Bases",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "ft_itoa",
    "nombre": "ft_itoa",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🔢",
    "personaje": "El Traductor Decimal",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "str_capitalizer",
    "nombre": "str_capitalizer",
    "nivel": 3,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "👑",
    "personaje": "La Corona Capitalizadora",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "rstr_capitalizer",
    "nombre": "rstr_capitalizer",
    "nivel": 3,
    "dificultad": "difícil",
    "tipoEntrega": "programa",
    "emoji": "🪞",
    "personaje": "El Espejo Invertido",
    "habitacion": "dormitorio",
    "tieneSubject": true
  },
  {
    "id": "fprime",
    "nombre": "fprime",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔩",
    "personaje": "El Destornillador de Primos",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "ft_split",
    "nombre": "ft_split",
    "nivel": 4,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🪚",
    "personaje": "La Sierra Divisora",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "sort_list",
    "nombre": "sort_list",
    "nivel": 4,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🫧",
    "personaje": "El Nivel de Burbuja",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "rev_wstr",
    "nombre": "rev_wstr",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🔁",
    "personaje": "El Eco Inverso",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "rostring",
    "nombre": "rostring",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "programa",
    "emoji": "🧭",
    "personaje": "El Rotador de Frases",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "sort_int_tab",
    "nombre": "sort_int_tab",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🧰",
    "personaje": "El Mecánico de Burbujas",
    "habitacion": "garaje",
    "tieneSubject": true
  },
  {
    "id": "ft_list_foreach",
    "nombre": "ft_list_foreach",
    "nivel": 4,
    "dificultad": "medio",
    "tipoEntrega": "funcion",
    "emoji": "🔗",
    "personaje": "El Director de la Procesión",
    "habitacion": "salón",
    "tieneSubject": true
  },
  {
    "id": "ft_list_remove_if",
    "nombre": "ft_list_remove_if",
    "nivel": 4,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🗑️",
    "personaje": "El Eliminador Silencioso",
    "habitacion": "salón",
    "tieneSubject": true
  },
  {
    "id": "flood_fill",
    "nombre": "flood_fill",
    "nivel": 4,
    "dificultad": "difícil",
    "tipoEntrega": "funcion",
    "emoji": "🎨",
    "personaje": "La Pintora de Zonas",
    "habitacion": "garaje",
    "tieneSubject": true
  }
]

export const catalogoPorNivel = catalogo.reduce((acc, ex) => {
  ;(acc[ex.nivel] ||= []).push(ex)
  return acc
}, {})

export const fichaDe = (id) => catalogo.find((ex) => ex.id === id) ?? null
