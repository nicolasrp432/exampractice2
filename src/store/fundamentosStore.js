import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nubeSiHaySesion as nube } from '../utils/firebase'

const saveFundamentosToCloud = async (state) => {
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}/fundamentos`, 'state')
    await setDoc(docRef, {
      ultimaLeccion: state.ultimaLeccion,
      completadas: state.completadas,
      quizzes: state.quizzes,
      updatedAt: new Date().toISOString(),
    }, { merge: true })
  } catch (err) {
    console.warn('Sync fundamentos notice:', err?.code || err?.message)
  }
}

export const useFundamentosStore = create(
  persist(
    (set, get) => ({
      ultimaLeccion: 'what-is-program',
      completadas: {},
      quizzes: {},

      setUltimaLeccion: (id) => {
        set({ ultimaLeccion: id })
        saveFundamentosToCloud(get())
      },

      marcarCompletada: (id) => {
        set((s) => ({ completadas: { ...s.completadas, [id]: true } }))
        saveFundamentosToCloud(get())
      },

      toggleCompletada: (id) => {
        set((s) => {
          const next = { ...s.completadas }
          if (next[id]) delete next[id]
          else next[id] = true
          return { completadas: next }
        })
        saveFundamentosToCloud(get())
      },

      registrarQuiz: (id, selected, correct) => {
        set((s) => ({
          quizzes: { ...s.quizzes, [id]: { selected, correct } },
          completadas: correct ? { ...s.completadas, [id]: true } : s.completadas,
        }))
        saveFundamentosToCloud(get())
      },

      syncWithCloud: async () => {
        const n = await nube()
        if (!n) return
        const { doc, getDoc, setDoc } = n.fs
        try {
          const docRef = doc(n.db, `users/${n.uid}/fundamentos`, 'state')
          const snap = await getDoc(docRef)
          const local = get()

          if (snap.exists()) {
            const cloud = snap.data() || {}
            const mergedCompletadas = {
              ...(cloud.completadas || {}),
              ...(local.completadas || {}),
            }
            const mergedQuizzes = {
              ...(cloud.quizzes || {}),
              ...(local.quizzes || {}),
            }
            const ultimaLeccion = local.ultimaLeccion || cloud.ultimaLeccion || 'what-is-program'

            set({
              ultimaLeccion,
              completadas: mergedCompletadas,
              quizzes: mergedQuizzes,
            })

            const localKeys = Object.keys(local.completadas || {}).length
            const cloudKeys = Object.keys(cloud.completadas || {}).length
            const mergedKeys = Object.keys(mergedCompletadas).length
            if (mergedKeys > cloudKeys || localKeys > 0) {
              await setDoc(docRef, {
                ultimaLeccion,
                completadas: mergedCompletadas,
                quizzes: mergedQuizzes,
                updatedAt: new Date().toISOString(),
              }, { merge: true })
            }
          } else if (
            Object.keys(local.completadas || {}).length > 0 ||
            Object.keys(local.quizzes || {}).length > 0
          ) {
            await setDoc(docRef, {
              ultimaLeccion: local.ultimaLeccion,
              completadas: local.completadas,
              quizzes: local.quizzes,
              updatedAt: new Date().toISOString(),
            }, { merge: true })
          }
        } catch (err) {
          console.warn('Sync fundamentos state notice:', err?.code || err?.message)
        }
      },
    }),
    { name: '42prep-fundamentos' }
  )
)
