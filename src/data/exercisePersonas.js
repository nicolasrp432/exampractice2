import { MNEMONIC_IMAGES } from './mnemonicManifest.js'

/* ─────────────────────────────────────────────────────────────────────────────
   Personalidad visual y perfil de movimiento (Launch Motion) por ejercicio.

   Cada ejercicio del Exam Rank 02 tiene un carácter propio (personaje Campayo),
   una regla visual de 3 segundos y un perfil de física de muelle:
     · elastic — rebote elástico (contar, repetir, rangos, swap)
     · snappy  — precisión digital (bits, bases, calculadora, atoi)
     · mirror  — arco limpio con retorno (espejos, rotaciones, inversiones)
     · stealth — deslizamiento quirúrgico (buscar, filtrar, subsecuencias)
     · wave    — propagación orgánica (flood_fill, burbujas, listas, acordeón)
     · rhythm  — pulso rítmico (fizzbuzz, tablas, mayúsculas, camel/snake)
   ──────────────────────────────────────────────────────────────────────────── */

export const MOTION_PROFILES = {
  elastic: { stiffness: 320, damping: 14, mass: 0.72, lift: 7, drift: 1.8, stagger: 0.026 },
  snappy:  { stiffness: 460, damping: 22, mass: 0.65, lift: 5, drift: 1.0, stagger: 0.018 },
  mirror:  { stiffness: 300, damping: 16, mass: 0.78, lift: 6, drift: 1.5, stagger: 0.024 },
  stealth: { stiffness: 390, damping: 20, mass: 0.68, lift: 5, drift: 1.2, stagger: 0.020 },
  wave:    { stiffness: 250, damping: 15, mass: 0.82, lift: 7, drift: 2.0, stagger: 0.030 },
  rhythm:  { stiffness: 350, damping: 16, mass: 0.70, lift: 6, drift: 1.6, stagger: 0.022 },
}

export const PERSONAS = {
  // ── Nivel 1 · Cocina ──
  ft_strlen:          { motion: 'elastic', regla: "while (str[i]) i++  →  longitud antes de '\\0'",            tint: '#7c3aed' },
  ft_swap:            { motion: 'elastic', regla: 'tmp = *a  →  *a = *b  →  *b = tmp',                        tint: '#8b5cf6' },
  ft_putstr:          { motion: 'rhythm',  regla: 'write(1, &str[i], 1) hasta llegar a \\0',                  tint: '#6d28d9' },
  ft_strcpy:          { motion: 'rhythm',  regla: "copia src[i] → dst[i] y cierra con '\\0'",                 tint: '#7c3aed' },
  fizzbuzz:           { motion: 'rhythm',  regla: '%15 → fizzbuzz · %3 → fizz · %5 → buzz',                   tint: '#d9614a' },
  first_word:         { motion: 'stealth', regla: 'salta espacios → imprime palabra → corta en espacio',      tint: '#c24f39' },
  rev_print:          { motion: 'mirror',  regla: 'camina al final (len) → imprime hacia atrás (len-1..0)',   tint: '#9333ea' },
  rotone:             { motion: 'mirror',  regla: 'letra + 1  ·  z → a  ·  Z → A',                            tint: '#0d9488' },
  rot_13:             { motion: 'mirror',  regla: "base + (c - base + 13) % 26  (media vuelta)",              tint: '#4f46e5' },
  repeat_alpha:       { motion: 'elastic', regla: "letra en posición k → escribe k veces (a=1 … z=26)",       tint: '#ea580c' },
  search_and_replace: { motion: 'stealth', regla: 'si str[i] == argv[2][0] → cambia por argv[3][0]',          tint: '#0f766e' },
  ulstr:              { motion: 'mirror',  regla: 'MAYÚS +32 → minús  ·  minús -32 → MAYÚS',                  tint: '#2563eb' },

  // ── Nivel 2 · Salón ──
  alpha_mirror:       { motion: 'mirror',  regla: "'a' + 'z' - c  (espejo exacto del abecedario)",            tint: '#0284c7' },
  camel_to_snake:     { motion: 'rhythm',  regla: "MAYÚS → escribe '_' + (c + 32)",                           tint: '#d97706' },
  snake_to_camel:     { motion: 'rhythm',  regla: "'_' desaparece → siguiente letra - 32 (MAYÚS)",            tint: '#16a34a' },
  do_op:              { motion: 'snappy',  regla: 'atoi(a) [ + - * / % ] atoi(b) → printf',                   tint: '#2563eb' },
  max:                { motion: 'rhythm',  regla: 'guarda m = tab[0] → si tab[i] > m, actualiza m',           tint: '#059669' },
  ft_atoi:            { motion: 'snappy',  regla: 'espacios → signo (±1) → res = res * 10 + (c - 48)',        tint: '#0d9488' },
  ft_strcmp:          { motion: 'stealth', regla: 'avanza mientras s1[i] == s2[i] → devuelve s1[i] - s2[i]',  tint: '#475569' },
  ft_strcspn:         { motion: 'stealth', regla: 'cuenta chars seguros hasta chocar con reject',             tint: '#dc2626' },
  ft_strdup:          { motion: 'rhythm',  regla: 'len → malloc(len + 1) → copia + \\0',                      tint: '#7c3aed' },
  ft_strpbrk:         { motion: 'stealth', regla: 'primer puntero dentro de s1 que aparece en s2',            tint: '#0891b2' },
  ft_strrev:          { motion: 'mirror',  regla: 'dos punteros (inicio ↔ fin) intercambian in-place',        tint: '#6366f1' },
  inter:              { motion: 'stealth', regla: 'en s1 Y en s2 · tabla seen[256] evita repetidos',          tint: '#0f766e' },
  union:              { motion: 'stealth', regla: 's1 luego s2 · tabla seen[256] imprime cada char 1 vez',    tint: '#16a34a' },
  is_power_of_2:      { motion: 'snappy',  regla: 'n > 0 && (n & (n - 1)) == 0  (un solo bit en 1)',          tint: '#eab308' },
  last_word:          { motion: 'stealth', regla: 'va al final → retrocede espacios → marca fin/inicio',      tint: '#b45309' },
  print_bits:         { motion: 'snappy',  regla: 'para i = 7..0 → imprime (octet >> i) & 1',                 tint: '#2563eb' },
  reverse_bits:       { motion: 'snappy',  regla: '8 vueltas: res = (res << 1) | (octet & 1); octet >>= 1',   tint: '#4f46e5' },
  swap_bits:          { motion: 'snappy',  regla: '(octet >> 4) | (octet << 4)  (cruza mitades de 4 bits)',   tint: '#7c3aed' },
  wdmatch:            { motion: 'stealth', regla: 'busca s1[i] en s2 en orden · si llega a \\0 → imprime s1', tint: '#0284c7' },

  // ── Nivel 3 · Dormitorio ──
  paramsum:           { motion: 'rhythm',  regla: 'putnbr(argc - 1) + \\n  (argv[0] no cuenta)',              tint: '#ea580c' },
  tab_mult:           { motion: 'rhythm',  regla: 'i = 1..9 → i x n = i * n  (todo con write)',               tint: '#d97706' },
  epur_str:           { motion: 'wave',    regla: "bandera k=1 aplaza ' ' hasta ver la siguiente letra",      tint: '#e11d48' },
  expand_str:         { motion: 'wave',    regla: "igual que epur_str, pero suelta '   ' (3 espacios)",       tint: '#ea580c' },
  add_prime_sum:      { motion: 'rhythm',  regla: 'para cada k ≤ n: si is_prime(k) → suma += k',              tint: '#059669' },
  ft_range:           { motion: 'elastic', regla: 'malloc(|end - start| + 1) → llena start → end',            tint: '#0d9488' },
  ft_rrange:          { motion: 'elastic', regla: 'malloc(|end - start| + 1) → llena end → start',            tint: '#0284c7' },
  ft_list_size:       { motion: 'wave',    regla: 'while (lst) { count++; lst = lst->next; }',                tint: '#7c3aed' },
  hidenp:             { motion: 'stealth', regla: "s1 escondida en s2 en orden → '1' si s1[i] == '\\0'",      tint: '#2563eb' },
  lcm:                { motion: 'rhythm',  regla: '(a / pgcd(a, b)) * b  (divide antes para no desbordar)',   tint: '#0891b2' },
  pgcd:               { motion: 'rhythm',  regla: 'Euclides: mientras b != 0 → (a, b) = (b, a % b)',          tint: '#ea580c' },
  print_hex:          { motion: 'snappy',  regla: 'recursión n / 16 → imprime "0123456789abcdef"[n % 16]',    tint: '#9333ea' },
  ft_atoi_base:       { motion: 'snappy',  regla: 'busca dígito en base → res = res * base + val',            tint: '#4f46e5' },
  str_capitalizer:    { motion: 'rhythm',  regla: 'inicio de palabra → MAYÚS · resto → minús',                tint: '#ca8a04' },
  rstr_capitalizer:   { motion: 'rhythm',  regla: 'si el SIGUIENTE es espacio/\\0 → MAYÚS · resto minús',     tint: '#d97706' },

  // ── Nivel 4 · Garaje ──
  ft_itoa:            { motion: 'rhythm',  regla: 'calcula dígitos → malloc → llena de atrás hacia delante',  tint: '#2563eb' },
  fprime:             { motion: 'rhythm',  regla: 'divide por i=2,3… · imprime i y reinicia · une con *',     tint: '#dc2626' },
  ft_split:           { motion: 'wave',    regla: 'cuenta palabras → malloc char** → copia cada trozo + NULL',tint: '#e11d48' },
  sort_list:          { motion: 'wave',    regla: 'si cmp(a, b) == 0 → swap(data) y reinicia desde head',     tint: '#0891b2' },
  rev_wstr:           { motion: 'mirror',  regla: 'desde el final: marca palabra → imprime → salta espacio',  tint: '#7c3aed' },
  rostring:           { motion: 'mirror',  regla: 'guarda 1ª palabra → imprime el resto → pega 1ª al final',  tint: '#0d9488' },
  sort_int_tab:       { motion: 'wave',    regla: 'si tab[i] > tab[i+1] → swap y reinicia i = 0',             tint: '#ea580c' },
  ft_list_foreach:    { motion: 'wave',    regla: 'recorre cada nodo y llama (*f)(lst->data)',                tint: '#6366f1' },
  ft_list_remove_if:  { motion: 'wave',    regla: 'si cmp(data, ref) == 0 → enlaza puente y free(nodo)',      tint: '#dc2626' },
  flood_fill:         { motion: 'wave',    regla: "comprueba borde → marca 'F' → recursa en 4 vecinas",       tint: '#059669' },
}

const DEFAULT_PERSONA = {
  motion: 'rhythm',
  regla: '',
  tint: '#d9614a',
}

export function personaDe(id) {
  const entry = PERSONAS[id] || DEFAULT_PERSONA
  return {
    ...entry,
    physics: MOTION_PROFILES[entry.motion] || MOTION_PROFILES.rhythm,
  }
}

/**
 * Ruta exacta de la ilustración mnemotécnica (Nano Banana WebP o póster SVG)
 * desde el manifiesto generado, respetando cualquier imagen personalizada del
 * usuario guardada en localStorage.
 */
export function getMnemonicImageSrc(id) {
  if (!id) return null
  try {
    const custom = typeof localStorage !== 'undefined' && localStorage.getItem(`42prep-img-${id}`)
    if (custom) return custom
  } catch { /* ignore */ }
  return MNEMONIC_IMAGES[id] || null
}
