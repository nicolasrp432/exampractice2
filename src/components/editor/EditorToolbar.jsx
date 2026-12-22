// src/components/editor/EditorToolbar.jsx
import { useState, useRef, useEffect } from 'react'
import {
  Terminal,
  Settings2,
  Copy,
  Check,
  RotateCcw,
  AlignLeft,
  FileCode,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import clsx from 'clsx'
import { THEME_LIST } from './editorThemes'

export default function EditorToolbar({
  filename = 'solution.c',
  theme = 'vs-dark',
  onThemeChange,
  fontSize = 13,
  onFontSizeChange,
  insertSpaces = false,
  onInsertSpacesChange,
  minimap = false,
  onMinimapToggle,
  wordWrap = 'off',
  onWordWrapToggle,
  lineNumbers = 'on',
  onLineNumbersToggle,
  onFormatCode,
  onResetCode,
  onCopyCode,
  isTerminalOpen = false,
  onToggleTerminal,
  isFullscreen = false,
  onToggleFullscreen,
  hasUnsavedChanges = false,
}) {
  const [copied, setCopied] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const settingsRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setShowSettings(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleCopy = () => {
    if (onCopyCode) onCopyCode()
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex items-center justify-between px-3 py-1.5 bg-[#18181b] border-b border-zinc-800 text-xs text-zinc-300 select-none gap-2">
      {/* Izquierda: Pestaña de archivo limpia */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-800/80 border border-zinc-700/50 font-mono text-zinc-100 truncate">
          <FileCode size={13} className="text-blue-400 shrink-0" />
          <span className="font-semibold truncate">{filename}</span>
          {hasUnsavedChanges && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" title="Cambios sin guardar" />
          )}
        </div>
        <span className="hidden sm:inline font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
          C99
        </span>
      </div>

      {/* Derecha: Solo lo esencial (Terminal, Ajustes agrupados, Pantalla completa) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTerminal}
          className={clsx(
            'flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors',
            isTerminalOpen
              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
              : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 border-zinc-700/50'
          )}
          title="Mostrar u ocultar terminal (Ctrl+`)"
        >
          <Terminal size={13} className={isTerminalOpen ? 'text-emerald-400' : 'text-zinc-400'} />
          <span>Terminal</span>
          <span className="text-[10px] font-mono text-zinc-500 hidden md:inline">Ctrl+`</span>
        </button>

        {/* Menú unificado de ajustes y acciones del editor */}
        <div className="relative" ref={settingsRef}>
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className={clsx(
              'p-1.5 rounded-md border transition-colors',
              showSettings
                ? 'bg-zinc-800 text-zinc-100 border-zinc-700'
                : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70'
            )}
            title="Ajustes del editor y acciones"
            aria-label="Ajustes del editor"
          >
            <Settings2 size={14} />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-full mt-1.5 w-64 rounded-xl bg-zinc-900 border border-zinc-700/80 shadow-2xl z-50 p-3 text-xs space-y-3">
              <div className="font-semibold text-zinc-200 border-b border-zinc-800 pb-1.5">
                Editor
              </div>

              {/* Tema */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Tema</span>
                <select
                  value={theme}
                  onChange={(e) => onThemeChange && onThemeChange(e.target.value)}
                  className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-zinc-200 text-[11px] max-w-[140px] cursor-pointer focus:outline-none"
                >
                  {THEME_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tamaño de Fuente */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Fuente</span>
                <select
                  value={fontSize}
                  onChange={(e) => onFontSizeChange && onFontSizeChange(Number(e.target.value))}
                  className="bg-zinc-800 border border-zinc-700 rounded px-2 py-0.5 text-zinc-200 text-[11px] cursor-pointer focus:outline-none"
                >
                  {[12, 13, 14, 15, 16, 18].map((size) => (
                    <option key={size} value={size}>
                      {size}px
                    </option>
                  ))}
                </select>
              </div>

              {/* Sangría Norma 42 */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-zinc-400 block">Sangría</span>
                  <span className="text-[10px] text-zinc-500">Norma 42 usa tabulador</span>
                </div>
                <button
                  type="button"
                  onClick={() => onInsertSpacesChange && onInsertSpacesChange(!insertSpaces)}
                  className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-[11px] font-mono hover:bg-zinc-700 text-zinc-200"
                >
                  {insertSpaces ? '4 espacios' : 'Tabs (\\t)'}
                </button>
              </div>

              {/* Ajuste de Línea */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Ajuste de línea</span>
                <button
                  type="button"
                  onClick={onWordWrapToggle}
                  className={clsx(
                    'px-2 py-0.5 rounded text-[11px] font-medium border',
                    wordWrap === 'on' ? 'bg-blue-600 text-white border-blue-500' : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  )}
                >
                  {wordWrap === 'on' ? 'Sí' : 'No'}
                </button>
              </div>

              {/* Minimapa */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Minimapa</span>
                <button
                  type="button"
                  onClick={onMinimapToggle}
                  className={clsx(
                    'px-2 py-0.5 rounded text-[11px] font-medium border',
                    minimap ? 'bg-blue-600 text-white border-blue-500' : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  )}
                >
                  {minimap ? 'Sí' : 'No'}
                </button>
              </div>

              {/* Números de Línea */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Números de línea</span>
                <button
                  type="button"
                  onClick={onLineNumbersToggle}
                  className={clsx(
                    'px-2 py-0.5 rounded text-[11px] font-medium border',
                    lineNumbers === 'on' ? 'bg-blue-600 text-white border-blue-500' : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  )}
                >
                  {lineNumbers === 'on' ? 'Sí' : 'No'}
                </button>
              </div>

              {/* Acciones rápidas */}
              <div className="border-t border-zinc-800 pt-2.5 space-y-1">
                {onFormatCode && (
                  <button
                    type="button"
                    onClick={() => {
                      onFormatCode()
                      setShowSettings(false)
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-zinc-300 hover:bg-zinc-800 transition-colors"
                  >
                    <AlignLeft size={13} className="text-zinc-400" />
                    <span>Formatear código</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} className="text-zinc-400" />}
                  <span>{copied ? 'Copiado al portapapeles' : 'Copiar código'}</span>
                </button>
                {onResetCode && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetCode()
                      setShowSettings(false)
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-red-400 hover:bg-red-950/40 transition-colors"
                  >
                    <RotateCcw size={13} />
                    <span>Restaurar plantilla inicial</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pantalla Completa */}
        {onToggleFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors hidden sm:block"
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        )}
      </div>
    </div>
  )
}
