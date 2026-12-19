import { memo } from 'react'
import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   ExerciseIcon · 56 iconos vectoriales únicos y armoniosos (uno por ejercicio)

   Sistema visual unificado:
   · Cuadrícula consistente de 32×32 (`viewBox="0 0 32 32"`), trazo 1.75px,
     extremos y uniones redondeadas (`round`).
   · Estilo duotono sobrio: trazo principal + relleno translúcido (`currentColor`
     con baja opacidad) coordinado con el color de la habitación/nivel.
   · Cada icono representa fielmente la mecánica algorítmica de su ejercicio C.
   ──────────────────────────────────────────────────────────────────────────── */

const LEVEL_OF_EXERCISE = {
  // Nivel 1 · Cocina (12)
  ft_strlen: 1,
  ft_swap: 1,
  ft_putstr: 1,
  ft_strcpy: 1,
  fizzbuzz: 1,
  first_word: 1,
  rev_print: 1,
  rotone: 1,
  rot_13: 1,
  repeat_alpha: 1,
  search_and_replace: 1,
  ulstr: 1,
  // Nivel 2 · Salón (19)
  alpha_mirror: 2,
  camel_to_snake: 2,
  snake_to_camel: 2,
  do_op: 2,
  max: 2,
  ft_atoi: 2,
  ft_strcmp: 2,
  ft_strcspn: 2,
  ft_strdup: 2,
  ft_strpbrk: 2,
  ft_strrev: 2,
  inter: 2,
  union: 2,
  is_power_of_2: 2,
  last_word: 2,
  print_bits: 2,
  reverse_bits: 2,
  swap_bits: 2,
  wdmatch: 2,
  // Nivel 3 · Dormitorio (15)
  paramsum: 3,
  tab_mult: 3,
  epur_str: 3,
  expand_str: 3,
  add_prime_sum: 3,
  ft_range: 3,
  ft_rrange: 3,
  ft_list_size: 3,
  hidenp: 3,
  lcm: 3,
  pgcd: 3,
  print_hex: 3,
  ft_atoi_base: 3,
  str_capitalizer: 3,
  rstr_capitalizer: 3,
  // Nivel 4 · Garaje (10)
  ft_itoa: 4,
  fprime: 4,
  ft_split: 4,
  sort_list: 4,
  rev_wstr: 4,
  rostring: 4,
  sort_int_tab: 4,
  ft_list_foreach: 4,
  ft_list_remove_if: 4,
  flood_fill: 4,
}

export const ROOM_TONE_CLASSES = {
  1: {
    container: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#6D28D9] dark:bg-[#2E1065]/35',
    style: {
      backgroundColor: 'color-mix(in srgb, #7C3AED 9%, var(--surface))',
      borderColor: 'color-mix(in srgb, #7C3AED 24%, var(--line))',
      color: '#7C3AED',
    },
  },
  2: {
    container: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]',
    style: {
      backgroundColor: 'color-mix(in srgb, #059669 9%, var(--surface))',
      borderColor: 'color-mix(in srgb, #059669 24%, var(--line))',
      color: '#059669',
    },
  },
  3: {
    container: 'bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]',
    style: {
      backgroundColor: 'color-mix(in srgb, #D97706 10%, var(--surface))',
      borderColor: 'color-mix(in srgb, #D97706 26%, var(--line))',
      color: '#D97706',
    },
  },
  4: {
    container: 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]',
    style: {
      backgroundColor: 'color-mix(in srgb, #DC2626 9%, var(--surface))',
      borderColor: 'color-mix(in srgb, #DC2626 24%, var(--line))',
      color: '#DC2626',
    },
  },
  default: {
    container: 'bg-accent-soft border-accent-line text-accent',
    style: {
      backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--accent) 26%, var(--line))',
      color: 'var(--accent)',
    },
  },
}

/**
 * Mapa de glifos vectoriales 32×32 únicos para los 56 ejercicios de Exam Rank 02.
 */
export const EXERCISE_GLYPHS = {
  // ── Nivel 1 · Cocina ────────────────────────────────────────────────────────
  ft_strlen: (
    <>
      <rect x="4" y="12" width="24" height="8" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M9 12v3.5M14 12v5M19 12v3.5M24 12v4.5" />
      <path d="M5 24h22M5 22v4M27 22v4" />
    </>
  ),
  ft_swap: (
    <>
      <circle cx="9.5" cy="11" r="3.2" fill="currentColor" fillOpacity="0.18" />
      <circle cx="22.5" cy="21" r="3.2" fill="currentColor" fillOpacity="0.18" />
      <path d="M14 10.5h7.5a2 2 0 0 1 2 2V15" />
      <path d="M21 13l2.5 2.5L26 13" />
      <path d="M18 21.5h-7.5a2 2 0 0 1-2-2V17" />
      <path d="M6 19l2.5-2.5L11 19" />
    </>
  ),
  ft_putstr: (
    <>
      <path d="M5 13.5h5l7-4.5v14l-7-4.5H5a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 5 13.5Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M21 12.5a4.5 4.5 0 0 1 0 7" />
      <path d="M24.2 9.5a8.5 8.5 0 0 1 0 13" />
    </>
  ),
  ft_strcpy: (
    <>
      <rect x="6" y="7" width="12" height="14" rx="2.5" fill="currentColor" fillOpacity="0.12" />
      <rect x="14" y="11" width="12" height="14" rx="2.5" fill="currentColor" fillOpacity="0.22" />
      <path d="M17.5 16h5M17.5 19.5h3.5" />
    </>
  ),
  fizzbuzz: (
    <>
      <path d="M17.5 5L8.5 17h7l-1 10 9-12h-7l1-10Z" fill="currentColor" fillOpacity="0.18" />
      <circle cx="7" cy="9" r="1.4" fill="currentColor" />
      <circle cx="25" cy="23" r="1.4" fill="currentColor" />
    </>
  ),
  first_word: (
    <>
      <rect x="4.5" y="11.5" width="10.5" height="9" rx="2.5" fill="currentColor" fillOpacity="0.24" />
      <path d="M18 8v16" strokeDasharray="2.5 2.5" />
      <rect x="21" y="13" width="6.5" height="6" rx="2" strokeOpacity="0.45" />
    </>
  ),
  rev_print: (
    <>
      <path d="M10 11h10a5.5 5.5 0 1 1 0 11H8" />
      <path d="M12 18l-4 4 4 4" />
      <circle cx="9.5" cy="11" r="2" fill="currentColor" fillOpacity="0.25" />
      <circle cx="15" cy="11" r="1.5" fill="currentColor" />
    </>
  ),
  rotone: (
    <>
      <path d="M24 14a8.5 8.5 0 1 0-2.5 7.8" />
      <path d="M24.5 9.5V14H20" />
      <path d="M13 16h6M16 13v6" />
    </>
  ),
  rot_13: (
    <>
      <circle cx="16" cy="16" r="9.5" fill="currentColor" fillOpacity="0.1" />
      <path d="M16 6.5v19" strokeDasharray="2 2.5" />
      <path d="M9.5 12.5a6.5 6.5 0 0 1 5-3M22.5 19.5a6.5 6.5 0 0 1-5 3" />
      <circle cx="11.5" cy="16" r="1.8" fill="currentColor" />
      <circle cx="20.5" cy="16" r="1.8" fill="currentColor" />
    </>
  ),
  repeat_alpha: (
    <>
      <rect x="5.5" y="19" width="4.5" height="7" rx="1.5" fill="currentColor" fillOpacity="0.16" />
      <rect x="13.75" y="13.5" width="4.5" height="12.5" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="22" y="7" width="4.5" height="19" rx="1.5" fill="currentColor" fillOpacity="0.3" />
    </>
  ),
  search_and_replace: (
    <>
      <circle cx="13.5" cy="13.5" r="6.5" fill="currentColor" fillOpacity="0.14" />
      <path d="M18.5 18.5L25 25" />
      <polygon points="13.5,10 16.5,13.5 13.5,17 10.5,13.5" fill="currentColor" fillOpacity="0.32" />
    </>
  ),
  ulstr: (
    <>
      <path d="M7 22l4-12 4 12M8.4 18h5.2" />
      <path d="M21 10v12M18.5 12.5L21 10l2.5 2.5M18.5 19.5L21 22l2.5-2.5" />
    </>
  ),

  // ── Nivel 2 · Salón ─────────────────────────────────────────────────────────
  alpha_mirror: (
    <>
      <path d="M16 5v22" strokeDasharray="2 2.5" />
      <polygon points="12.5,9 6,16 12.5,23" fill="currentColor" fillOpacity="0.22" />
      <polygon points="19.5,9 26,16 19.5,23" fill="currentColor" fillOpacity="0.12" />
    </>
  ),
  camel_to_snake: (
    <>
      <path d="M5 17c1.8-6 4.2-6 6 0s4.2-6 6 0" fill="currentColor" fillOpacity="0.14" />
      <path d="M19 16l4 4m0 0-3.5.5M23 20l.5-3.5" />
      <path d="M7 24h5M15 24h11" />
    </>
  ),
  snake_to_camel: (
    <>
      <path d="M5 23h7M14 23h4" />
      <path d="M15 19l4-8 4 8 3.5-5" fill="currentColor" fillOpacity="0.14" />
      <circle cx="19" cy="11" r="1.7" fill="currentColor" />
    </>
  ),
  do_op: (
    <>
      <rect x="5" y="5" width="9.5" height="9.5" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      <rect x="17.5" y="5" width="9.5" height="9.5" rx="2.5" fill="currentColor" fillOpacity="0.1" />
      <rect x="5" y="17.5" width="9.5" height="9.5" rx="2.5" fill="currentColor" fillOpacity="0.1" />
      <rect x="17.5" y="17.5" width="9.5" height="9.5" rx="2.5" fill="currentColor" fillOpacity="0.22" />
      <path d="M9.75 7.8v4M7.75 9.8h4M20.2 9.8h4M8 20.5l3.5 3.5M11.5 20.5L8 24M20.2 22.25h4" />
    </>
  ),
  max: (
    <>
      <path d="M4.5 24.5L12 13l4.5 5 5-9.5 6 16H4.5Z" fill="currentColor" fillOpacity="0.18" />
      <circle cx="21.5" cy="8.5" r="2.2" fill="currentColor" />
    </>
  ),
  ft_atoi: (
    <>
      <path d="M6 10h2.5v3.5L7 15M11 10h2.5v3.5L12 15" />
      <path d="M14 16h4.5M16.5 13.5L19 16l-2.5 2.5" />
      <rect x="20.5" y="10" width="7" height="12" rx="2" fill="currentColor" fillOpacity="0.2" />
      <path d="M23 13v6M25 13v6" strokeOpacity="0.7" />
    </>
  ),
  ft_strcmp: (
    <>
      <path d="M16 7v18M11 25h10M7 11l18 0" />
      <path d="M7 11l-2.5 6h5L7 11Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M25 11l-2.5 6h5L25 11Z" fill="currentColor" fillOpacity="0.18" />
    </>
  ),
  ft_strcspn: (
    <>
      <path d="M5 16h12" strokeDasharray="2.5 2.5" />
      <path d="M14 12.5L17.5 16 14 19.5" />
      <rect x="21" y="7" width="5" height="18" rx="1.8" fill="currentColor" fillOpacity="0.24" />
    </>
  ),
  ft_strdup: (
    <>
      <rect x="5" y="10" width="9" height="12" rx="2.5" fill="currentColor" fillOpacity="0.14" />
      <rect x="18" y="10" width="9" height="12" rx="2.5" fill="currentColor" fillOpacity="0.26" />
      <path d="M14 16h4M22.5 13.5v5M20 16h5" />
    </>
  ),
  ft_strpbrk: (
    <>
      <path d="M6 23h20" strokeOpacity="0.45" />
      <path d="M18 6v10.5a4 4 0 1 1-8 0V14" />
      <circle cx="14" cy="20.5" r="2.6" fill="currentColor" fillOpacity="0.28" />
    </>
  ),
  ft_strrev: (
    <>
      <path d="M7.5 9.5H5.5v13h2M24.5 9.5h2v13h-2" />
      <path d="M11 13h10M18.5 10.5L21 13l-2.5 2.5" />
      <path d="M21 19H11M13.5 16.5L11 19l2.5 2.5" />
    </>
  ),
  inter: (
    <>
      <circle cx="12.5" cy="16" r="7" fill="currentColor" fillOpacity="0.08" />
      <circle cx="19.5" cy="16" r="7" fill="currentColor" fillOpacity="0.08" />
      <path d="M16 10a7 7 0 0 1 0 12 7 7 0 0 1 0-12Z" fill="currentColor" fillOpacity="0.34" />
    </>
  ),
  union: (
    <>
      <circle cx="12.5" cy="16" r="7" fill="currentColor" fillOpacity="0.22" />
      <circle cx="19.5" cy="16" r="7" fill="currentColor" fillOpacity="0.22" />
    </>
  ),
  is_power_of_2: (
    <>
      <rect x="4.5" y="12" width="4.5" height="8" rx="1.2" strokeOpacity="0.4" />
      <rect x="10.7" y="10" width="4.5" height="12" rx="1.4" fill="currentColor" fillOpacity="0.32" />
      <rect x="16.9" y="12" width="4.5" height="8" rx="1.2" strokeOpacity="0.4" />
      <rect x="23" y="12" width="4.5" height="8" rx="1.2" strokeOpacity="0.4" />
      <circle cx="12.95" cy="6.8" r="1.4" fill="currentColor" />
    </>
  ),
  last_word: (
    <>
      <rect x="4.5" y="13" width="6.5" height="6" rx="2" strokeOpacity="0.45" />
      <path d="M14 8v16" strokeDasharray="2.5 2.5" />
      <rect x="17" y="11.5" width="10.5" height="9" rx="2.5" fill="currentColor" fillOpacity="0.24" />
    </>
  ),
  print_bits: (
    <>
      <rect x="4.5" y="10" width="23" height="12" rx="3" fill="currentColor" fillOpacity="0.12" />
      <circle cx="9.2" cy="16" r="1.6" fill="currentColor" />
      <circle cx="13.7" cy="16" r="1.6" strokeOpacity="0.45" />
      <circle cx="18.3" cy="16" r="1.6" fill="currentColor" />
      <circle cx="22.8" cy="16" r="1.6" fill="currentColor" />
    </>
  ),
  reverse_bits: (
    <>
      <path d="M7 13a9.5 9.5 0 0 1 18 0" />
      <path d="M25 19a9.5 9.5 0 0 1-18 0" />
      <circle cx="9.5" cy="16" r="1.8" fill="currentColor" />
      <circle cx="22.5" cy="16" r="1.8" fill="currentColor" fillOpacity="0.2" />
      <path d="M14 16h4" />
    </>
  ),
  swap_bits: (
    <>
      <rect x="4.5" y="8" width="9.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.24" />
      <rect x="18" y="17.5" width="9.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.14" />
      <path d="M14 11.5c3 0 2 9.5 4 9.5" />
      <path d="M14 21c3 0 2-9.5 4-9.5" strokeOpacity="0.55" />
    </>
  ),
  wdmatch: (
    <>
      <circle cx="7" cy="20" r="2.2" fill="currentColor" fillOpacity="0.2" />
      <circle cx="15" cy="12" r="2.2" fill="currentColor" fillOpacity="0.2" />
      <circle cx="24" cy="18" r="2.6" fill="currentColor" fillOpacity="0.28" />
      <path d="M8.8 18.2l4.4-4.4M17 13.4l4.8 3.2" />
      <path d="M22.5 8.5l2 2 3.5-3.5" />
    </>
  ),

  // ── Nivel 3 · Dormitorio ────────────────────────────────────────────────────
  paramsum: (
    <>
      <rect x="5" y="7" width="14" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.14" />
      <rect x="5" y="14" width="14" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.18" />
      <rect x="5" y="21" width="14" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.24" />
      <path d="M22 16h5M24.5 13.5v5" />
    </>
  ),
  tab_mult: (
    <>
      <rect x="6" y="6" width="20" height="20" rx="3" fill="currentColor" fillOpacity="0.12" />
      <path d="M6 12.7h20M6 19.3h20M12.7 6v20M19.3 6v20" />
      <rect x="12.7" y="12.7" width="6.6" height="6.6" fill="currentColor" fillOpacity="0.26" />
    </>
  ),
  epur_str: (
    <>
      <path d="M5 16h5M8 13l3 3-3 3" />
      <path d="M27 16h-5M24 13l-3 3 3 3" />
      <rect x="14.2" y="9" width="3.6" height="14" rx="1.5" fill="currentColor" fillOpacity="0.26" />
    </>
  ),
  expand_str: (
    <>
      <path d="M11 16H5M8 13l-3 3 3 3" />
      <path d="M21 16h6M24 13l3 3-3 3" />
      <circle cx="13" cy="16" r="1.2" fill="currentColor" />
      <circle cx="16" cy="16" r="1.2" fill="currentColor" />
      <circle cx="19" cy="16" r="1.2" fill="currentColor" />
    </>
  ),
  add_prime_sum: (
    <>
      <polygon points="16,5 25,11 22,24 10,24 7,11" fill="currentColor" fillOpacity="0.16" />
      <path d="M16 11.5v8M12 15.5h8" />
    </>
  ),
  ft_range: (
    <>
      <path d="M6 23h5v-4.5h5V14h5V9.5h5" />
      <path d="M23 7l3 2.5-2.5 3" />
      <path d="M6 25.5h20" strokeOpacity="0.35" />
    </>
  ),
  ft_rrange: (
    <>
      <path d="M6 9.5h5V14h5v4.5h5V23h5" />
      <path d="M23.5 20l2.5 3-3 2.5" />
      <path d="M6 25.5h20" strokeOpacity="0.35" />
    </>
  ),
  ft_list_size: (
    <>
      <circle cx="7.5" cy="16" r="2.6" fill="currentColor" fillOpacity="0.18" />
      <circle cx="16" cy="16" r="2.6" fill="currentColor" fillOpacity="0.22" />
      <circle cx="24.5" cy="16" r="2.6" fill="currentColor" fillOpacity="0.28" />
      <path d="M10.2 16h3.1M18.7 16h3.1" />
      <path d="M13 8.5h6M16 6.5v4" />
    </>
  ),
  hidenp: (
    <>
      <path d="M5 20c3-5 5-5 8 0s5 5 8 0 4-5 6-2" strokeOpacity="0.45" />
      <circle cx="15" cy="14" r="6" fill="currentColor" fillOpacity="0.16" />
      <path d="M19.5 18.5L25 24" />
      <circle cx="13" cy="14" r="1.1" fill="currentColor" />
      <circle cx="17" cy="14" r="1.1" fill="currentColor" />
    </>
  ),
  lcm: (
    <>
      <circle cx="12" cy="14" r="5" fill="currentColor" fillOpacity="0.18" />
      <circle cx="21" cy="19.5" r="4" fill="currentColor" fillOpacity="0.24" />
      <circle cx="12" cy="14" r="1.6" fill="currentColor" />
      <circle cx="21" cy="19.5" r="1.3" fill="currentColor" />
    </>
  ),
  pgcd: (
    <>
      <circle cx="9.5" cy="10.5" r="2.8" fill="currentColor" fillOpacity="0.18" />
      <circle cx="9.5" cy="21.5" r="2.8" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 12l13 8.5M12 20L25 11.5" />
    </>
  ),
  print_hex: (
    <>
      <polygon points="16,5.5 25,10.7 25,21.3 16,26.5 7,21.3 7,10.7" fill="currentColor" fillOpacity="0.16" />
      <path d="M13 13l6 6M19 13l-6 6" />
    </>
  ),
  ft_atoi_base: (
    <>
      <circle cx="16" cy="16" r="9" fill="currentColor" fillOpacity="0.12" />
      <circle cx="16" cy="16" r="3.5" fill="currentColor" fillOpacity="0.24" />
      <path d="M16 7v3M16 22v3M7 16h3M22 16h3" />
    </>
  ),
  str_capitalizer: (
    <>
      <path d="M7 13l2-5 3 3 3-3 2 5H7Z" fill="currentColor" fillOpacity="0.24" />
      <rect x="7" y="16" width="5" height="9" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="14.5" y="19" width="4.5" height="6" rx="1.3" strokeOpacity="0.45" />
      <rect x="21" y="19" width="4.5" height="6" rx="1.3" strokeOpacity="0.45" />
    </>
  ),
  rstr_capitalizer: (
    <>
      <path d="M15 13l2-5 3 3 3-3 2 5H15Z" fill="currentColor" fillOpacity="0.24" />
      <rect x="6.5" y="19" width="4.5" height="6" rx="1.3" strokeOpacity="0.45" />
      <rect x="13" y="19" width="4.5" height="6" rx="1.3" strokeOpacity="0.45" />
      <rect x="20" y="16" width="5" height="9" rx="1.5" fill="currentColor" fillOpacity="0.22" />
    </>
  ),

  // ── Nivel 4 · Garaje ────────────────────────────────────────────────────────
  ft_itoa: (
    <>
      <rect x="5" y="10" width="7" height="12" rx="2" fill="currentColor" fillOpacity="0.22" />
      <path d="M12.5 16H16M14.5 13.8L16.5 16l-2 2.2" />
      <rect x="18" y="9" width="4" height="6" rx="1.2" fill="currentColor" fillOpacity="0.15" />
      <rect x="23.5" y="9" width="4" height="6" rx="1.2" fill="currentColor" fillOpacity="0.15" />
      <rect x="18" y="17" width="9.5" height="6" rx="1.2" strokeDasharray="2 2" />
    </>
  ),
  fprime: (
    <>
      <circle cx="16" cy="8" r="2.8" fill="currentColor" fillOpacity="0.24" />
      <circle cx="9" cy="22.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
      <circle cx="16" cy="22.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
      <circle cx="23" cy="22.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
      <path d="M14.4 10.4L10.3 20M16 10.8V20M17.6 10.4L21.7 20" />
    </>
  ),
  ft_split: (
    <>
      <rect x="5" y="13" width="5.5" height="6" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="13.25" y="13" width="5.5" height="6" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="21.5" y="13" width="5.5" height="6" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <path d="M11.8 7v18M20.2 7v18" strokeDasharray="2 2.5" />
    </>
  ),
  sort_list: (
    <>
      <circle cx="8" cy="19" r="2.5" fill="currentColor" fillOpacity="0.16" />
      <circle cx="16" cy="15" r="2.5" fill="currentColor" fillOpacity="0.22" />
      <circle cx="24" cy="11" r="2.5" fill="currentColor" fillOpacity="0.3" />
      <path d="M10.2 17.8l3.6-1.8M18.2 13.8l3.6-1.8" />
      <path d="M10 24h12M19.5 21.5L22 24l-2.5 2.5" />
    </>
  ),
  rev_wstr: (
    <>
      <rect x="5" y="9" width="6.5" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.14" />
      <rect x="13.5" y="9" width="5" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.18" />
      <rect x="20.5" y="9" width="6.5" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.28" />
      <path d="M24 19H8M11 16l-3 3 3 3" />
    </>
  ),
  rostring: (
    <>
      <rect x="5.5" y="13" width="6" height="6" rx="1.8" fill="currentColor" fillOpacity="0.28" />
      <rect x="14" y="13.5" width="5" height="5" rx="1.5" strokeOpacity="0.5" />
      <rect x="21" y="13.5" width="5.5" height="5" rx="1.5" strokeOpacity="0.5" />
      <path d="M8.5 11.5C10.5 6.5 22 6.5 24 11.5" />
      <path d="M21.5 10.5L24.2 12l1.2-2.8" />
    </>
  ),
  sort_int_tab: (
    <>
      <rect x="5.5" y="19" width="3.8" height="7" rx="1.2" fill="currentColor" fillOpacity="0.14" />
      <rect x="11.2" y="15" width="3.8" height="11" rx="1.2" fill="currentColor" fillOpacity="0.2" />
      <rect x="16.9" y="11" width="3.8" height="15" rx="1.2" fill="currentColor" fillOpacity="0.26" />
      <rect x="22.6" y="7" width="3.8" height="19" rx="1.2" fill="currentColor" fillOpacity="0.34" />
    </>
  ),
  ft_list_foreach: (
    <>
      <circle cx="7.5" cy="18" r="2.4" fill="currentColor" fillOpacity="0.22" />
      <circle cx="16" cy="18" r="2.4" fill="currentColor" fillOpacity="0.22" />
      <circle cx="24.5" cy="18" r="2.4" fill="currentColor" fillOpacity="0.22" />
      <path d="M10 18h3.5M18.5 18H22" />
      <path d="M7.5 11.5v2M16 11.5v2M24.5 11.5v2M7.5 9.5h17" />
    </>
  ),
  ft_list_remove_if: (
    <>
      <circle cx="7.5" cy="19" r="2.4" fill="currentColor" fillOpacity="0.22" />
      <circle cx="24.5" cy="19" r="2.4" fill="currentColor" fillOpacity="0.22" />
      <path d="M14 17l4 4M18 17l-4 4" />
      <path d="M8.5 15.5C11 9.5 21 9.5 23.5 15.5" />
      <path d="M21 14.5l2.7 1.3 1-2.8" />
    </>
  ),
  flood_fill: (
    <>
      <rect x="13" y="13" width="6" height="6" rx="1.4" fill="currentColor" fillOpacity="0.36" />
      <rect x="13" y="5.5" width="6" height="5.5" rx="1.3" fill="currentColor" fillOpacity="0.18" />
      <rect x="13" y="21" width="6" height="5.5" rx="1.3" fill="currentColor" fillOpacity="0.18" />
      <rect x="5.5" y="13" width="5.5" height="6" rx="1.3" fill="currentColor" fillOpacity="0.18" />
      <rect x="21" y="13" width="5.5" height="6" rx="1.3" fill="currentColor" fillOpacity="0.18" />
    </>
  ),
}

const FALLBACK_GLYPH = (
  <>
    <rect x="6" y="7" width="20" height="18" rx="3.5" fill="currentColor" fillOpacity="0.14" />
    <path d="M11 13l-2.5 3L11 19M21 13l2.5 3L21 19M17.5 11.5l-3 9" />
  </>
)

export function levelOfExercise(exerciseId) {
  return LEVEL_OF_EXERCISE[exerciseId] || null
}

export function hasUniqueExerciseIcon(exerciseId) {
  return Boolean(EXERCISE_GLYPHS[exerciseId])
}

/**
 * Icono vectorial único para un ejercicio concreto de Exam Rank 02.
 */
const ExerciseIcon = memo(function ExerciseIcon({ exerciseId, size = 22, className = '' }) {
  const glyph = EXERCISE_GLYPHS[exerciseId] || FALLBACK_GLYPH
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={clsx('shrink-0', className)}
    >
      {glyph}
    </svg>
  )
})

export default ExerciseIcon
