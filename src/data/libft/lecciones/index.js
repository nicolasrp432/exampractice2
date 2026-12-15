/* ─────────────────────────────────────────────────────────────────────────────
   Cargador diferido por grupos para las 43 lecciones animadas de 42 Libft.
   Mantiene cada parte en su chunk para no cargar todo al abrir /libft.
   ──────────────────────────────────────────────────────────────────────────── */

const cache = new Map()

const GRUPOS = [
  {
    cargar: () => import('./parte1_chars_mem.js').then((m) => m.leccionesParte1CharsMem),
    ids: [
      'ft_isalpha', 'ft_isdigit', 'ft_isalnum', 'ft_isascii', 'ft_isprint',
      'ft_toupper', 'ft_tolower', 'ft_memset', 'ft_bzero', 'ft_memcpy',
      'ft_memmove', 'ft_memchr', 'ft_memcmp',
    ],
  },
  {
    cargar: () => import('./parte1_strings_alloc.js').then((m) => m.leccionesParte1StringsAlloc),
    ids: [
      'ft_strlen', 'ft_strlcpy', 'ft_strlcat', 'ft_strchr', 'ft_strrchr',
      'ft_strncmp', 'ft_strnstr', 'ft_atoi', 'ft_calloc', 'ft_strdup',
    ],
  },
  {
    cargar: () => import('./parte2.js').then((m) => m.leccionesParte2),
    ids: [
      'ft_substr', 'ft_strjoin', 'ft_strtrim', 'ft_split', 'ft_itoa',
      'ft_strmapi', 'ft_striteri', 'ft_putchar_fd', 'ft_putstr_fd',
      'ft_putendl_fd', 'ft_putnbr_fd',
    ],
  },
  {
    cargar: () => import('./bonus_listas.js').then((m) => m.leccionesBonusListas),
    ids: [
      'ft_lstnew', 'ft_lstadd_front', 'ft_lstsize', 'ft_lstlast',
      'ft_lstadd_back', 'ft_lstdelone', 'ft_lstclear', 'ft_lstiter', 'ft_lstmap',
    ],
  },
]

export async function cargarLeccionLibft(id) {
  const clave = String(id)
  if (cache.has(clave)) return cache.get(clave)

  const grupo = GRUPOS.find((g) => g.ids.includes(clave))
  if (!grupo) return null

  const mapa = await grupo.cargar()
  for (const [k, v] of Object.entries(mapa)) {
    cache.set(k, v)
  }
  return cache.get(clave) ?? null
}

export async function cargarTodasLasLeccionesLibft() {
  const modulos = await Promise.all(GRUPOS.map((g) => g.cargar()))
  const todas = {}
  for (const mod of modulos) {
    Object.assign(todas, mod)
  }
  for (const [k, v] of Object.entries(todas)) {
    cache.set(k, v)
  }
  return todas
}
