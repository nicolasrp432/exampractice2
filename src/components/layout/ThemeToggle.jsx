import { useCallback, useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const KEY = '42prep:theme'

/** Lee el tema que ya fijó el script en línea de index.html. */
function current() {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(current)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'dark' ? '#0f1012' : '#f7f4ee'
    try { localStorage.setItem(KEY, theme) } catch { /* modo privado */ }
  }, [theme])

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  return (
    <button
      onClick={toggle}
      className={`rounded-lg border border-line px-2 py-1.5 text-ink-soft transition-colors hover:bg-sunk ${className}`}
      title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
    >
      {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
    </button>
  )
}
