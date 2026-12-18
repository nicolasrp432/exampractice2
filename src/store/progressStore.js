import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { catalogo } from '../data/catalogo'
import { firebaseYaCargado, nubeSiHaySesion as nube } from '../utils/firebase'

const EXERCISE_IDS = catalogo.map((exercise) => exercise.id)

function defaultProgreso() {
  return {
    estado: 'no_iniciado',
    testsPasados: 0,
    testsTotal: 0,
    intentos: 0,
    ultimaVez: null,
    proximaRepasion: null,
    intervaloDias: 1,
    notas: '',
  }
}

function buildInitialEjercicios() {
  return Object.fromEntries(EXERCISE_IDS.map(id => [id, defaultProgreso()]))
}

const INTERVALOS = [1, 3, 7, 14, 30]

function calcularProximaRepasion(intentos, exito) {
  const idx = exito ? Math.min(intentos, INTERVALOS.length - 1) : 0
  const dias = INTERVALOS[idx]
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  return { proximaRepasion: fecha.toISOString(), intervaloDias: dias }
}

let firestoreOffline = false

const saveToFirestore = async (id, data) => {
  if (firestoreOffline) return
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}/progress`, id)
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    if (error?.code === 'not-found' || error?.message?.includes('not found')) {
      firestoreOffline = true
    }
  }
}

const saveProfileToFirestore = async (profileData) => {
  if (firestoreOffline) return
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}`)
    await setDoc(docRef, profileData, { merge: true })
  } catch (error) {
    if (error?.code === 'not-found' || error?.message?.includes('not found')) {
      firestoreOffline = true
    }
  }
}

export const useProgressStore = create(
  persist(
    (set, get) => ({
      ejercicios: buildInitialEjercicios(),
      racha: 0,
      totalSesiones: 0,
      ultimaSesion: null,
      examenes: [],
      user: null,

      setUser: (user) => set({ user }),

      logout: async () => {
        // Sin SDK cargado no hay sesión que cerrar: solo se olvida aquí.
        const pendiente = firebaseYaCargado()
        if (pendiente) {
          const fb = await pendiente
          if (fb?.auth) await fb.auth.signOut()
        }
        set({ user: null })
      },

      syncWithCloud: async () => {
        const n = await nube()
        if (!n) return
        const { doc, setDoc, getDoc, getDocs, collection, writeBatch } = n.fs
        const db = n.db

        try {
          const uid = n.uid
          
          // 1. Sincronizar ejercicios
          const querySnapshot = await getDocs(collection(db, `users/${uid}/progress`))
          const cloudData = {}
          querySnapshot.forEach((doc) => {
            cloudData[doc.id] = doc.data()
          })

          const localExercises = get().ejercicios
          const mergedExercises = { ...localExercises }
          const batch = writeBatch(db)
          let hasCloudUpdates = false
          let hasLocalUpdates = false

          for (const id of Object.keys(localExercises)) {
            const local = localExercises[id]
            const cloud = cloudData[id]

            if (cloud) {
              const localTime = local.ultimaVez ? new Date(local.ultimaVez).getTime() : 0
              const cloudTime = cloud.ultimaVez ? new Date(cloud.ultimaVez).getTime() : 0

              if (localTime > cloudTime) {
                const docRef = doc(db, `users/${uid}/progress`, id)
                batch.set(docRef, local)
                hasCloudUpdates = true
              } else if (cloudTime > localTime) {
                mergedExercises[id] = cloud
                hasLocalUpdates = true
              }
            } else {
              if (local.estado !== 'no_iniciado' || local.intentos > 0) {
                const docRef = doc(db, `users/${uid}/progress`, id)
                batch.set(docRef, local)
                hasCloudUpdates = true
              }
            }
          }

          if (hasCloudUpdates) {
            await batch.commit()
          }

          if (hasLocalUpdates) {
            set({ ejercicios: mergedExercises })
          }

          // 2. Sincronizar datos de perfil (racha, exámenes, etc.)
          try {
            const profileDocRef = doc(db, `users/${uid}`)
            const profileSnap = await getDoc(profileDocRef)
            if (profileSnap.exists()) {
              const cloudProfile = profileSnap.data()
              if (cloudProfile.racha !== undefined) {
                set((state) => ({
                  racha: Math.max(state.racha || 0, cloudProfile.racha || 0),
                  totalSesiones: Math.max(state.totalSesiones || 0, cloudProfile.totalSesiones || 0),
                }))
              }
            } else {
              // Inicializar perfil en la nube
              await setDoc(profileDocRef, {
                racha: get().racha || 0,
                totalSesiones: get().totalSesiones || 0,
                actualizadoEn: new Date().toISOString(),
              }, { merge: true })
            }
          } catch (profileErr) {
            console.warn('Sync profile non-fatal notice:', profileErr?.message)
          }
        } catch (error) {
          console.warn('Sync notice:', error?.message)
        }
      },

      marcarEstado: (id, estado) => {
        const prev = get().ejercicios[id] ?? defaultProgreso()
        const updatedExercise = {
          ...prev,
          estado,
          ultimaVez: new Date().toISOString(),
        }
        set(s => ({
          ejercicios: {
            ...s.ejercicios,
            [id]: updatedExercise,
          },
        }))
        saveToFirestore(id, updatedExercise)
      },

      registrarIntento: (id, exito, meta = {}) => {
        const prev = get().ejercicios[id] ?? defaultProgreso()
        const intentos = (prev.intentos ?? 0) + 1
        const fallos = (prev.fallos ?? 0) + (exito ? 0 : 1)
        const testsTotal =
          typeof meta?.testsTotal === 'number'
            ? meta.testsTotal
            : (prev.testsTotal ?? 0)
        const testsPasados =
          typeof meta?.testsPasados === 'number'
            ? meta.testsPasados
            : exito
              ? testsTotal
              : (prev.testsPasados ?? 0)
        const { proximaRepasion, intervaloDias } = calcularProximaRepasion(intentos, exito)
        const estado = exito
          ? intentos >= 3 ? 'dominado' : 'practicando'
          : 'practicando'

        const updatedExercise = {
          ...prev,
          intentos,
          fallos,
          testsPasados,
          testsTotal,
          estado,
          ultimaVez: new Date().toISOString(),
          proximaRepasion,
          intervaloDias,
        }

        set(s => ({
          ejercicios: {
            ...s.ejercicios,
            [id]: updatedExercise,
          },
        }))
        
        saveToFirestore(id, updatedExercise)
        
        // Guardar también actualización de racha
        const hoy = new Date().toISOString().split('T')[0]
        const ultima = get().ultimaSesion ? get().ultimaSesion.split('T')[0] : null
        let racha = get().racha
        
        if (!ultima) {
          racha = 1
        } else if (ultima !== hoy) {
          const ayer = new Date()
          ayer.setDate(ayer.getDate() - 1)
          const ayerStr = ayer.toISOString().split('T')[0]
          if (ultima === ayerStr) {
            racha += 1
          } else {
            racha = 1
          }
        }
        
        set({ racha, ultimaSesion: new Date().toISOString() })
        saveProfileToFirestore({
          racha,
          ultimaSesion: new Date().toISOString(),
          totalSesiones: get().totalSesiones
        })
      },

      actualizarNotas: (id, notas) => {
        const prev = get().ejercicios[id] ?? defaultProgreso()
        const updatedExercise = {
          ...prev,
          notas,
        }
        set(s => ({
          ejercicios: {
            ...s.ejercicios,
            [id]: updatedExercise,
          },
        }))
        saveToFirestore(id, updatedExercise)
      },

      guardarExamen: (resultado) => {
        const examenes = [resultado, ...get().examenes].slice(0, 10)
        const totalSesiones = get().totalSesiones + 1
        const ultimaSesion = new Date().toISOString()

        const failedIds = Array.isArray(resultado?.failedExercises)
          ? resultado.failedExercises
          : []
        let nextEjercicios = get().ejercicios

        if (failedIds.length > 0) {
          nextEjercicios = { ...nextEjercicios }
          for (const id of failedIds) {
            const prev = nextEjercicios[id] ?? defaultProgreso()
            const updatedExercise = {
              ...prev,
              fallos: (prev.fallos ?? 0) + 1,
              ultimaVez: ultimaSesion,
            }
            nextEjercicios[id] = updatedExercise
            saveToFirestore(id, updatedExercise)
          }
        }

        set({
          ejercicios: nextEjercicios,
          examenes,
          totalSesiones,
          ultimaSesion,
        })

        saveProfileToFirestore({
          examenes,
          totalSesiones,
          ultimaSesion,
        })
      },

      // Selectores derivados (computados fuera del store)
      getEjerciciosParaRepasar: () => {
        const { ejercicios } = get()
        const hoy = new Date()
        return Object.entries(ejercicios)
          .filter(([, p]) => p.proximaRepasion && new Date(p.proximaRepasion) <= hoy)
          .map(([id]) => id)
      },

      getTotalDominados: () => {
        const { ejercicios } = get()
        return Object.values(ejercicios).filter(p => p.estado === 'dominado').length
      },
    }),
    {
      name: '42prep-progress',
      version: 1,
      // No persistir el estado del usuario localmente en localStorage para evitar desajustes
      partialize: (state) => {
        const { user, ...rest } = state
        return rest
      },
      // Garantiza que usuarios con localStorage antiguo reciban los 56 ejercicios del catálogo
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState
        return {
          ...currentState,
          ...persistedState,
          ejercicios: {
            ...buildInitialEjercicios(),
            ...(persistedState.ejercicios || {}),
          },
        }
      },
    }
  )
)

export { useSettingsStore } from './settingsStore'
