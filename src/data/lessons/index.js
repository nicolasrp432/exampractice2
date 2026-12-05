// Registro de lecciones visuales. Una lección = una escena + N pasos.
// Un ejercicio sin lección simplemente no muestra la pestaña.
import repeat_alpha from './repeat_alpha'

export const lessons = {
  repeat_alpha,
}

export function getLesson(id) {
  return lessons[id] ?? null
}

export function hasLesson(id) {
  return Boolean(lessons[id])
}
