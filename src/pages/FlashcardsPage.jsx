import AnkiFlashcardStudio from '@/components/flashcards/AnkiFlashcardStudio'
import GuidedTour, { FLASHCARDS_TOUR_STEPS } from '@/components/common/GuidedTour'

export default function FlashcardsPage() {
  return (
    <div className="px-3 py-4 sm:p-6 md:p-8 max-w-7xl mx-auto min-h-screen space-y-5">
      <GuidedTour
        tourId="flashcards"
        title="Tour guiado · Flashcards Anki"
        steps={FLASHCARDS_TOUR_STEPS}
      />
      <AnkiFlashcardStudio />
    </div>
  )
}
