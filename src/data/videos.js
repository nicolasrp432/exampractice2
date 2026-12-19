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
    // Ejemplo: ft_strlen: '/videos/ejercicios/ft_strlen.mp4',
    first_word: '/videos/ejercicios/first_word.mp4',
    fizzbuzz: '/videos/ejercicios/fizzbuzz.mp4',
    ft_putstr: '/videos/ejercicios/ft_putstr.mp4',
    ft_strcpy: '/videos/ejercicios/ft_strcpy.mp4',
    ft_swap: '/videos/ejercicios/ft_swap.mp4',
    rotone: '/videos/ejercicios/rotone.mp4',
    repeat_alpha: '/videos/ejercicios/repeat_alpha.mp4',
    search_and_replace: '/videos/ejercicios/search_and_replace.mp4',
    rot_13: '/videos/ejercicios/rot_13.mp4',
  },
  fundamentos: {
    // Ejemplo: recursion: '/videos/fundamentos/recursion.mp4',
    'conditions-loops': '/videos/fundamentos/conditions-loops.mp4',
    'what-is-program': '/videos/fundamentos/what-is-program.mp4',
    'variables-types': '/videos/fundamentos/variables-types.mp4',
    'functions-return': '/videos/fundamentos/functions-return.mp4',
    'arrays-indices': '/videos/fundamentos/arrays-indices.mp4',
    'value-vs-pointer': '/videos/fundamentos/value-vs-pointer.mp4',
    'strings-null': '/videos/fundamentos/strings-null.mp4',
    'ascii-numbers': '/videos/fundamentos/ascii-numbers.mp4',
    'two-pointers': '/videos/fundamentos/two-pointers.mp4',
    'sliding-window-flags': '/videos/fundamentos/sliding-window-flags.mp4',
    'argc-argv': '/videos/fundamentos/argc-argv.mp4',
  },
  herramientas: {
    // Ejemplo: strings: '/videos/herramientas/strings.mp4',
    ascii: '/videos/herramientas/ascii.mp4',
    argc: '/videos/herramientas/argc.mp4',
    bandera: '/videos/herramientas/bandera.mp4',
  },
  libft: {
    // Ejemplo: ft_split: '/videos/libft/ft_split.mp4',
  },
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
