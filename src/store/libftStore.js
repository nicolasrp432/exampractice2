import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const defaultEntrada = () => ({
  estado: 'no_iniciado',
  ultimoPaso: 0,
  codigo: '',
  testsPasados: 0,
  testsTotal: 0,
  actualizadoEn: null,
})

export const useLibftStore = create(
  persist(
    (set, get) => ({
      progreso: {},

      setEstado: (id, estado) =>
        set((s) => {
          const prev = s.progreso[id] ?? defaultEntrada()
          return {
            progreso: {
              ...s.progreso,
              [id]: { ...prev, estado, actualizadoEn: Date.now() },
            },
          }
        }),

      guardarPaso: (id, paso) =>
        set((s) => {
          const prev = s.progreso[id] ?? defaultEntrada()
          const nextEstado = prev.estado === 'no_iniciado' ? 'estudiando' : prev.estado
          return {
            progreso: {
              ...s.progreso,
              [id]: { ...prev, estado: nextEstado, ultimoPaso: paso, actualizadoEn: Date.now() },
            },
          }
        }),

      guardarCodigo: (id, codigo) =>
        set((s) => {
          const prev = s.progreso[id] ?? defaultEntrada()
          const nextEstado = prev.estado === 'no_iniciado' ? 'practicando' : prev.estado
          return {
            progreso: {
              ...s.progreso,
              [id]: { ...prev, estado: nextEstado, codigo, actualizadoEn: Date.now() },
            },
          }
        }),

      registrarTests: (id, pasados, total) =>
        set((s) => {
          const prev = s.progreso[id] ?? defaultEntrada()
          const todoOk = total > 0 && pasados === total
          const nextEstado = todoOk ? 'dominado' : 'practicando'
          return {
            progreso: {
              ...s.progreso,
              [id]: {
                ...prev,
                estado: nextEstado,
                testsPasados: pasados,
                testsTotal: total,
                actualizadoEn: Date.now(),
              },
            },
          }
        }),

      resetCodigo: (id) =>
        set((s) => {
          const prev = s.progreso[id] ?? defaultEntrada()
          return {
            progreso: {
              ...s.progreso,
              [id]: { ...prev, codigo: '', actualizadoEn: Date.now() },
            },
          }
        }),

      getProgreso: (id) => get().progreso[id] ?? defaultEntrada(),
    }),
    {
      name: '42-libft-progress',
      partialize: (s) => ({ progreso: s.progreso }),
    }
  )
)
