import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useFundamentosStore = create(
  persist(
    (set) => ({
      ultimaLeccion: 'what-is-program',
      completadas: {},
      quizzes: {},

      setUltimaLeccion: (id) => set({ ultimaLeccion: id }),
      marcarCompletada: (id) =>
        set((s) => ({ completadas: { ...s.completadas, [id]: true } })),
      toggleCompletada: (id) =>
        set((s) => {
          const next = { ...s.completadas }
          if (next[id]) delete next[id]
          else next[id] = true
          return { completadas: next }
        }),
      registrarQuiz: (id, selected, correct) =>
        set((s) => ({
          quizzes: { ...s.quizzes, [id]: { selected, correct } },
          completadas: correct ? { ...s.completadas, [id]: true } : s.completadas,
        })),
    }),
    { name: '42prep-fundamentos' }
  )
)
