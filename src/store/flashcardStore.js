import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cargarFirebase, haySesionGuardada, nubeSiHaySesion as nube } from '../utils/firebase.js'
import {
  calculateNextSM2,
  isFlashcardDue,
  getPreviewIntervals,
  sanitizeCardForStorage,
  mergeFlashcardProgress,
  mergeCustomCards,
} from '../utils/flashcardEngine.js'

export {
  calculateNextSM2,
  isFlashcardDue,
  getPreviewIntervals,
  sanitizeCardForStorage,
  mergeFlashcardProgress,
  mergeCustomCards,
}

async function resolveCloudSession() {
  let n = await nube()
  if (!n && haySesionGuardada()) {
    await cargarFirebase()
    n = await nube()
  }
  return n
}

async function saveProgressStateToCloud(progressMap, deletedCardIds, onStatus) {
  const n = await resolveCloudSession()
  if (!n) return { synced: false, reason: 'no_session' }
  const { doc, setDoc } = n.fs
  try {
    const docRef = doc(n.db, `users/${n.uid}/flashcard_data`, 'anki_state')
    await setDoc(
      docRef,
      {
        progressMap,
        deletedCardIds: (deletedCardIds || []).slice(-300),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    )
    onStatus?.('synced', null)
    return { synced: true }
  } catch (err) {
    const msg = err?.code || err?.message || 'Error al guardar progreso Anki en Firestore'
    console.warn('Sync flashcards progress notice:', msg)
    onStatus?.('error', msg)
    return { synced: false, error: msg }
  }
}

async function saveCardsBatchToCloud(cards, onStatus) {
  if (!Array.isArray(cards) || cards.length === 0) {
    return { synced: true, count: 0 }
  }
  const n = await resolveCloudSession()
  if (!n) return { synced: false, reason: 'no_session' }
  const { doc, writeBatch } = n.fs
  try {
    onStatus?.('syncing', null)
    // Firestore permite hasta 500 operaciones por batch
    for (let i = 0; i < cards.length; i += 400) {
      const slice = cards.slice(i, i + 400)
      const batch = writeBatch(n.db)
      for (const raw of slice) {
        const clean = sanitizeCardForStorage(raw)
        const cardRef = doc(n.db, `users/${n.uid}/flashcards`, clean.id)
        batch.set(cardRef, clean, { merge: true })
      }
      await batch.commit()
    }
    onStatus?.('synced', null)
    return { synced: true, count: cards.length }
  } catch (err) {
    const msg = err?.code || err?.message || 'Error al guardar flashcards en Firestore'
    console.warn('Save flashcards to Firestore notice:', msg)
    onStatus?.('error', msg)
    return { synced: false, error: msg }
  }
}

async function deleteCardFromCloud(cardId, progressMap, deletedCardIds, onStatus) {
  const n = await resolveCloudSession()
  if (!n) return { synced: false, reason: 'no_session' }
  const { doc, deleteDoc, setDoc } = n.fs
  try {
    await deleteDoc(doc(n.db, `users/${n.uid}/flashcards`, cardId))
    await setDoc(
      doc(n.db, `users/${n.uid}/flashcard_data`, 'anki_state'),
      {
        progressMap,
        deletedCardIds: (deletedCardIds || []).slice(-300),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    )
    onStatus?.('synced', null)
    return { synced: true }
  } catch (err) {
    const msg = err?.code || err?.message || 'Error al eliminar flashcard en Firestore'
    console.warn('Delete flashcard from Firestore notice:', msg)
    onStatus?.('error', msg)
    return { synced: false, error: msg }
  }
}

export const useFlashcardStore = create(
  persist(
    (set, get) => {
      const setSyncStatus = (status, error = null) =>
        set({
          cloudSyncStatus: status,
          cloudSyncError: error,
          ...(status === 'synced' ? { lastSyncedAt: new Date().toISOString() } : {}),
        })

      return {
        // Tarjetas adicionales del usuario (generadas con IA o creadas manualmente)
        customCards: [],
        // Progreso SM-2 por id de tarjeta: { [id]: CardProgress }
        progressMap: {},
        // Tombstones para evitar que tarjetas borradas reaparezcan desde otro dispositivo
        deletedCardIds: [],
        // Estado de sincronización con Firestore (no se persiste en localStorage)
        cloudSyncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
        cloudSyncError: null,
        lastSyncedAt: null,

        // Todas las tarjetas combinadas (custom/IA + builtins proporcionados)
        getAllCards: (builtins = []) => {
          const custom = get().customCards || []
          const customIds = new Set(custom.map((c) => c.id))
          const base = builtins.filter((c) => !customIds.has(c.id))
          return [...custom, ...base]
        },

        // Registrar una revisión con calificación Anki
        reviewCard: (cardId, rating) => {
          const state = get()
          const prev = state.progressMap[cardId]
          const next = calculateNextSM2(prev, rating)

          const newProgressMap = {
            ...state.progressMap,
            [cardId]: next,
          }

          set({ progressMap: newProgressMap })
          saveProgressStateToCloud(newProgressMap, state.deletedCardIds, setSyncStatus)
        },

        // Añadir una nueva tarjeta individual y persistirla en Firestore
        addCard: (card) => {
          const state = get()
          const newCard = sanitizeCardForStorage({
            ...card,
            id: card.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            origen: card.origen || 'personalizada',
          })
          const newCustomCards = [
            newCard,
            ...state.customCards.filter((c) => c.id !== newCard.id),
          ]
          const nextDeleted = (state.deletedCardIds || []).filter((id) => id !== newCard.id)
          set({ customCards: newCustomCards, deletedCardIds: nextDeleted })
          const syncPromise = saveCardsBatchToCloud([newCard], setSyncStatus)
          return { card: newCard, syncPromise }
        },

        // Añadir lote de tarjetas (ej: generadas con IA) y guardarlas en Firestore
        addCards: (cardsArray) => {
          const state = get()
          if (!Array.isArray(cardsArray) || cardsArray.length === 0) {
            return { cards: [], syncPromise: Promise.resolve({ synced: true, count: 0 }) }
          }

          const formatted = cardsArray.map((c, i) =>
            sanitizeCardForStorage({
              ...c,
              id: c.id || `ia-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
              origen: c.origen || 'ia',
            })
          )
          const addedIds = new Set(formatted.map((c) => c.id))
          const newCustomCards = [
            ...formatted,
            ...state.customCards.filter((c) => !addedIds.has(c.id)),
          ]
          const nextDeleted = (state.deletedCardIds || []).filter((id) => !addedIds.has(id))

          set({ customCards: newCustomCards, deletedCardIds: nextDeleted })
          const syncPromise = saveCardsBatchToCloud(formatted, setSyncStatus)
          return { cards: formatted, syncPromise }
        },

        // Eliminar una tarjeta personalizada o generada con IA
        deleteCard: (cardId) => {
          const state = get()
          const newCustomCards = state.customCards.filter((c) => c.id !== cardId)
          const newProgressMap = { ...state.progressMap }
          delete newProgressMap[cardId]
          const nextDeleted = Array.from(new Set([...(state.deletedCardIds || []), cardId])).slice(-300)
          set({
            customCards: newCustomCards,
            progressMap: newProgressMap,
            deletedCardIds: nextDeleted,
          })
          deleteCardFromCloud(cardId, newProgressMap, nextDeleted, setSyncStatus)
        },

        // Editar una tarjeta personalizada o de IA
        updateCard: (cardId, updatedData) => {
          const state = get()
          let updatedCard = null
          const newCustomCards = state.customCards.map((c) => {
            if (c.id !== cardId) return c
            updatedCard = sanitizeCardForStorage({
              ...c,
              ...updatedData,
              id: cardId,
              updatedAt: new Date().toISOString(),
            })
            return updatedCard
          })
          set({ customCards: newCustomCards })
          if (updatedCard) {
            saveCardsBatchToCloud([updatedCard], setSyncStatus)
          }
        },

        // Reiniciar progreso de una tarjeta específica
        resetCardProgress: (cardId) => {
          const state = get()
          const newProgressMap = { ...state.progressMap }
          delete newProgressMap[cardId]
          set({ progressMap: newProgressMap })
          saveProgressStateToCloud(newProgressMap, state.deletedCardIds, setSyncStatus)
        },

        // Reiniciar todo el progreso del mazo (conservando las tarjetas creadas/IA)
        resetDeckProgress: () => {
          const state = get()
          set({ progressMap: {} })
          saveProgressStateToCloud({}, state.deletedCardIds, setSyncStatus)
        },

        // Sincronización bidireccional completa con Firestore del usuario
        syncWithCloud: async () => {
          const n = await resolveCloudSession()
          if (!n) return { synced: false, reason: 'no_session' }
          const { doc, getDoc, getDocs, collection, setDoc } = n.fs
          setSyncStatus('syncing', null)

          try {
            const stateDocRef = doc(n.db, `users/${n.uid}/flashcard_data`, 'anki_state')
            const cardsColRef = collection(n.db, `users/${n.uid}/flashcards`)

            const [stateSnap, cardsSnap] = await Promise.all([
              getDoc(stateDocRef),
              getDocs(cardsColRef),
            ])

            const local = get()
            const cloudState = stateSnap.exists() ? stateSnap.data() || {} : {}

            // Combinar tombstones (borrados) de local y nube
            const mergedDeleted = Array.from(
              new Set([
                ...(local.deletedCardIds || []),
                ...(Array.isArray(cloudState.deletedCardIds) ? cloudState.deletedCardIds : []),
              ])
            ).slice(-300)

            // Tarjetas en la subcolección users/{uid}/flashcards
            const subcollectionCards = []
            const subcollectionIds = new Set()
            cardsSnap.forEach((snapDoc) => {
              const data = snapDoc.data()
              if (data) {
                const card = sanitizeCardForStorage({ ...data, id: data.id || snapDoc.id })
                subcollectionCards.push(card)
                subcollectionIds.add(card.id)
              }
            })

            // Compatibilidad retroactiva: migrar legacy anki_state.customCards si existieran
            const legacyCloudCards = Array.isArray(cloudState.customCards)
              ? cloudState.customCards
                  .filter((c) => c?.id && !subcollectionIds.has(c.id))
                  .map(sanitizeCardForStorage)
              : []

            const allCloudCards = [...subcollectionCards, ...legacyCloudCards]

            const {
              merged: mergedProgress,
              changedLocal: progressChangedLocal,
              changedCloud: progressChangedCloud,
            } = mergeFlashcardProgress(local.progressMap, cloudState.progressMap || {})

            const {
              merged: mergedCards,
              toPushToCloud,
              changedLocal: cardsChangedLocal,
            } = mergeCustomCards(local.customCards, allCloudCards, mergedDeleted)

            // Actualizar estado local si hubo novedades desde Firestore
            if (
              progressChangedLocal ||
              cardsChangedLocal ||
              mergedDeleted.length !== (local.deletedCardIds || []).length ||
              mergedCards.length !== (local.customCards || []).length
            ) {
              set({
                progressMap: mergedProgress,
                customCards: mergedCards,
                deletedCardIds: mergedDeleted,
              })
            }

            // Subir a users/{uid}/flashcards tanto las tarjetas locales nuevas como legacy migradas
            const cardsToWrite = [...toPushToCloud, ...legacyCloudCards]
            if (cardsToWrite.length > 0) {
              await saveCardsBatchToCloud(cardsToWrite, null)
            }

            // Actualizar anki_state en Firestore si hubo cambios de progreso o migración legacy
            const shouldWriteState =
              !stateSnap.exists() ||
              progressChangedCloud ||
              legacyCloudCards.length > 0 ||
              mergedDeleted.length > (cloudState.deletedCardIds?.length || 0)

            if (shouldWriteState) {
              await setDoc(
                stateDocRef,
                {
                  progressMap: mergedProgress,
                  deletedCardIds: mergedDeleted,
                  customCardsCount: mergedCards.length,
                  updatedAt: new Date().toISOString(),
                },
                { merge: true }
              )
            }

            setSyncStatus('synced', null)
            return { synced: true, totalCustomCards: mergedCards.length }
          } catch (err) {
            const msg = err?.code || err?.message || 'Error de sincronización de flashcards'
            console.warn('Sync flashcard state error:', msg)
            setSyncStatus('error', msg)
            return { synced: false, error: msg }
          }
        },
      }
    },
    {
      name: '42prep-anki-flashcards',
      version: 2,
      partialize: (state) => ({
        customCards: state.customCards,
        progressMap: state.progressMap,
        deletedCardIds: state.deletedCardIds,
      }),
      migrate: (persistedState) => {
        if (!persistedState) return persistedState
        return {
          customCards: Array.isArray(persistedState.customCards)
            ? persistedState.customCards.map(sanitizeCardForStorage)
            : [],
          progressMap: persistedState.progressMap || {},
          deletedCardIds: Array.isArray(persistedState.deletedCardIds)
            ? persistedState.deletedCardIds
            : [],
        }
      },
    }
  )
)
