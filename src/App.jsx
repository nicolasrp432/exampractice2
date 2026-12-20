import { useEffect, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Home from '@/pages/Home'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import { lazyWithRetry } from '@/utils/lazyWithRetry'

// Cada página en su propio trozo, con reintento automático si un despliegue
// deja obsoleto el hash del chunk (evita pantallas en blanco).
const ExerciseList = lazyWithRetry(() => import('@/pages/ExerciseList'))
const ExerciseDetail = lazyWithRetry(() => import('@/pages/ExerciseDetail'))
const PracticeMode = lazyWithRetry(() => import('@/pages/PracticeMode'))
const ExamSimulator = lazyWithRetry(() => import('@/pages/ExamSimulator'))
const Tools = lazyWithRetry(() => import('@/pages/Tools'))
const Fundamentos = lazyWithRetry(() => import('@/pages/Fundamentos'))
const ProgressPage = lazyWithRetry(() => import('@/pages/ProgressPage'))
const MemoryPalace = lazyWithRetry(() => import('@/pages/MemoryPalace'))
const FlashcardsPage = lazyWithRetry(() => import('@/pages/FlashcardsPage'))
const LibftHub = lazyWithRetry(() => import('@/pages/LibftHub'))
const LibftDetail = lazyWithRetry(() => import('@/pages/LibftDetail'))

import { observarSesion } from '@/utils/sesion'
import { useProgressStore } from '@/store/progressStore'
import { useFlashcardStore } from '@/store/flashcardStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'

function Cargando() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const setUser = useProgressStore(s => s.setUser)
  const syncWithCloud = useProgressStore(s => s.syncWithCloud)

  useEffect(() => {
    const unsubscribe = observarSesion((user) => {
      if (user) {
        setUser(user)
        syncWithCloud()
        useFlashcardStore.getState().syncWithCloud()
        useLibftStore.getState().syncWithCloud()
        useFundamentosStore.getState().syncWithCloud()
      } else {
        setUser(null)
      }
    })
    return () => unsubscribe()
  }, [setUser, syncWithCloud])

  return (
    <ErrorBoundary resetKey={location.pathname} onReset={() => navigate('/')}>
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
    </ErrorBoundary>
  )
}
