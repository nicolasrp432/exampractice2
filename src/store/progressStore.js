import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { catalogo } from '../data/catalogo'
import { firebaseYaCargado, marcarSesionActiva, nubeSiHaySesion as nube } from '../utils/firebase'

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

function mergeExamenes(local = [], cloud = []) {
  const combined = [...(Array.isArray(local) ? local : []), ...(Array.isArray(cloud) ? cloud : [])]
  const seen = new Set()
  const unique = []
  for (const item of combined) {
    if (!item) continue
    const key = item.id || item.fecha || JSON.stringify(item)
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(item)
  }
  unique.sort((a, b) => {
    const ta = a?.fecha ? new Date(a.fecha).getTime() : 0
    const tb = b?.fecha ? new Date(b.fecha).getTime() : 0
    return tb - ta
  })
  return unique.slice(0, 10)
}

const saveToFirestore = async (id, data, onStatus) => {
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}/progress`, id)
    await setDoc(docRef, data, { merge: true })
    onStatus?.('synced', null)
  } catch (error) {
    console.warn('Firestore progress write notice:', error?.code || error?.message)
    onStatus?.('error', error?.code || error?.message || 'Error al guardar en Firestore')
  }
}

const saveProfileToFirestore = async (profileData, onStatus) => {
  const n = await nube()
  if (!n) return
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}`)
    await setDoc(docRef, profileData, { merge: true })
    onStatus?.('synced', null)
  } catch (error) {
    console.warn('Firestore profile write notice:', error?.code || error?.message)
    onStatus?.('error', error?.code || error?.message || 'Error al guardar perfil en Firestore')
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
      cloudSyncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
      cloudSyncError: null,

      setUser: (user) => set((s) => ({
        user,
        cloudSyncStatus: user ? s.cloudSyncStatus : 'idle',
        cloudSyncError: user ? s.cloudSyncError : null,
      })),

      logout: async () => {
        marcarSesionActiva(false)
        // Sin SDK cargado no hay sesión que cerrar: solo se olvida aquí.
        const pendiente = firebaseYaCargado()
        if (pendiente) {
          const fb = await pendiente
          if (fb?.auth) await fb.auth.signOut()
        }
        set({ user: null, cloudSyncStatus: 'idle', cloudSyncError: null })
      },

      syncWithCloud: async () => {
        const n = await nube()
        if (!n) return
        const { doc, setDoc, getDoc, getDocs, collection, writeBatch } = n.fs
        const db = n.db
        set({ cloudSyncStatus: 'syncing', cloudSyncError: null })

        try {
          const uid = n.uid

          // 1. Sincronizar ejercicios bidireccionalmente
          const querySnapshot = await getDocs(collection(db, `users/${uid}/progress`))
          const cloudData = {}
          querySnapshot.forEach((docSnap) => {
            cloudData[docSnap.id] = docSnap.data()
          })

          const localExercises = get().ejercicios
          const mergedExercises = { ...localExercises }
          const batch = writeBatch(db)
          let hasCloudUpdates = false
          let hasLocalUpdates = false

          const allIds = new Set([...Object.keys(localExercises), ...Object.keys(cloudData)])
          for (const id of allIds) {
            const local = localExercises[id] ?? defaultProgreso()
            const cloud = cloudData[id]

            if (cloud) {
              const localTime = local.ultimaVez ? new Date(local.ultimaVez).getTime() : 0
              const cloudTime = cloud.ultimaVez ? new Date(cloud.ultimaVez).getTime() : 0

              if (localTime > cloudTime) {
                const docRef = doc(db, `users/${uid}/progress`, id)
                batch.set(docRef, local, { merge: true })
                hasCloudUpdates = true
              } else if (cloudTime > localTime || (!localTime && cloud.estado && cloud.estado !== 'no_iniciado')) {
                mergedExercises[id] = { ...defaultProgreso(), ...cloud }
                hasLocalUpdates = true
              }
            } else if (local.estado !== 'no_iniciado' || local.intentos > 0 || local.notas) {
              const docRef = doc(db, `users/${uid}/progress`, id)
              batch.set(docRef, local, { merge: true })
              hasCloudUpdates = true
            }
          }

          if (hasCloudUpdates) {
            await batch.commit()
          }

          if (hasLocalUpdates) {
            set({ ejercicios: mergedExercises })
          }

          // 2. Sincronizar datos de perfil (racha, sesiones, exámenes) bidireccionalmente
          const profileDocRef = doc(db, `users/${uid}`)
          const profileSnap = await getDoc(profileDocRef)
          const stateNow = get()
          if (profileSnap.exists()) {
            const cloudProfile = profileSnap.data() || {}
            const mergedRacha = Math.max(stateNow.racha || 0, cloudProfile.racha || 0)
            const mergedSesiones = Math.max(stateNow.totalSesiones || 0, cloudProfile.totalSesiones || 0)
            const mergedExamenes = mergeExamenes(stateNow.examenes, cloudProfile.examenes)
            const localUlt = stateNow.ultimaSesion ? new Date(stateNow.ultimaSesion).getTime() : 0
            const cloudUlt = cloudProfile.ultimaSesion ? new Date(cloudProfile.ultimaSesion).getTime() : 0
            const mergedUltima = localUlt >= cloudUlt ? stateNow.ultimaSesion : cloudProfile.ultimaSesion

            set({
              racha: mergedRacha,
              totalSesiones: mergedSesiones,
              examenes: mergedExamenes,
              ultimaSesion: mergedUltima || null,
            })

            const needsProfilePush =
              mergedRacha !== (cloudProfile.racha || 0) ||
              mergedSesiones !== (cloudProfile.totalSesiones || 0) ||
              mergedExamenes.length !== (cloudProfile.examenes?.length || 0)

            if (needsProfilePush) {
              await setDoc(profileDocRef, {
                racha: mergedRacha,
                totalSesiones: mergedSesiones,
                examenes: mergedExamenes,
                ultimaSesion: mergedUltima || null,
                actualizadoEn: new Date().toISOString(),
              }, { merge: true })
            }
          } else {
            await setDoc(profileDocRef, {
              racha: stateNow.racha || 0,
              totalSesiones: stateNow.totalSesiones || 0,
              examenes: stateNow.examenes || [],
              ultimaSesion: stateNow.ultimaSesion || null,
              actualizadoEn: new Date().toISOString(),
            }, { merge: true })
          }

          set({ cloudSyncStatus: 'synced', cloudSyncError: null })
        } catch (error) {
          console.warn('Sync notice:', error?.code || error?.message)
          set({
            cloudSyncStatus: 'error',
            cloudSyncError: error?.code || error?.message || 'Error de sincronización',
          })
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
        saveToFirestore(id, updatedExercise, (status, err) => set({ cloudSyncStatus: status, cloudSyncError: err }))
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

        const nowIso = new Date().toISOString()
        const updatedExercise = {
          ...prev,
          intentos,
          fallos,
          testsPasados,
          testsTotal,
          estado,
          ultimaVez: nowIso,
          proximaRepasion,
          intervaloDias,
        }

        set(s => ({
          ejercicios: {
            ...s.ejercicios,
            [id]: updatedExercise,
          },
        }))

        const onStatus = (status, err) => set({ cloudSyncStatus: status, cloudSyncError: err })
        saveToFirestore(id, updatedExercise, onStatus)

        // Guardar también actualización de racha
        const hoy = nowIso.split('T')[0]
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

        set({ racha, ultimaSesion: nowIso })
        saveProfileToFirestore({
          racha,
          ultimaSesion: nowIso,
          totalSesiones: get().totalSesiones,
        }, onStatus)
      },

      actualizarNotas: (id, notas) => {
        const prev = get().ejercicios[id] ?? defaultProgreso()
        const updatedExercise = {
          ...prev,
          notas,
          ultimaVez: new Date().toISOString(),
        }
        set(s => ({
          ejercicios: {
            ...s.ejercicios,
            [id]: updatedExercise,
          },
        }))
        saveToFirestore(id, updatedExercise, (status, err) => set({ cloudSyncStatus: status, cloudSyncError: err }))
      },

      guardarExamen: (resultado) => {
        const examenes = [resultado, ...get().examenes].slice(0, 10)
        const totalSesiones = get().totalSesiones + 1
        const ultimaSesion = new Date().toISOString()
        const onStatus = (status, err) => set({ cloudSyncStatus: status, cloudSyncError: err })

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
            saveToFirestore(id, updatedExercise, onStatus)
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
        }, onStatus)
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
      // No persistir estado transitorio de sesión/nube en localStorage
      partialize: (state) => {
        const { user, cloudSyncStatus, cloudSyncError, ...rest } = state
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
