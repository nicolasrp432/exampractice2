import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getLesson } from '@/data/lessons'
import LessonView from '@/components/lesson/LessonView'
import ThemeToggle from '@/components/layout/ThemeToggle'

export default function LessonPage() {
  const { id } = useParams()
  const lesson = getLesson(id)

  if (!lesson) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-center text-sm text-ink-soft">
        No hay lección visual para <code className="font-mono">{id}</code> todavía.
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-5 py-3">
          <Link
            to={`/practicar/${id}`}
            className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:bg-sunk"
          >
            <ArrowLeft size={13} /> Practicar
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-mono text-[15px] font-bold">{lesson.titulo}</h1>
            <p className="truncate text-[12px] text-ink-soft">{lesson.idea}</p>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-[1240px] px-5 py-5">
        <LessonView lesson={lesson} />
      </main>
    </div>
  )
}
