import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Home from '@/pages/Home'

// Cada página en su propio trozo: abrir la portada ya no descarga el editor,
// el simulador de examen ni el palacio de memoria.
const ExerciseList = lazy(() => import('@/pages/ExerciseList'))
const ExerciseDetail = lazy(() => import('@/pages/ExerciseDetail'))
const PracticeMode = lazy(() => import('@/pages/PracticeMode'))
const ExamSimulator = lazy(() => import('@/pages/ExamSimulator'))
const Tools = lazy(() => import('@/pages/Tools'))
const Fundamentos = lazy(() => import('@/pages/Fundamentos'))
const ProgressPage = lazy(() => import('@/pages/ProgressPage'))
const MemoryPalace = lazy(() => import('@/pages/MemoryPalace'))
const FlashcardsPage = lazy(() => import('@/pages/FlashcardsPage'))
const LibftHub = lazy(() => import('@/pages/LibftHub'))
const LibftDetail = lazy(() => import('@/pages/LibftDetail'))

import { observarSesion } from '@/utils/sesion'
import { useProgressStore } from '@/store/progressStore'
import { useFlashcardStore } from '@/store/flashcardStore'

function Cargando() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
    </div>
  )
}

export default function App() {
  const setUser = useProgressStore(s => s.setUser)
  const syncWithCloud = useProgressStore(s => s.syncWithCloud)

  useEffect(() => {
    // No se pide `onAuthStateChanged` aquí: esa función vive dentro de los
    // 674 KB del SDK y pedirla obligaba a descargarlos en la portada, también
    // para quien nunca inicia sesión. Ver utils/sesion.js.
    const unsubscribe = observarSesion((user) => {
      if (user) {
        setUser(user)
        syncWithCloud()
        useFlashcardStore.getState().syncWithCloud()
      } else {
        setUser(null)
      }
    })
    return () => unsubscribe()
  }, [setUser, syncWithCloud])
  return (
    <Suspense fallback={<Cargando />}>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/ejercicios/:nivel" element={<ExerciseList />} />
        <Route path="/ejercicio/:id" element={<ExerciseDetail />} />
        <Route path="/herramientas" element={<Tools />} />
        <Route path="/fundamentos" element={<Fundamentos />} />
        <Route path="/progreso" element={<ProgressPage />} />
        <Route path="/palacio" element={<MemoryPalace />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/libft" element={<LibftHub />} />
        <Route path="/libft/:id" element={<LibftDetail />} />
      </Route>

      {/* Examen y práctica sin sidebar (modo concentración) */}
      <Route path="/practicar/:id" element={<PracticeMode />} />
      <Route path="/examen" element={<ExamSimulator />} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  )
}
