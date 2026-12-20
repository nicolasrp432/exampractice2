import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nubeSiHaySesion as nube } from '../utils/firebase'

const defaultEntrada = () => ({
  estado: 'no_iniciado',
  ultimoPaso: 0,
  codigo: '',
  testsPasados: 0,
  testsTotal: 0,
  actualizadoEn: null,
})

const saveLibftToCloud = async (progreso) => {
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}/libft`, 'state')
    await setDoc(docRef, {
      progreso,
      updatedAt: new Date().toISOString(),
    }, { merge: true })
  } catch (err) {
    console.warn('Sync libft notice:', err?.code || err?.message)
  }
}

export const useLibftStore = create(
  persist(
    (set, get) => ({
      progreso: {},

      setEstado: (id, estado) => {
        const prev = get().progreso[id] ?? defaultEntrada()
        const nextProgreso = {
          ...get().progreso,
          [id]: { ...prev, estado, actualizadoEn: Date.now() },
        }
        set({ progreso: nextProgreso })
        saveLibftToCloud(nextProgreso)
      },

      guardarPaso: (id, paso) => {
        const prev = get().progreso[id] ?? defaultEntrada()
        const nextEstado = prev.estado === 'no_iniciado' ? 'estudiando' : prev.estado
        const nextProgreso = {
          ...get().progreso,
          [id]: { ...prev, estado: nextEstado, ultimoPaso: paso, actualizadoEn: Date.now() },
        }
        set({ progreso: nextProgreso })
        saveLibftToCloud(nextProgreso)
      },

      guardarCodigo: (id, codigo) => {
        const prev = get().progreso[id] ?? defaultEntrada()
        const nextEstado = prev.estado === 'no_iniciado' ? 'practicando' : prev.estado
        const nextProgreso = {
          ...get().progreso,
          [id]: { ...prev, estado: nextEstado, codigo, actualizadoEn: Date.now() },
        }
        set({ progreso: nextProgreso })
        saveLibftToCloud(nextProgreso)
      },

      registrarTests: (id, pasados, total) => {
        const prev = get().progreso[id] ?? defaultEntrada()
        const todoOk = total > 0 && pasados === total
        const nextEstado = todoOk ? 'dominado' : 'practicando'
        const nextProgreso = {
          ...get().progreso,
          [id]: {
            ...prev,
            estado: nextEstado,
            testsPasados: pasados,
            testsTotal: total,
            actualizadoEn: Date.now(),
          },
        }
        set({ progreso: nextProgreso })
        saveLibftToCloud(nextProgreso)
      },

      resetCodigo: (id) => {
        const prev = get().progreso[id] ?? defaultEntrada()
        const nextProgreso = {
          ...get().progreso,
          [id]: { ...prev, codigo: '', actualizadoEn: Date.now() },
        }
        set({ progreso: nextProgreso })
        saveLibftToCloud(nextProgreso)
      },

      syncWithCloud: async () => {
        const n = await nube()
        if (!n) return
        const { doc, getDoc, setDoc } = n.fs
        try {
          const docRef = doc(n.db, `users/${n.uid}/libft`, 'state')
          const snap = await getDoc(docRef)
          const local = get().progreso || {}

          if (snap.exists()) {
            const cloud = snap.data()?.progreso || {}
            const merged = { ...local }
            let changedLocal = false
            let changedCloud = false

            const ids = new Set([...Object.keys(local), ...Object.keys(cloud)])
            for (const id of ids) {
              const l = local[id]
              const c = cloud[id]
              if (l && c) {
                const lt = Number(l.actualizadoEn || 0)
                const ct = Number(c.actualizadoEn || 0)
                if (ct > lt) {
                  merged[id] = c
                  changedLocal = true
                } else if (lt > ct) {
                  changedCloud = true
                }
              } else if (c && !l) {
                merged[id] = c
                changedLocal = true
              } else if (l && !c) {
                changedCloud = true
              }
            }

            if (changedLocal) set({ progreso: merged })
            if (changedCloud) {
              await setDoc(docRef, {
                progreso: merged,
                updatedAt: new Date().toISOString(),
              }, { merge: true })
            }
          } else if (Object.keys(local).length > 0) {
            await setDoc(docRef, {
              progreso: local,
              updatedAt: new Date().toISOString(),
            }, { merge: true })
          }
        } catch (err) {
          console.warn('Sync libft state notice:', err?.code || err?.message)
        }
      },

      getProgreso: (id) => get().progreso[id] ?? defaultEntrada(),
    }),
    {
      name: '42-libft-progress',
      partialize: (s) => ({ progreso: s.progreso }),
    }
  )
)
