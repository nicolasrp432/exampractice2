import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, RotateCcw, CheckCircle2, AlertTriangle, Lightbulb,
  Code2, Brain, Layers, Plus, Trash2, Search,
  Copy, Check, Clock, Zap, Eye, RefreshCw, X, ShieldAlert, Cpu,
  KeyRound, Cloud, CloudOff, ExternalLink, Database
} from 'lucide-react'
import {
  useFlashcardStore,
  getPreviewIntervals,
  isFlashcardDue,
} from '@/store/flashcardStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useProgressStore } from '@/store/progressStore'
import { BUILTIN_FLASHCARDS, FLASHCARD_BLOCKS } from '@/data/flashcardsData'
import { catalogo as allExercises, catalogoPorNivel } from '@/data/catalogo'
import { catalogoLibft, libftPorParte, LIBFT_PARTES } from '@/data/libft/catalogo'
import { FUNDAMENTOS_INDICE } from '@/data/fundamentos/curso'
import { HERRAMIENTAS_LECCIONES } from '@/data/herramientas/leccionesHerramientas'
import MnemonicAvatar from '@/components/exercise/MnemonicAvatar'
import { personaDe } from '@/data/exercisePersonas'
import {
  FLASHCARD_CANDIDATE_MODELS,
  buildFlashcardSystemInstruction,
  buildFlashcardUserPrompt,
  parseFlashcardsJson,
  normalizeGeneratedFlashcards,
  classifyGeminiError,
} from '@/utils/flashcardPrompt'
import confetti from 'canvas-confetti'

const CATEGORIES = [
  { id: 'todas', label: 'Todas las Categorías' },
  { id: 'resolucion', label: 'Lógica de Resolución', icon: Brain, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { id: 'sintaxis', label: 'Sintaxis C de Examen', icon: Code2, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { id: 'memoria_punteros', label: 'Memoria & Punteros', icon: Cpu, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { id: 'casos_limite', label: 'Casos Límite & Trampas', icon: ShieldAlert, color: 'text-rose-600 bg-rose-50 border-rose-200' },
]

const HERRAMIENTAS_LIST = Object.entries(HERRAMIENTAS_LECCIONES).map(([id, data]) => ({
  id,
  titulo: data.titulo || id,
}))

const RANK02_IDS = new Set(allExercises.map((e) => e.id))

function cardBlockOf(card) {
  if (card?.bloque && card.bloque !== 'general') return card.bloque
  if (card?.nivel >= 1 && card?.nivel <= 4) return 'rank02'
  if (RANK02_IDS.has(card?.exerciseId)) return 'rank02'
  return card?.bloque || 'general'
}

function blockBadgeLabel(card) {
  const b = cardBlockOf(card)
  if (b === 'rank02') return `Nivel ${card.nivel || 1}`
  if (b === 'libft') return 'Libft'
  if (b === 'fundamentos') return 'Fundamentos'
  if (b === 'herramientas') return 'Herramientas'
  return 'C · 42'
}

function categoryBadgeLabel(cat) {
  if (cat === 'memoria_punteros') return 'Memoria & Punteros'
  if (cat === 'casos_limite') return 'Casos Límite & Trampas'
  if (cat === 'sintaxis') return 'Sintaxis C'
  return 'Lógica de Resolución'
}

/**
 * Fallback directo al endpoint REST oficial de Google Gemini cuando no hay backend
 * Express/Vercel disponible (ej. `vite preview`), usando exclusivamente la API key del usuario.
 */
async function generateDirectlyWithGeminiRest({
  apiKey,
  topic,
  exerciseId,
  bloque,
  level,
  category,
  count,
  instructions,
  existingQuestions,
}) {
  const systemInstruction = buildFlashcardSystemInstruction()
  const prompt = buildFlashcardUserPrompt({
    topic,
    exerciseId,
    bloque,
    level,
    category,
    count,
    instructions,
    existingQuestions,
  })

  let lastError = null

  for (const model of FLASHCARD_CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.45,
          },
        }),
      })

      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        const apiMsg = payload?.error?.message || `HTTP ${response.status}`
        const err = new Error(apiMsg)
        const classified = classifyGeminiError(err)
        if (classified.code === 'invalid_api_key') {
          throw new Error(classified.message)
        }
        lastError = err
        continue
      }

      const rawText = payload?.candidates?.[0]?.content?.parts
        ?.map((p) => p?.text || '')
        .join('')
      const parsed = parseFlashcardsJson(rawText)
      if (parsed && parsed.length > 0) {
        const flashcards = normalizeGeneratedFlashcards(parsed.slice(0, count), {
          topic,
          exerciseId,
          bloque,
          level,
          category,
          modelUsed: model,
        })
        if (flashcards.length > 0) {
          return { flashcards, modelUsed: model, source: 'gemini-direct' }
        }
      }
      lastError = new Error('Gemini devolvió una respuesta vacía o no válida.')
    } catch (err) {
      if (String(err?.message || '').includes('API Key de Google Gemini no es válida')) {
        throw err
      }
      lastError = err
    }
  }

  const classified = classifyGeminiError(lastError)
  throw new Error(classified.message)
}

export default function AnkiFlashcardStudio({ initialExerciseId = null }) {
  const customCards = useFlashcardStore((s) => s.customCards)
  const progressMap = useFlashcardStore((s) => s.progressMap)
  const cloudSyncStatus = useFlashcardStore((s) => s.cloudSyncStatus)
  const cloudSyncError = useFlashcardStore((s) => s.cloudSyncError)
  const reviewCard = useFlashcardStore((s) => s.reviewCard)
  const addCards = useFlashcardStore((s) => s.addCards)
  const addCard = useFlashcardStore((s) => s.addCard)
  const deleteCard = useFlashcardStore((s) => s.deleteCard)
  const resetCardProgress = useFlashcardStore((s) => s.resetCardProgress)
  const resetDeckProgress = useFlashcardStore((s) => s.resetDeckProgress)
  const syncWithCloud = useFlashcardStore((s) => s.syncWithCloud)

  const geminiApiKey = useSettingsStore((s) => s.geminiApiKey)
  const setGeminiApiKey = useSettingsStore((s) => s.setGeminiApiKey)
  const user = useProgressStore((s) => s.user)

  // Modos de vista: 'estudio' | 'explorador'
  const [viewMode, setViewMode] = useState('estudio')

  // Filtros de mazo
  const [selectedQueue, setSelectedQueue] = useState('due') // 'due' | 'new' | 'all'
  const [selectedBlock, setSelectedBlock] = useState(initialExerciseId ? 'rank02' : 'todos')
  const [selectedLevel, setSelectedLevel] = useState('todos') // 'todos' | 1 | 2 | 3 | 4
  const [selectedCategory, setSelectedCategory] = useState('todas')
  const [selectedExerciseFilter, setSelectedExerciseFilter] = useState(initialExerciseId || 'todos')
  const [searchQuery, setSearchQuery] = useState('')

  // Estado del estudio activo
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [sessionCompletedCount, setSessionCompletedCount] = useState(0)
  // Tarjetas calificadas "Otra vez" en esta sesión: se mueven al final de la cola activa
  const [requeuedOrder, setRequeuedOrder] = useState([])
  const [lastAgainNotice, setLastAgainNotice] = useState(false)

  // Modales
  const [isAiModalOpen, setIsAiModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Estado de clave Gemini
  const [serverHasKey, setServerHasKey] = useState(false)
  const [apiKeyDraft, setApiKeyDraft] = useState(geminiApiKey || '')
  const [apiKeyEditing, setApiKeyEditing] = useState(false)
  const [apiKeySavedToast, setApiKeySavedToast] = useState(false)

  // IA Form State
  const [aiBlock, setAiBlock] = useState('rank02')
  const [aiExerciseId, setAiExerciseId] = useState(initialExerciseId || 'ft_split')
  const [aiCustomTopic, setAiCustomTopic] = useState('')
  const [aiInstructions, setAiInstructions] = useState('')
  const [aiLevel, setAiLevel] = useState(() => {
    const ex = allExercises.find((x) => x.id === (initialExerciseId || 'ft_split'))
    return ex?.nivel || 4
  })
  const [aiCategory, setAiCategory] = useState('general')
  const [aiCount, setAiCount] = useState(3)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiGeneratedCards, setAiGeneratedCards] = useState([])
  const [aiSaveFeedback, setAiSaveFeedback] = useState(null) // { count, savedToCloud, modelUsed, warning }
  const [aiError, setAiError] = useState(null)

  // Formulario Manual State
  const [manualCard, setManualCard] = useState({
    titulo: '',
    bloque: 'rank02',
    exerciseId: initialExerciseId || 'ft_strlen',
    nivel: 1,
    categoria: 'resolucion',
    pregunta: '',
    pista: '',
    codigoReto: '',
    respuesta: '',
    codigoSolucion: '',
    porQue: '',
    trampaMoulinette: '',
  })

  // Sincronizar si cambia initialExerciseId al navegar entre ejercicios
  useEffect(() => {
    if (initialExerciseId) {
      setSelectedBlock('rank02')
      setSelectedLevel('todos')
      setSelectedExerciseFilter(initialExerciseId)
      setAiBlock('rank02')
      setAiExerciseId(initialExerciseId)
      const ex = allExercises.find((x) => x.id === initialExerciseId)
      if (ex?.nivel) setAiLevel(ex.nivel)
      setManualCard((prev) => ({
        ...prev,
        bloque: 'rank02',
        exerciseId: initialExerciseId,
        nivel: ex?.nivel || prev.nivel,
      }))
    }
  }, [initialExerciseId])

  // Sincronizar borrador cuando cambia geminiApiKey en el store global
  useEffect(() => {
    setApiKeyDraft(geminiApiKey || '')
  }, [geminiApiKey])

  // Consultar si el servidor tiene GEMINI_API_KEY configurada
  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setServerHasKey(Boolean(data.hasGeminiKey))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Todas las tarjetas combinadas (custom/IA primero + predefinidas)
  const allCards = useMemo(() => {
    const custom = Array.isArray(customCards) ? customCards : []
    const customIds = new Set(custom.map((c) => c.id))
    const builtins = BUILTIN_FLASHCARDS.filter((c) => !customIds.has(c.id))
    return [...custom, ...builtins]
  }, [customCards])

  // Contadores por bloque
  const blockCounts = useMemo(() => {
    const counts = {
      todos: allCards.length,
      rank02: 0,
      libft: 0,
      fundamentos: 0,
      herramientas: 0,
      ia: 0,
    }
    for (const c of allCards) {
      const b = cardBlockOf(c)
      if (counts[b] !== undefined) counts[b] += 1
      if (c.origen !== 'predefinida') counts.ia += 1
    }
    return counts
  }, [allCards])

  // Estadísticas globales del mazo
  const stats = useMemo(() => {
    let dueCount = 0
    let newCount = 0
    let learningCount = 0
    let masteredCount = 0
    const nowMs = Date.now()

    allCards.forEach((c) => {
      const prog = progressMap[c.id]
      if (!prog || prog.state === 'nueva') {
        newCount++
        dueCount++
      } else {
        if (prog.state === 'dominada') masteredCount++
        else learningCount++

        if (isFlashcardDue(prog, nowMs)) dueCount++
      }
    })

    return {
      total: allCards.length,
      due: dueCount,
      new: newCount,
      learning: learningCount,
      mastered: masteredCount,
    }
  }, [allCards, progressMap])

  // Filtro compartido por bloque / nivel / categoría / ejercicio
  const matchesStructuralFilters = useCallback(
    (card) => {
      if (selectedBlock === 'ia') {
        if (card.origen === 'predefinida') return false
      } else if (selectedBlock !== 'todos') {
        if (cardBlockOf(card) !== selectedBlock) return false
      }

      if (selectedLevel !== 'todos') {
        if (card.nivel !== Number(selectedLevel)) return false
      }

      if (selectedCategory !== 'todas' && card.categoria !== selectedCategory) {
        return false
      }

      if (selectedExerciseFilter !== 'todos' && card.exerciseId !== selectedExerciseFilter) {
        return false
      }

      return true
    },
    [selectedBlock, selectedLevel, selectedCategory, selectedExerciseFilter]
  )

  // Tarjetas filtradas para la sesión de estudio (respetando orden de re-cola "Otra vez")
  const filteredStudyCards = useMemo(() => {
    const nowMs = Date.now()
    const base = allCards.filter((card) => {
      if (!matchesStructuralFilters(card)) return false

      const prog = progressMap[card.id]
      if (selectedQueue === 'due' && !isFlashcardDue(prog, nowMs)) return false
      if (selectedQueue === 'new' && prog && prog.state !== 'nueva') return false
      return true
    })

    if (requeuedOrder.length === 0) return base
    const orderIndex = new Map(requeuedOrder.map((id, i) => [id, i]))
    return [...base].sort((a, b) => {
      const ia = orderIndex.has(a.id) ? orderIndex.get(a.id) : -1
      const ib = orderIndex.has(b.id) ? orderIndex.get(b.id) : -1
      if (ia === -1 && ib === -1) return 0
      if (ia === -1) return -1
      if (ib === -1) return 1
      return ia - ib
    })
  }, [allCards, matchesStructuralFilters, selectedQueue, progressMap, requeuedOrder])

  // Índice seguro (nunca fuera de rango aunque el mazo se encoja tras calificar)
  const safeIndex =
    filteredStudyCards.length > 0
      ? Math.min(currentIndex, filteredStudyCards.length - 1)
      : 0
  const currentCard = filteredStudyCards[safeIndex] || null

  // Reiniciar índice al cambiar filtros
  useEffect(() => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setShowHint(false)
    setLastAgainNotice(false)
  }, [selectedQueue, selectedBlock, selectedLevel, selectedCategory, selectedExerciseFilter])

  // Calificación Anki segura (sin saltar tarjetas ni crashear al final de la cola)
  const handleRate = useCallback(
    (rating) => {
      if (!currentCard) return
      const cardId = currentCard.id
      const totalBefore = filteredStudyCards.length

      reviewCard(cardId, rating)
      setSessionCompletedCount((prev) => prev + 1)
      setIsFlipped(false)
      setShowHint(false)

      if (rating === 'otra_vez') {
        setLastAgainNotice(true)
        // Mover la tarjeta al final de la cola activa para volver a verla pronto
        setRequeuedOrder((prev) => [...prev.filter((id) => id !== cardId), cardId])
        if (totalBefore <= 1) {
          setCurrentIndex(0)
        } else if (safeIndex >= totalBefore - 1) {
          setCurrentIndex(0)
        }
        return
      }

      setLastAgainNotice(false)
      setRequeuedOrder((prev) => prev.filter((id) => id !== cardId))

      if (selectedQueue === 'due' || selectedQueue === 'new') {
        // Esta tarjeta sale de la cola filtrada: la siguiente ocupa su lugar (safeIndex)
        const remaining = totalBefore - 1
        if (remaining <= 0) {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } })
          setCurrentIndex(0)
        } else if (safeIndex >= remaining) {
          setCurrentIndex(0)
        }
      } else {
        // Modo 'all': la tarjeta permanece en el mazo -> avanzar al siguiente índice
        if (safeIndex >= totalBefore - 1) {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } })
          setCurrentIndex(0)
        } else {
          setCurrentIndex(safeIndex + 1)
        }
      }
    },
    [currentCard, filteredStudyCards.length, reviewCard, safeIndex, selectedQueue]
  )

  // Atajos de teclado seguros (ignora inputs, textareas y selects)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isAiModalOpen || isCreateModalOpen) return
      if (viewMode !== 'estudio' || !currentCard) return

      const tag = document.activeElement?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        document.activeElement?.isContentEditable
      ) {
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        setIsFlipped((prev) => !prev)
      } else if (isFlipped) {
        if (e.key === '1') handleRate('otra_vez')
        else if (e.key === '2') handleRate('dificil')
        else if (e.key === '3') handleRate('bien')
        else if (e.key === '4') handleRate('facil')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFlipped, viewMode, currentCard, isAiModalOpen, isCreateModalOpen, handleRate])

  // Copiar código al portapapeles
  const handleCopy = (code) => {
    if (!code) return
    navigator.clipboard?.writeText(code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  // Guardar Google Gemini API Key
  const handleSaveApiKey = (e) => {
    if (e) e.preventDefault()
    const clean = apiKeyDraft.trim()
    setGeminiApiKey(clean)
    setApiKeyEditing(false)
    setApiKeySavedToast(true)
    setAiError(null)
    setTimeout(() => setApiKeySavedToast(false), 2000)
  }

  const effectiveApiKey = (apiKeyDraft.trim() || geminiApiKey?.trim() || '')
  const hasAnyGeminiKey = Boolean(effectiveApiKey) || serverHasKey

  // Resolver topic/id seleccionados en el modal IA
  const resolveAiTarget = () => {
    if (aiBlock === 'general') {
      const topic = aiCustomTopic.trim() || 'Punteros, memoria y casos límite en C (42)'
      return {
        topic,
        exerciseId: topic.toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, 40) || 'c_general',
        bloque: 'general',
        level: 0,
      }
    }
    if (aiBlock === 'libft') {
      const fn = catalogoLibft.find((f) => f.id === aiExerciseId) || catalogoLibft[0]
      return {
        topic: `Libft · ${fn.nombre} (${fn.prototipo})`,
        exerciseId: fn.id,
        bloque: 'libft',
        level: 0,
      }
    }
    if (aiBlock === 'fundamentos') {
      const les = FUNDAMENTOS_INDICE.find((l) => l.id === aiExerciseId) || FUNDAMENTOS_INDICE[0]
      return {
        topic: `Fundamentos de C · ${les.titulo} (${les.subtitulo})`,
        exerciseId: les.id,
        bloque: 'fundamentos',
        level: 0,
      }
    }
    if (aiBlock === 'herramientas') {
      const h = HERRAMIENTAS_LIST.find((x) => x.id === aiExerciseId) || HERRAMIENTAS_LIST[0]
      return {
        topic: `Herramientas Universales 42 · ${h.titulo}`,
        exerciseId: h.id,
        bloque: 'herramientas',
        level: 0,
      }
    }
    const ex = allExercises.find((e) => e.id === aiExerciseId) || allExercises[0]
    return {
      topic: `Exam Rank 02 (Nivel ${ex.nivel}) · ${ex.nombre}`,
      exerciseId: ex.id,
      bloque: 'rank02',
      level: ex.nivel || Number(aiLevel) || 2,
    }
  }

  // Generación con IA + Guardado automático en Store y Firestore del usuario
  const handleGenerateAiCards = async () => {
    const cleanKey = apiKeyDraft.trim()
    if (cleanKey && cleanKey !== (geminiApiKey || '').trim()) {
      setGeminiApiKey(cleanKey)
    }

    const activeKey = cleanKey || (geminiApiKey || '').trim()
    if (!activeKey && !serverHasKey) {
      setAiError(
        'Añade primero tu API Key de Google Gemini (AIzaSy...) arriba para generar nuevas flashcards con IA.'
      )
      setApiKeyEditing(true)
      return
    }

    setAiLoading(true)
    setAiError(null)
    setAiGeneratedCards([])
    setAiSaveFeedback(null)

    const target = resolveAiTarget()
    const existingQuestions = allCards
      .filter((c) => c.exerciseId === target.exerciseId || cardBlockOf(c) === target.bloque)
      .slice(0, 20)
      .map((c) => c.pregunta)

    try {
      let flashcards = null
      let modelUsed = null

      const res = await fetch('/api/gemini/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: target.topic,
          exerciseId: target.exerciseId,
          bloque: target.bloque,
          level: target.level,
          category: aiCategory,
          count: Number(aiCount),
          instructions: aiInstructions.trim(),
          existingQuestions,
          customKey: activeKey || undefined,
        }),
      })

      if (res.status === 404 && activeKey) {
        // Entorno estático sin servidor API: llamar directamente a Google Gemini REST API
        const direct = await generateDirectlyWithGeminiRest({
          apiKey: activeKey,
          topic: target.topic,
          exerciseId: target.exerciseId,
          bloque: target.bloque,
          level: target.level,
          category: aiCategory,
          count: Number(aiCount),
          instructions: aiInstructions.trim(),
          existingQuestions,
        })
        flashcards = direct.flashcards
        modelUsed = direct.modelUsed
      } else {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(data?.error || `Error del generador (HTTP ${res.status})`)
        }
        flashcards = data.flashcards
        modelUsed = data.modelUsed || null
      }

      if (!Array.isArray(flashcards) || flashcards.length === 0) {
        throw new Error('Gemini no devolvió tarjetas válidas. Inténtalo de nuevo.')
      }

      // GUARDADO AUTOMÁTICO en el mazo del usuario (localStorage + Firestore)
      const { cards: savedCards, syncPromise } = addCards(flashcards)
      setAiGeneratedCards(savedCards)

      const syncRes = await syncPromise
      setAiSaveFeedback({
        count: savedCards.length,
        savedToCloud: Boolean(syncRes?.synced),
        reason: syncRes?.reason || null,
        error: syncRes?.error || null,
        modelUsed,
      })

      confetti({ particleCount: 55, spread: 55, origin: { y: 0.65 } })
    } catch (err) {
      setAiError(err?.message || 'Error al generar flashcards con IA.')
    } finally {
      setAiLoading(false)
    }
  }

  // Estudiar inmediatamente las tarjetas recién generadas
  const handleStudyGeneratedCards = () => {
    setIsAiModalOpen(false)
    setSelectedBlock('ia')
    setSelectedLevel('todos')
    setSelectedCategory('todas')
    setSelectedExerciseFilter('todos')
    setSelectedQueue('due')
    setViewMode('estudio')
    setCurrentIndex(0)
    setIsFlipped(false)
    setShowHint(false)
  }

  // Guardar tarjeta manual (y persistir automáticamente en Firestore)
  const handleSaveManualCard = (e) => {
    e.preventDefault()
    if (!manualCard.pregunta.trim() || !manualCard.respuesta.trim()) return
    addCard({
      ...manualCard,
      nivel: manualCard.bloque === 'rank02' ? Number(manualCard.nivel) : 0,
      origen: 'personalizada',
    })
    setIsCreateModalOpen(false)
    setManualCard({
      titulo: '',
      bloque: 'rank02',
      exerciseId: initialExerciseId || 'ft_strlen',
      nivel: 1,
      categoria: 'resolucion',
      pregunta: '',
      pista: '',
      codigoReto: '',
      respuesta: '',
      codigoSolucion: '',
      porQue: '',
      trampaMoulinette: '',
    })
  }

  // Opciones dinámicas para el filtro de tema/ejercicio según el bloque activo
  const topicFilterOptions = useMemo(() => {
    if (selectedBlock === 'libft') {
      return catalogoLibft.map((f) => ({ id: f.id, label: f.nombre }))
    }
    if (selectedBlock === 'fundamentos') {
      return FUNDAMENTOS_INDICE.map((l) => ({ id: l.id, label: `${l.modulo} · ${l.titulo}` }))
    }
    if (selectedBlock === 'herramientas') {
      return HERRAMIENTAS_LIST.map((h) => ({ id: h.id, label: h.titulo }))
    }
    return allExercises.map((ex) => ({ id: ex.id, label: `L${ex.nivel} · ${ex.nombre}` }))
  }, [selectedBlock])

  // Tarjetas filtradas en el Explorador
  const explorerCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allCards.filter((c) => {
      if (!matchesStructuralFilters(c)) return false
      if (!q) return true
      return (
        c.exerciseId?.toLowerCase().includes(q) ||
        c.titulo?.toLowerCase().includes(q) ||
        c.pregunta?.toLowerCase().includes(q) ||
        c.respuesta?.toLowerCase().includes(q) ||
        c.trampaMoulinette?.toLowerCase().includes(q)
      )
    })
  }, [allCards, matchesStructuralFilters, searchQuery])

  // Intervalos de vista previa para botones SM-2
  const currentIntervals = useMemo(() => {
    if (!currentCard) return { otra_vez: 'Ahora', dificil: '1d', bien: '1d', facil: '3d' }
    return getPreviewIntervals(progressMap[currentCard.id])
  }, [currentCard, progressMap])

  // Al cambiar el bloque del generador IA, elegir un ejercicio por defecto válido de ese bloque
  const handleAiBlockChange = (nextBlock) => {
    setAiBlock(nextBlock)
    if (nextBlock === 'rank02') {
      const def = initialExerciseId || 'ft_split'
      setAiExerciseId(def)
      const ex = allExercises.find((x) => x.id === def)
      setAiLevel(ex?.nivel || 4)
    } else if (nextBlock === 'libft') {
      setAiExerciseId(catalogoLibft[0]?.id || 'ft_memmove')
      setAiLevel(0)
    } else if (nextBlock === 'fundamentos') {
      setAiExerciseId(FUNDAMENTOS_INDICE[0]?.id || 'memory-pointers')
      setAiLevel(0)
    } else if (nextBlock === 'herramientas') {
      setAiExerciseId(HERRAMIENTAS_LIST[0]?.id || 'strings')
      setAiLevel(0)
    } else {
      setAiExerciseId('c_general')
      setAiLevel(0)
    }
  }

  return (
    <div className="space-y-5">
      {/* ─── ENCABEZADO Y ACCIONES PRINCIPALES ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-zinc-200 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-900 text-white">
              <Zap size={12} />
              Sistema Anki • SM-2
            </span>
            <span className="text-xs text-zinc-500 font-mono">
              {allCards.length} tarjetas ({BUILTIN_FLASHCARDS.length} base + {customCards.length} tuyas)
            </span>
            {user ? (
              <button
                type="button"
                onClick={() => syncWithCloud()}
                title={cloudSyncError || 'Sincronizar tarjetas y progreso con tu base de datos Firestore'}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                  cloudSyncStatus === 'error'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : cloudSyncStatus === 'syncing'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {cloudSyncStatus === 'syncing' ? (
                  <RefreshCw size={10} className="animate-spin" />
                ) : (
                  <Cloud size={11} />
                )}
                <span>
                  {cloudSyncStatus === 'syncing'
                    ? 'Sincronizando...'
                    : cloudSyncStatus === 'error'
                    ? 'Error nube · Reintentar'
                    : 'Base de datos conectada'}
                </span>
              </button>
            ) : (
              <span
                title="Inicia sesión en el encabezado superior para guardar tus tarjetas IA en la nube"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200"
              >
                <CloudOff size={10} />
                Guardado local
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            Flashcards Anki · Todo el Temario 42
          </h2>
          <p className="text-sm text-zinc-600">
            Rank 02 (56 ejercicios), Libft (43 funciones), Fundamentos de C (22 lecciones) y Herramientas + generación ilimitada con Gemini guardada en tu cuenta.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setAiError(null)
              setIsAiModalOpen(true)
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white transition-colors shadow-xs"
          >
            <Sparkles size={14} />
            Generar con IA
            {hasAnyGeminiKey && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" title="Gemini listo" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition-colors"
          >
            <Plus size={14} />
            Crear Flashcard
          </button>

          <div className="h-6 w-px bg-zinc-200 hidden sm:block" />

          {/* Toggle Modo Estudio / Explorador */}
          <div className="flex items-center p-0.5 bg-zinc-100 rounded-lg border border-zinc-200 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('estudio')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                viewMode === 'estudio' ? 'bg-white text-zinc-900 shadow-xs font-semibold' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Modo Estudio
            </button>
            <button
              type="button"
              onClick={() => setViewMode('explorador')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                viewMode === 'explorador' ? 'bg-white text-zinc-900 shadow-xs font-semibold' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Explorador ({allCards.length})
            </button>
          </div>
        </div>
      </div>

      {/* ─── BARRA DE ESTADÍSTICAS DEL MAZO ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => { setSelectedQueue('due'); setViewMode('estudio') }}
          className={`p-3.5 rounded-xl border transition-all text-left ${
            selectedQueue === 'due' && viewMode === 'estudio'
              ? 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-400/20'
              : 'bg-white border-zinc-200 hover:border-zinc-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-rose-700 font-semibold mb-1">
            <span>Para Hoy</span>
            <Clock size={14} />
          </div>
          <div className="text-2xl font-black text-rose-950 font-mono tracking-tight">{stats.due}</div>
          <p className="text-[11px] text-rose-700/80 mt-0.5">Pendientes de repasar</p>
        </button>

        <button
          type="button"
          onClick={() => { setSelectedQueue('new'); setViewMode('estudio') }}
          className={`p-3.5 rounded-xl border transition-all text-left ${
            selectedQueue === 'new' && viewMode === 'estudio'
              ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-400/20'
              : 'bg-white border-zinc-200 hover:border-zinc-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-blue-700 font-semibold mb-1">
            <span>Nuevas</span>
            <Sparkles size={14} />
          </div>
          <div className="text-2xl font-black text-blue-950 font-mono tracking-tight">{stats.new}</div>
          <p className="text-[11px] text-blue-700/80 mt-0.5">Aún no evaluadas</p>
        </button>

        <button
          type="button"
          onClick={() => { setSelectedQueue('all'); setViewMode('estudio') }}
          className={`p-3.5 rounded-xl border transition-all text-left ${
            selectedQueue === 'all' && viewMode === 'estudio'
              ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/20'
              : 'bg-white border-zinc-200 hover:border-zinc-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-amber-700 font-semibold mb-1">
            <span>En Aprendizaje</span>
            <Layers size={14} />
          </div>
          <div className="text-2xl font-black text-amber-950 font-mono tracking-tight">{stats.learning}</div>
          <p className="text-[11px] text-zinc-500 mt-0.5">En consolidación • Ver todas</p>
        </button>

        <div className="p-3.5 rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold mb-1">
            <span>Dominadas</span>
            <CheckCircle2 size={14} />
          </div>
          <div className="text-2xl font-black text-emerald-950 font-mono tracking-tight">{stats.mastered}</div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Intervalo ≥ 14 días</p>
        </div>
      </div>

      {/* ─── FILTROS POR MÓDULO / TEMARIO Y ENFOQUE ─── */}
      <div className="space-y-2.5 bg-zinc-50/80 p-3.5 rounded-xl border border-zinc-200">
        {/* Fila 1: Bloques del temario */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {FLASHCARD_BLOCKS.map((blk) => {
            const count = blockCounts[blk.id] ?? 0
            const active = selectedBlock === blk.id
            return (
              <button
                key={blk.id}
                type="button"
                onClick={() => {
                  setSelectedBlock(blk.id)
                  setSelectedLevel('todos')
                  setSelectedExerciseFilter('todos')
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-colors border ${
                  active
                    ? 'bg-zinc-900 text-white border-zinc-900 font-semibold'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                {blk.id === 'ia' && <Sparkles size={11} className={active ? 'text-purple-300' : 'text-purple-600'} />}
                <span>{blk.label}</span>
                <span className={`font-mono text-[10px] px-1 rounded ${active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-500'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Fila 2: Sub-filtros de Nivel, Tema/Ejercicio y Categoría */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200/70">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Nivel Rank 02 (visible cuando el bloque es 'todos' o 'rank02') */}
            {(selectedBlock === 'todos' || selectedBlock === 'rank02') && (
              <>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-zinc-500 font-medium mr-1">Nivel:</span>
                  {['todos', 1, 2, 3, 4].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setSelectedLevel(lvl)
                        if (lvl !== 'todos') setSelectedBlock('rank02')
                      }}
                      className={`px-2 py-1 rounded-md transition-colors ${
                        selectedLevel === lvl
                          ? 'bg-zinc-900 text-white font-semibold'
                          : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                      }`}
                    >
                      {lvl === 'todos' ? 'Todos' : `L${lvl}`}
                    </button>
                  ))}
                </div>
                <div className="h-4 w-px bg-zinc-300 hidden md:block" />
              </>
            )}

            {/* Selector de Tema / Ejercicio */}
            {selectedBlock !== 'ia' && (
              <>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-zinc-500 font-medium mr-1">
                    {selectedBlock === 'libft'
                      ? 'Función:'
                      : selectedBlock === 'fundamentos'
                      ? 'Lección:'
                      : selectedBlock === 'herramientas'
                      ? 'Herramienta:'
                      : 'Ejercicio:'}
                  </span>
                  <select
                    value={selectedExerciseFilter}
                    onChange={(e) => setSelectedExerciseFilter(e.target.value)}
                    className="bg-white border border-zinc-200 rounded-md px-2.5 py-1 text-xs text-zinc-800 font-medium font-mono focus:outline-hidden focus:ring-1 focus:ring-zinc-400 max-w-[190px] truncate"
                  >
                    <option value="todos">Todos ({topicFilterOptions.length})</option>
                    {topicFilterOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="h-4 w-px bg-zinc-300 hidden md:block" />
              </>
            )}

            {/* Selector de Categoría */}
            <div className="flex items-center gap-1 text-xs">
              <span className="text-zinc-500 font-medium mr-1">Enfoque:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-white border border-zinc-200 rounded-md px-2.5 py-1 text-xs text-zinc-800 font-medium focus:outline-hidden focus:ring-1 focus:ring-zinc-400"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {viewMode === 'estudio' && (
            <div className="text-xs text-zinc-500 font-medium">
              En cola actual:{' '}
              <span className="font-bold text-zinc-900 font-mono">{filteredStudyCards.length}</span>
            </div>
          )}
        </div>
      </div>

      {/* ─── VISTA 1: MODO ESTUDIO ANKI ─── */}
      {viewMode === 'estudio' && (
        <div>
          {!currentCard ? (
            <div className="bg-white rounded-2xl border border-zinc-200 p-10 sm:p-12 text-center max-w-lg mx-auto shadow-xs">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-4 border border-emerald-100">
                <CheckCircle2 size={30} />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 mb-1">
                {selectedBlock === 'ia' && blockCounts.ia === 0
                  ? 'Todavía no tienes tarjetas propias ni de IA'
                  : '¡Mazo al día para esta selección!'}
              </h3>
              <p className="text-sm text-zinc-600 mb-6">
                {selectedBlock === 'ia' && blockCounts.ia === 0
                  ? 'Genera tarjetas nuevas con tu Google Gemini API Key o crea una manual y quedarán guardadas en tu cuenta.'
                  : selectedQueue === 'due'
                  ? 'Has completado todas las tarjetas pendientes programadas para hoy según el algoritmo SM-2.'
                  : 'No hay tarjetas que coincidan con los filtros seleccionados.'}
              </p>
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                {selectedQueue !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedQueue('all')}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white transition-colors"
                  >
                    Repasar Todas ({allCards.length})
                  </button>
                )}
                {(selectedBlock !== 'todos' || selectedLevel !== 'todos' || selectedCategory !== 'todas' || selectedExerciseFilter !== 'todos') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBlock('todos')
                      setSelectedLevel('todos')
                      setSelectedCategory('todas')
                      setSelectedExerciseFilter('todos')
                      setSelectedQueue('due')
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition-colors"
                  >
                    Ver Todo el Temario
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5"
                >
                  <Sparkles size={13} />
                  Generar Nuevas con IA
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-4">
              {/* Barra de progreso de la sesión */}
              <div className="flex items-center justify-between text-xs text-zinc-500 font-medium px-1">
                <span>
                  Tarjeta <strong className="text-zinc-900 font-mono">{safeIndex + 1}</strong> de{' '}
                  <strong className="text-zinc-900 font-mono">{filteredStudyCards.length}</strong>
                </span>
                <div className="flex items-center gap-2">
                  {lastAgainNotice && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold">
                      Reagendada en esta sesión
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Sesión activa • {sessionCompletedCount} evaluadas
                  </span>
                </div>
              </div>

              {/* Contenedor de la Tarjeta Anki */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-md overflow-hidden transition-all">
                {/* Cabecera de la tarjeta */}
                <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-zinc-100 bg-zinc-50/50">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    {RANK02_IDS.has(currentCard.exerciseId) && (
                      <MnemonicAvatar exerciseId={currentCard.exerciseId} alt={currentCard.exerciseId} size="xs" />
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-900 text-white font-mono">
                      {currentCard.exerciseId}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-200 text-zinc-800">
                      {blockBadgeLabel(currentCard)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                      {categoryBadgeLabel(currentCard.categoria)}
                    </span>
                    {currentCard.origen === 'ia' && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-100 flex items-center gap-1">
                        <Sparkles size={10} /> IA
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-zinc-400 font-mono shrink-0">
                    {progressMap[currentCard.id]?.state === 'dominada' ? (
                      <span className="text-emerald-600 font-semibold">● Dominada</span>
                    ) : progressMap[currentCard.id]?.state === 'aprendizaje' ? (
                      <span className="text-rose-600 font-semibold">● Reaprendiendo</span>
                    ) : progressMap[currentCard.id]?.state === 'repaso' ? (
                      <span className="text-blue-600 font-semibold">● Repaso</span>
                    ) : (
                      <span className="text-zinc-500">● Nueva</span>
                    )}
                  </div>
                </div>

                {/* ─── ANVERSO: PREGUNTA Y RETO ─── */}
                <div className="p-4 sm:p-8 space-y-4 sm:space-y-5">
                  {RANK02_IDS.has(currentCard.exerciseId) && personaDe(currentCard.exerciseId)?.regla && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-mono text-zinc-600">
                      <Zap size={11} className="text-amber-500 shrink-0" />
                      <span>{personaDe(currentCard.exerciseId).regla}</span>
                    </div>
                  )}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                      {currentCard.titulo || 'Pregunta de Examen'}
                    </h3>
                    <p className="text-lg sm:text-xl font-bold text-zinc-900 leading-snug">
                      {currentCard.pregunta}
                    </p>
                  </div>

                  {/* Snippet reto si existe */}
                  {currentCard.codigoReto && (
                    <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-800 font-mono text-xs text-zinc-200 overflow-x-auto">
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-2 pb-1 border-b border-zinc-800">
                        <span className="flex items-center gap-1">
                          <Code2 size={12} /> Código a analizar
                        </span>
                        <span>C99</span>
                      </div>
                      <pre className="leading-relaxed">{currentCard.codigoReto}</pre>
                    </div>
                  )}

                  {/* Pista desplegable */}
                  {currentCard.pista && (
                    <div>
                      {!showHint ? (
                        <button
                          type="button"
                          onClick={() => setShowHint(true)}
                          className="inline-flex items-center gap-1.5 text-xs text-amber-600 hover:text-amber-700 font-medium hover:underline"
                        >
                          <Lightbulb size={13} />
                          ¿Necesitas una pista?
                        </button>
                      ) : (
                        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                          <Lightbulb size={14} className="text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-semibold">Pista mental: </strong>
                            {currentCard.pista}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ─── REVERSO: RESPUESTA, CÓDIGO Y TRAMPA ─── */}
                  <AnimatePresence>
                    {isFlipped && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="pt-6 border-t border-zinc-200 space-y-5 overflow-hidden"
                      >
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 size={13} />
                            Lógica de Resolución & Paso a Paso
                          </h4>
                          <p className="text-sm text-zinc-800 leading-relaxed bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100">
                            {currentCard.respuesta}
                          </p>
                        </div>

                        {currentCard.codigoSolucion && (
                          <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-800 font-mono text-xs text-zinc-200 overflow-x-auto relative">
                            <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2 pb-1.5 border-b border-zinc-800">
                              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                                <Code2 size={12} /> Solución Canónica 42
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(currentCard.codigoSolucion)}
                                className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                              >
                                {copiedCode ? (
                                  <>
                                    <Check size={12} className="text-emerald-400" />
                                    <span className="text-emerald-400">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="leading-relaxed text-emerald-300 font-medium">{currentCard.codigoSolucion}</pre>
                          </div>
                        )}

                        {currentCard.porQue && (
                          <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700">
                            <span className="font-semibold text-zinc-900">¿Por qué funciona así?: </span>
                            {currentCard.porQue}
                          </div>
                        )}

                        {currentCard.trampaMoulinette && (
                          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-950 flex items-start gap-2.5">
                            <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="font-bold text-rose-900 uppercase tracking-wide block mb-0.5">
                                Trampa Mortal de Moulinette (Causa de 0)
                              </strong>
                              <span>{currentCard.trampaMoulinette}</span>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ─── BARRA DE ACCIONES ANKI (CALIFICACIONES) ─── */}
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-zinc-50 border-t border-zinc-200">
                  {!isFlipped ? (
                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.98] text-white font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2"
                    >
                      <Eye size={16} />
                      Mostrar Respuesta
                      <span className="hidden sm:inline text-xs text-zinc-400 font-normal font-mono ml-2">[Espacio]</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-[11px] text-zinc-500 text-center font-medium">
                        ¿Cómo te ha ido? Elige para programar la próxima repetición:
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          type="button"
                          onClick={() => handleRate('otra_vez')}
                          className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 active:scale-[0.97] text-rose-800 transition-all"
                        >
                          <span className="text-xs font-bold flex items-center gap-1">
                            <RotateCcw size={12} /> Otra vez
                          </span>
                          <span className="text-[10px] text-rose-600 font-mono mt-0.5">
                            {currentIntervals.otra_vez} [1]
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRate('dificil')}
                          className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 active:scale-[0.97] text-amber-800 transition-all"
                        >
                          <span className="text-xs font-bold">Difícil</span>
                          <span className="text-[10px] text-amber-600 font-mono mt-0.5">
                            {currentIntervals.dificil} [2]
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRate('bien')}
                          className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 active:scale-[0.97] text-blue-800 transition-all"
                        >
                          <span className="text-xs font-bold">Bien</span>
                          <span className="text-[10px] text-blue-600 font-mono mt-0.5">
                            {currentIntervals.bien} [3]
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRate('facil')}
                          className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 active:scale-[0.97] text-emerald-800 transition-all"
                        >
                          <span className="text-xs font-bold">Fácil</span>
                          <span className="text-[10px] text-emerald-600 font-mono mt-0.5">
                            {currentIntervals.facil} [4]
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Navegación rápida */}
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false)
                    setShowHint(false)
                    setCurrentIndex(safeIndex > 0 ? safeIndex - 1 : filteredStudyCards.length - 1)
                  }}
                  className="text-xs text-zinc-500 hover:text-zinc-800 font-medium"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false)
                    setShowHint(false)
                    setCurrentIndex(safeIndex < filteredStudyCards.length - 1 ? safeIndex + 1 : 0)
                  }}
                  className="text-xs text-zinc-500 hover:text-zinc-800 font-medium"
                >
                  Saltar a la siguiente →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── VISTA 2: EXPLORADOR DEL MAZO Y BÚSQUEDA ─── */}
      {viewMode === 'explorador' && (
        <div className="bg-white rounded-xl border border-zinc-200 shadow-xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Buscar por ejercicio, función Libft, concepto, código o trampa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-hidden focus:ring-1 focus:ring-zinc-400"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-mono">
                {explorerCards.length} resultados
              </span>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('¿Deseas reiniciar el progreso de repetición espaciada de todo el mazo? (Tus tarjetas IA y manuales se conservan)')) {
                    resetDeckProgress()
                    setRequeuedOrder([])
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-zinc-500 hover:text-rose-600 hover:bg-rose-50 border border-zinc-200 transition-colors"
              >
                <RotateCcw size={13} />
                Reiniciar Progreso
              </button>
            </div>
          </div>

          {/* Listado de tarjetas */}
          <div className="divide-y divide-zinc-100 max-h-[600px] overflow-y-auto pr-1">
            {explorerCards.length === 0 ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                No se encontraron flashcards con los filtros actuales.
              </div>
            ) : (
              explorerCards.map((card) => {
                const prog = progressMap[card.id]
                return (
                  <div
                    key={card.id}
                    className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-zinc-50/60 p-2 rounded-lg transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold font-mono text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded">
                          {card.exerciseId}
                        </span>
                        <span className="text-[11px] text-zinc-500 font-medium">
                          {blockBadgeLabel(card)}
                        </span>
                        <span className="text-[11px] text-zinc-400">•</span>
                        <span className="text-xs font-semibold text-zinc-700 truncate">{card.titulo}</span>
                        {card.origen === 'ia' && (
                          <span className="text-[10px] bg-purple-50 text-purple-700 font-semibold px-1.5 py-0.5 rounded border border-purple-200">
                            IA
                          </span>
                        )}
                        {card.origen === 'personalizada' && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-1.5 py-0.5 rounded border border-emerald-200">
                            Propia
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-800 line-clamp-2">{card.pregunta}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right text-xs mr-1">
                        <div className="font-semibold text-zinc-800">
                          {prog?.state === 'dominada' ? (
                            <span className="text-emerald-600">Dominada</span>
                          ) : prog?.state === 'aprendizaje' ? (
                            <span className="text-rose-600">Reaprendiendo</span>
                          ) : prog?.state === 'repaso' ? (
                            <span className="text-blue-600">En Repaso</span>
                          ) : (
                            <span className="text-zinc-400">Nueva</span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 font-mono">
                          Int: {prog?.intervaloDias || 0}d • EF: {prog?.factorFacilidad || 2.5}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const idxDue = filteredStudyCards.findIndex((c) => c.id === card.id)
                          if (idxDue !== -1) {
                            setCurrentIndex(idxDue)
                          } else {
                            // Si la tarjeta no estaba en la cola 'due'/'new', cambiar a 'all' y posicionarla
                            setSelectedQueue('all')
                            const allFiltered = allCards.filter(matchesStructuralFilters)
                            const idxAll = allFiltered.findIndex((c) => c.id === card.id)
                            setCurrentIndex(idxAll >= 0 ? idxAll : 0)
                          }
                          setViewMode('estudio')
                          setIsFlipped(false)
                          setShowHint(false)
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition-colors"
                      >
                        Estudiar
                      </button>

                      {prog && (
                        <button
                          type="button"
                          onClick={() => resetCardProgress(card.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          title="Reiniciar progreso de esta tarjeta"
                        >
                          <RotateCcw size={14} />
                        </button>
                      )}

                      {card.origen !== 'predefinida' && (
                        <button
                          type="button"
                          onClick={() => deleteCard(card.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Eliminar tarjeta de tu mazo y base de datos"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL: GENERADOR DE FLASHCARDS CON IA (GOOGLE GEMINI) ─── */}
      <AnimatePresence>
        {isAiModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900">Generar Flashcards con Google Gemini</h3>
                    <p className="text-xs text-zinc-500">
                      Se guardan automáticamente en tu mazo {user ? 'y en tu base de datos en la nube' : 'local'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                >
                  <X size={18} />
                </button>
              </div>

              {/* ── BLOQUE DE API KEY DE GOOGLE GEMINI ── */}
              <div
                className={`p-3.5 rounded-xl border space-y-2.5 ${
                  hasAnyGeminiKey
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-amber-50/60 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                    <KeyRound size={14} className={hasAnyGeminiKey ? 'text-emerald-600' : 'text-amber-600'} />
                    <span>
                      {geminiApiKey?.trim()
                        ? 'Google Gemini API Key configurada'
                        : serverHasKey
                        ? 'Gemini conectado desde el servidor'
                        : 'Configura tu Google Gemini API Key'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {apiKeySavedToast && (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <Check size={12} /> Guardada
                      </span>
                    )}
                    {hasAnyGeminiKey && !apiKeyEditing && (
                      <button
                        type="button"
                        onClick={() => setApiKeyEditing(true)}
                        className="text-[11px] font-semibold text-blue-700 hover:underline"
                      >
                        {geminiApiKey?.trim() ? 'Cambiar clave' : 'Usar mi clave'}
                      </button>
                    )}
                  </div>
                </div>

                {(!hasAnyGeminiKey || apiKeyEditing) && (
                  <div className="space-y-2">
                    <p className="text-[11px] text-zinc-600 leading-relaxed">
                      Pega tu clave de Google AI Studio (se guarda solo en tu navegador y se comparte con el Profesor IA).{' '}
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-blue-700 font-semibold hover:underline"
                      >
                        Conseguir API Key gratis <ExternalLink size={10} />
                      </a>
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={apiKeyDraft}
                        onChange={(e) => setApiKeyDraft(e.target.value)}
                        placeholder="AIzaSy..."
                        autoComplete="off"
                        className="flex-1 bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 font-mono text-xs text-zinc-900 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleSaveApiKey}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold shrink-0"
                      >
                        Guardar clave
                      </button>
                      {geminiApiKey?.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            setGeminiApiKey('')
                            setApiKeyDraft('')
                            setApiKeyEditing(false)
                          }}
                          className="px-2 py-1.5 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-100 shrink-0"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* ── PARÁMETROS DE GENERACIÓN ── */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Bloque del Temario
                    </label>
                    <select
                      value={aiBlock}
                      onChange={(e) => handleAiBlockChange(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-medium"
                    >
                      <option value="rank02">Exam Rank 02 (56 ejercicios)</option>
                      <option value="libft">Libft (43 funciones)</option>
                      <option value="fundamentos">Fundamentos de C (22 lecciones)</option>
                      <option value="herramientas">Herramientas Universales (7)</option>
                      <option value="general">Tema personalizado de C</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      {aiBlock === 'general' ? 'Tema personalizado' : 'Ejercicio / Lección'}
                    </label>
                    {aiBlock === 'general' ? (
                      <input
                        type="text"
                        value={aiCustomTopic}
                        onChange={(e) => setAiCustomTopic(e.target.value)}
                        placeholder="ej: punteros dobles, valgrind, bitmasks..."
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                      />
                    ) : aiBlock === 'rank02' ? (
                      <select
                        value={aiExerciseId}
                        onChange={(e) => {
                          setAiExerciseId(e.target.value)
                          const ex = allExercises.find((x) => x.id === e.target.value)
                          if (ex?.nivel) setAiLevel(ex.nivel)
                        }}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-mono font-medium"
                      >
                        {[1, 2, 3, 4].map((lvl) => (
                          <optgroup key={lvl} label={`Nivel ${lvl} (${(catalogoPorNivel[lvl] || []).length})`}>
                            {(catalogoPorNivel[lvl] || []).map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {ex.nombre}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    ) : aiBlock === 'libft' ? (
                      <select
                        value={aiExerciseId}
                        onChange={(e) => setAiExerciseId(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-mono font-medium"
                      >
                        {LIBFT_PARTES.map((parte) => (
                          <optgroup key={parte.id} label={parte.titulo}>
                            {(libftPorParte[parte.id] || []).map((fn) => (
                              <option key={fn.id} value={fn.id}>
                                {fn.nombre}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    ) : aiBlock === 'fundamentos' ? (
                      <select
                        value={aiExerciseId}
                        onChange={(e) => setAiExerciseId(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-medium"
                      >
                        {FUNDAMENTOS_INDICE.map((les) => (
                          <option key={les.id} value={les.id}>
                            {les.modulo} · {les.titulo}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        value={aiExerciseId}
                        onChange={(e) => setAiExerciseId(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-medium"
                      >
                        {HERRAMIENTAS_LIST.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.titulo}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Enfoque Didáctico</label>
                    <select
                      value={aiCategory}
                      onChange={(e) => setAiCategory(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-medium"
                    >
                      <option value="general">Equilibrado / Variado</option>
                      <option value="resolucion">Lógica de Resolución</option>
                      <option value="sintaxis">Sintaxis C y Punteros</option>
                      <option value="memoria_punteros">Memoria y Malloc</option>
                      <option value="casos_limite">Casos Límite / Moulinette</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Cantidad de Tarjetas</label>
                    <select
                      value={aiCount}
                      onChange={(e) => setAiCount(Number(e.target.value))}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 font-medium"
                    >
                      <option value={3}>3 tarjetas nuevas</option>
                      <option value={5}>5 tarjetas nuevas</option>
                      <option value={8}>8 tarjetas nuevas</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Enfoque adicional (opcional)
                  </label>
                  <input
                    type="text"
                    value={aiInstructions}
                    onChange={(e) => setAiInstructions(e.target.value)}
                    placeholder="ej: Preguntas difíciles con casos NULL, overflow y trampas de Valgrind"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleGenerateAiCards}
                  disabled={aiLoading}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                >
                  {aiLoading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Generando con Gemini y guardando en tu mazo...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Generar y Guardar en mi Base de Datos
                    </>
                  )}
                </button>

                {aiError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5 text-rose-600" />
                    <span>{aiError}</span>
                  </div>
                )}

                {/* Confirmación de guardado + Preview de tarjetas ya persistidas */}
                {aiSaveFeedback && aiGeneratedCards.length > 0 && (
                  <div className="space-y-3 pt-3 border-t border-zinc-200">
                    <div
                      className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                        aiSaveFeedback.savedToCloud
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-blue-50 border-blue-200 text-blue-900'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Database size={15} className="shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">
                            {aiSaveFeedback.count} flashcards nuevas guardadas en tu mazo
                            {aiSaveFeedback.savedToCloud ? ' y sincronizadas en Firestore' : ' (guardado local)'}
                          </div>
                          <div className="text-[11px] opacity-85 mt-0.5">
                            {aiSaveFeedback.savedToCloud
                              ? `Disponibles siempre desde tu cuenta${aiSaveFeedback.modelUsed ? ` · Modelo: ${aiSaveFeedback.modelUsed}` : ''}.`
                              : aiSaveFeedback.error
                              ? `Aviso de nube: ${aiSaveFeedback.error}. Quedaron guardadas localmente.`
                              : 'Inicia sesión con tu cuenta en el menú superior para sincronizarlas en Firestore en todos tus dispositivos.'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleStudyGeneratedCards}
                        className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-semibold shrink-0"
                      >
                        Estudiar ahora
                      </button>
                    </div>

                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {aiGeneratedCards.map((card) => (
                        <div key={card.id} className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-bold text-zinc-900">{card.titulo}</div>
                            <button
                              type="button"
                              onClick={() => {
                                deleteCard(card.id)
                                setAiGeneratedCards((prev) => prev.filter((c) => c.id !== card.id))
                              }}
                              title="Descartar esta tarjeta"
                              className="text-zinc-400 hover:text-rose-600 p-0.5"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <div className="text-zinc-700 font-medium">{card.pregunta}</div>
                          <div className="text-emerald-700 text-[11px] pt-1">{card.respuesta}</div>
                          {card.codigoSolucion && (
                            <pre className="p-2 bg-zinc-900 text-emerald-300 rounded font-mono text-[10px] overflow-x-auto mt-1">
                              {card.codigoSolucion}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: CREAR FLASHCARD MANUAL ─── */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h3 className="font-bold text-zinc-900">Crear Flashcard Manual</h3>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveManualCard} className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Bloque</label>
                    <select
                      value={manualCard.bloque}
                      onChange={(e) => setManualCard({ ...manualCard, bloque: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                    >
                      <option value="rank02">Rank 02</option>
                      <option value="libft">Libft</option>
                      <option value="fundamentos">Fundamentos</option>
                      <option value="herramientas">Herramientas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Tema / ID</label>
                    <input
                      type="text"
                      value={manualCard.exerciseId}
                      onChange={(e) => setManualCard({ ...manualCard, exerciseId: e.target.value })}
                      placeholder="ej: ft_split"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Nivel (Rank 02)</label>
                    <select
                      value={manualCard.nivel}
                      onChange={(e) => setManualCard({ ...manualCard, nivel: Number(e.target.value) })}
                      disabled={manualCard.bloque !== 'rank02'}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800 disabled:opacity-50"
                    >
                      <option value={1}>Nivel 1</option>
                      <option value={2}>Nivel 2</option>
                      <option value={3}>Nivel 3</option>
                      <option value={4}>Nivel 4</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Título de la Tarjeta</label>
                  <input
                    type="text"
                    value={manualCard.titulo}
                    onChange={(e) => setManualCard({ ...manualCard, titulo: e.target.value })}
                    placeholder="ej: Gestión de puntero NULL en ft_split"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Pregunta Técnica</label>
                  <textarea
                    rows={2}
                    value={manualCard.pregunta}
                    onChange={(e) => setManualCard({ ...manualCard, pregunta: e.target.value })}
                    placeholder="¿Por qué se debe poner res[words] = NULL al final?"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Respuesta / Paso a Paso</label>
                  <textarea
                    rows={2}
                    value={manualCard.respuesta}
                    onChange={(e) => setManualCard({ ...manualCard, respuesta: e.target.value })}
                    placeholder="Explicación clara y concisa de la solución..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Código C de Solución (Opcional)</label>
                  <textarea
                    rows={2}
                    value={manualCard.codigoSolucion}
                    onChange={(e) => setManualCard({ ...manualCard, codigoSolucion: e.target.value })}
                    placeholder="char **res = malloc(...);"
                    className="w-full bg-zinc-950 text-emerald-300 font-mono border border-zinc-800 rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Trampa de Moulinette (Opcional)</label>
                  <input
                    type="text"
                    value={manualCard.trampaMoulinette}
                    onChange={(e) => setManualCard({ ...manualCard, trampaMoulinette: e.target.value })}
                    placeholder="No verificar si malloc devuelve NULL..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs text-zinc-800"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white shadow-xs"
                  >
                    Guardar Tarjeta
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
