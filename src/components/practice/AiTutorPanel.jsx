import { useMemo } from 'react'
import TutorChatCore from '@/components/chat/TutorChatCore'

export default function AiTutorPanel({ exercise, getCurrentCode, tests = [] }) {
  const activeContext = useMemo(() => {
    if (!exercise) return { kind: 'platform', label: 'Modo Práctica' }
    return { kind: 'rank02', ...exercise }
  }, [exercise])

  const testSummary = useMemo(() => {
    if (!Array.isArray(tests) || tests.length === 0) return ''
    const passed = tests.filter((t) => t.status === 'passed').length
    const failed = tests.filter((t) => t.status === 'failed').length
    if (passed === 0 && failed === 0) return ''
    return `${passed}/${tests.length} tests pasando (${failed} fallando)`
  }, [tests])

  return (
    <div className="h-full overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
      <TutorChatCore
        storageKey={`42prep-tutor-${exercise?.id || 'practice'}`}
        context={activeContext}
        getCurrentCode={getCurrentCode}
        testSummary={testSummary}
        allowContextPicker={false}
        compact
      />
    </div>
  )
}
