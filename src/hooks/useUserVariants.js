import { useState, useEffect } from 'react'
import { nubeSiHaySesion as nube } from '../utils/firebase'
import { observarSesion } from '../utils/sesion'

const storageKey = (exerciseId) => `42prep-variants-${exerciseId}`

function load(exerciseId) {
  try {
    const raw = localStorage.getItem(storageKey(exerciseId))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(exerciseId, variants) {
  try {
    localStorage.setItem(storageKey(exerciseId), JSON.stringify(variants))
  } catch {
    // storage full or unavailable — silently ignore
  }
}

export function useUserVariants(exerciseId) {
  const [variants, setVariants] = useState(() => load(exerciseId))

  useEffect(() => {
    // Se escucha a través de utils/sesion.js: pedir `onAuthStateChanged`
    // aquí traía los 674 KB del SDK al abrir CUALQUIER ejercicio.
    const unsubscribe = observarSesion(async (user) => {
      if (user && user.uid) {
        const n = await nube()
        if (!n) return
        const { getDocs, collection, query, where } = n.fs
        try {
          const q = query(
            collection(n.db, `users/${user.uid}/variants`),
            where('exerciseId', '==', exerciseId)
          )
          const querySnapshot = await getDocs(q)
          const cloudVariants = []
          querySnapshot.forEach((docSnap) => {
            cloudVariants.push({ id: docSnap.id, ...docSnap.data() })
          })

          if (cloudVariants.length > 0) {
            // Ordenar por fecha de guardado descendente
            cloudVariants.sort((a, b) => new Date(b.fechaGuardado).getTime() - new Date(a.fechaGuardado).getTime())
            setVariants(cloudVariants)
            persist(exerciseId, cloudVariants)
          }
        } catch (error) {
          console.warn('Notice al sincronizar variantes con Firestore:', error?.message)
        }
      }
    })

    return () => unsubscribe()
  }, [exerciseId])

  const saveVariant = async (nombre, descripcion, codigo) => {
    const newVariant = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      descripcion: (descripcion || '').trim(),
      codigo,
      fechaGuardado: new Date().toISOString(),
      exerciseId,
    }
    const updated = [newVariant, ...variants]
    setVariants(updated)
    persist(exerciseId, updated)

    const n = await nube()
    if (n) {
      const { doc, setDoc } = n.fs
      try {
        await setDoc(doc(n.db, `users/${n.uid}/variants`, newVariant.id), newVariant)
      } catch (error) {
        console.warn('Notice al subir variante a Firestore:', error?.message)
      }
    }
  }

  const deleteVariant = async (id) => {
    const updated = variants.filter(v => v.id !== id)
    setVariants(updated)
    persist(exerciseId, updated)

    const n = await nube()
    if (n) {
      const { doc, deleteDoc } = n.fs
      try {
        await deleteDoc(doc(n.db, `users/${n.uid}/variants`, id))
      } catch (error) {
        console.warn('Notice al borrar variante en Firestore:', error?.message)
      }
    }
  }

  return { variants, saveVariant, deleteVariant }
}
