/* ─────────────────────────────────────────────────────────────────────────────
   Registro centralizado de videos explicativos introductorios.

   Cuando grabes un video para cualquier ejercicio, fundamento, herramienta o
   función de Libft, simplemente añade aquí su ruta local en `public/videos/...`
   (p. ej. '/videos/ejercicios/ft_strlen.mp4') o su URL de YouTube / Vimeo.
   El reproductor <VideoIntroPlayer /> lo detectará automáticamente y lo
   mostrará al inicio de la ficha antes del tablero interactivo.
   ──────────────────────────────────────────────────────────────────────────── */

export const VIDEOS_REGISTRY = {
  ejercicios: {
    alpha_mirror: '/videos/ejercicios/alpha_mirror.mp4',
    camel_to_snake: '/videos/ejercicios/camel_to_snake.mp4',
    do_op: '/videos/ejercicios/do_op.mp4',
    first_word: '/videos/ejercicios/first_word.mp4',
    fizzbuzz: '/videos/ejercicios/fizzbuzz.mp4',
    ft_atoi: '/videos/ejercicios/ft_atoi.mp4',
    ft_putstr: '/videos/ejercicios/ft_putstr.mp4',
    ft_strcmp: '/videos/ejercicios/ft_strcmp.mp4',
    ft_strcpy: '/videos/ejercicios/ft_strcpy.mp4',
    ft_strcspn: '/videos/ejercicios/ft_strcspn.mp4',
    ft_strdup: '/videos/ejercicios/ft_strdup.mp4',
    ft_strlen: '/videos/ejercicios/ft_strlen.mp4',
    ft_strpbrk: '/videos/ejercicios/ft_strpbrk.mp4',
    ft_strrev: '/videos/ejercicios/ft_strrev.mp4',
    ft_swap: '/videos/ejercicios/ft_swap.mp4',
    inter: '/videos/ejercicios/inter.mp4',
    is_power_of_2: '/videos/ejercicios/is_power_of_2.mp4',
    last_word: '/videos/ejercicios/last_word.mp4',
    max: '/videos/ejercicios/max.mp4',
    print_bits: '/videos/ejercicios/print_bits.mp4',
    repeat_alpha: '/videos/ejercicios/repeat_alpha.mp4',
    rev_print: '/videos/ejercicios/rev_print.mp4',
    reverse_bits: '/videos/ejercicios/reverse_bits.mp4',
    rot_13: '/videos/ejercicios/rot_13.mp4',
    rotone: '/videos/ejercicios/rotone.mp4',
    search_and_replace: '/videos/ejercicios/search_and_replace.mp4',
    snake_to_camel: '/videos/ejercicios/snake_to_camel.mp4',
    swap_bits: '/videos/ejercicios/swap_bits.mp4',
    ulstr: '/videos/ejercicios/ulstr.mp4',
    union: '/videos/ejercicios/union.mp4',
  },
  fundamentos: {
    'argc-argv': '/videos/fundamentos/argc-argv.mp4',
    'arrays-indices': '/videos/fundamentos/arrays-indices.mp4',
    'ascii-numbers': '/videos/fundamentos/ascii-numbers.mp4',
    'conditions-loops': '/videos/fundamentos/conditions-loops.mp4',
    'functions-return': '/videos/fundamentos/functions-return.mp4',
    'sliding-window-flags': '/videos/fundamentos/sliding-window-flags.mp4',
    'strings-null': '/videos/fundamentos/strings-null.mp4',
    'two-pointers': '/videos/fundamentos/two-pointers.mp4',
    'value-vs-pointer': '/videos/fundamentos/value-vs-pointer.mp4',
    'variables-types': '/videos/fundamentos/variables-types.mp4',
    'what-is-program': '/videos/fundamentos/what-is-program.mp4',
  },
  herramientas: {
    argc: '/videos/herramientas/argc.mp4',
    ascii: '/videos/herramientas/ascii.mp4',
    bandera: '/videos/herramientas/bandera.mp4',
    strings: '/videos/herramientas/strings.mp4',
  },
  libft: {},
}

import { sanitizeVideoUrl } from '@/utils/security'

const STORAGE_PREFIX = '42prep-video-'

export function suggestedVideoPath(category, id) {
  return `/videos/${category}/${id}.mp4`
}

export function getSavedCustomVideo(category, id) {
  if (typeof localStorage === 'undefined' || !category || !id) return ''
  try {
    return sanitizeVideoUrl(localStorage.getItem(`${STORAGE_PREFIX}${category}-${id}`) || '')
  } catch {
    return ''
  }
}

export function saveCustomVideo(category, id, url) {
  if (typeof localStorage === 'undefined' || !category || !id) return
  try {
    const clean = sanitizeVideoUrl(url)
    if (!clean) localStorage.removeItem(`${STORAGE_PREFIX}${category}-${id}`)
    else localStorage.setItem(`${STORAGE_PREFIX}${category}-${id}`, clean)
  } catch {
    /* ignore */
  }
}

/**
 * Clasifica una URL o ruta de video en:
 *  - { kind: 'youtube', embedUrl, rawUrl }
 *  - { kind: 'vimeo', embedUrl, rawUrl }
 *  - { kind: 'file', src, rawUrl }
 *  - null si no hay video configurado o la URL no es segura
 */
export function resolveVideoSource(category, id, overrideUrl = '') {
  const rawCandidate = String(
    overrideUrl || getSavedCustomVideo(category, id) || VIDEOS_REGISTRY[category]?.[id] || ''
  ).trim()

  const raw = sanitizeVideoUrl(rawCandidate)
  if (!raw) return null

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  )
  if (ytMatch) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
      rawUrl: raw,
    }
  }

  // Vimeo
  const vimeoMatch = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return {
      kind: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      rawUrl: raw,
    }
  }

  return {
    kind: 'file',
    src: raw,
    rawUrl: raw,
  }
}
