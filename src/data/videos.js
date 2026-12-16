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
  },
  fundamentos: {
    // Ejemplo: recursion: '/videos/fundamentos/recursion.mp4',
  },
  herramientas: {
    // Ejemplo: strings: '/videos/herramientas/strings.mp4',
  },
  libft: {
    // Ejemplo: ft_split: '/videos/libft/ft_split.mp4',
  },
}

const STORAGE_PREFIX = '42prep-video-'

export function suggestedVideoPath(category, id) {
  return `/videos/${category}/${id}.mp4`
}

export function getSavedCustomVideo(category, id) {
  if (typeof localStorage === 'undefined' || !category || !id) return ''
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${category}-${id}`) || ''
  } catch {
    return ''
  }
}

export function saveCustomVideo(category, id, url) {
  if (typeof localStorage === 'undefined' || !category || !id) return
  try {
    const clean = String(url || '').trim()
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
 *  - null si no hay video configurado
 */
export function resolveVideoSource(category, id, overrideUrl = '') {
  const raw = String(
    overrideUrl || getSavedCustomVideo(category, id) || VIDEOS_REGISTRY[category]?.[id] || ''
  ).trim()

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
