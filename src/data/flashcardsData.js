// Colección completa de Flashcards Anki para Escuela 42:
// · Rank 02 (56/56 ejercicios · Niveles 1 a 4 · 2-3 tarjetas por ejercicio)
// · Libft (43/43 funciones · Parte 1, Parte 2 y Bonus t_list)
// · Fundamentos de C (22/22 lecciones · Módulos 00 a 05)
// · 7 Herramientas Universales de Examen

import { RANK02_L1_L2_FLASHCARDS } from './flashcards/rank02Level1And2.js'
import { RANK02_L3_L4_FLASHCARDS } from './flashcards/rank02Level3And4.js'
import { LIBFT_FLASHCARDS } from './flashcards/libftFlashcards.js'
import { FUNDAMENTOS_Y_HERRAMIENTAS_FLASHCARDS } from './flashcards/fundamentosFlashcards.js'

export const FLASHCARD_BLOCKS = [
  { id: 'todos', label: 'Todo el temario' },
  { id: 'rank02', label: 'Exam Rank 02' },
  { id: 'libft', label: 'Libft (43)' },
  { id: 'fundamentos', label: 'Fundamentos (22)' },
  { id: 'herramientas', label: 'Herramientas (7)' },
  { id: 'ia', label: 'Mis tarjetas IA / Propias' },
]

export const BUILTIN_FLASHCARDS = [
  ...RANK02_L1_L2_FLASHCARDS,
  ...RANK02_L3_L4_FLASHCARDS,
  ...LIBFT_FLASHCARDS,
  ...FUNDAMENTOS_Y_HERRAMIENTAS_FLASHCARDS,
]
