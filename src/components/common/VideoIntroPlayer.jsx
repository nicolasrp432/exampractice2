import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlayCircle,
  Video,
  ChevronDown,
  ChevronUp,
  Link2,
  Trash2,
  Check,
  Gauge,
} from 'lucide-react'
import clsx from 'clsx'
import {
  getSavedCustomVideo,
  resolveVideoSource,
  saveCustomVideo,
  suggestedVideoPath,
} from '@/data/videos'

const CATEGORY_LABEL = {
  ejercicios: 'Explicación del ejercicio',
  fundamentos: 'Video del fundamento',
  herramientas: 'Video de la herramienta',
  libft: 'Explicación de Libft',
}

const SPEEDS = [1, 1.25, 1.5, 2]

export default function VideoIntroPlayer({
  category = 'ejercicios',
  itemId,
  title = '',
  subtitle = '',
  className = '',
}) {
  const [customUrl, setCustomUrl] = useState(() => getSavedCustomVideo(category, itemId))
  const [draftUrl, setDraftUrl] = useState('')
  const [editingUrl, setEditingUrl] = useState(false)
  const [speed, setSpeed] = useState(1)
  const videoRef = useRef(null)

  const source = useMemo(
    () => resolveVideoSource(category, itemId, customUrl),
    [category, itemId, customUrl]
  )

  const [expanded, setExpanded] = useState(() => Boolean(source))

  // Al cambiar de ejercicio/lección sincronizamos estado y abrimos solo si ya hay video real
  useEffect(() => {
    const saved = getSavedCustomVideo(category, itemId)
    setCustomUrl(saved)
    setEditingUrl(false)
    setDraftUrl(saved)
    const resolved = resolveVideoSource(category, itemId, saved)
    setExpanded(Boolean(resolved))
  }, [category, itemId])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [speed, source])

  const expectedPath = suggestedVideoPath(category, itemId)
  const catLabel = CATEGORY_LABEL[category] || 'Video explicativo'

  const handleSaveUrl = (e) => {
    e.preventDefault()
    const clean = draftUrl.trim()
    saveCustomVideo(category, itemId, clean)
    setCustomUrl(clean)
    setEditingUrl(false)
    if (clean) setExpanded(true)
  }

  const handleClearCustom = () => {
    saveCustomVideo(category, itemId, '')
    setCustomUrl('')
    setDraftUrl('')
    setEditingUrl(false)
  }

  return (
    <section
      aria-label={`Video introductorio: ${title || itemId}`}
      className={clsx(
        'rounded-2xl border border-line bg-surface shadow-soft overflow-hidden',
        className
      )}
    >
      {/* Barra superior compacta (no ocupa espacio vertical excesivo si aún no hay video) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
        >
          <span
            className={clsx(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-colors',
              source
                ? 'border-accent-line bg-accent text-white shadow-2xs'
                : 'border-accent-line bg-accent-soft text-accent-ink group-hover:bg-accent group-hover:text-white'
            )}
          >
            {source ? <PlayCircle size={16} /> : <Video size={15} />}
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-ink truncate">
                {catLabel}
                {title ? `: ${title}` : ''}
              </span>
              {source ? (
                <span className="rounded-full bg-ok-soft text-ok border border-ok px-2 py-0.2 text-[10px] font-bold">
                  Disponible
                </span>
              ) : (
                <span className="rounded-full bg-sunk text-ink-faint border border-line px-2 py-0.2 text-[10px] font-semibold">
                  Próximamente
                </span>
              )}
            </div>
            <p className="text-[11px] text-ink-faint truncate">
              {source
                ? 'Mira la explicación en video antes de explorar la animación paso a paso.'
                : subtitle || 'Espacio reservado para la explicación en video previa al tablero interactivo.'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {source?.kind === 'file' && expanded && (
            <div className="hidden sm:flex items-center gap-0.5 rounded-lg border border-line bg-sunk p-0.5">
              <Gauge size={11} className="ml-1 text-ink-faint" />
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={clsx(
                    'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors',
                    speed === sp ? 'bg-surface text-accent-ink shadow-2xs' : 'text-ink-faint hover:text-ink'
                  )}
                >
                  {sp}×
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setExpanded(true)
              setEditingUrl((v) => !v)
              setDraftUrl(customUrl || source?.rawUrl || '')
            }}
            title="Vincular URL de video (MP4, YouTube o Vimeo)"
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1 text-[11px] font-semibold text-ink-soft hover:border-accent-line hover:text-accent-ink transition-colors"
          >
            <Link2 size={12} />
            <span className="hidden sm:inline">{source ? 'Cambiar' : 'Vincular URL'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-sunk px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            <span>{expanded ? 'Ocultar' : 'Ver reproductor'}</span>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {/* Área desplegable del reproductor 16:9 */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-paper"
          >
            <div className="p-3.5 sm:p-4 space-y-3">
              {/* Formulario opcional para probar o vincular URL de video en el acto */}
              {editingUrl && (
                <form
                  onSubmit={handleSaveUrl}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-xl border border-accent-line bg-accent-soft p-2.5"
                >
                  <input
                    type="text"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder={`Pega URL de YouTube, Vimeo o ruta ${expectedPath}`}
                    className="flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
                    >
                      <Check size={13} />
                      Guardar
                    </button>
                    {customUrl && (
                      <button
                        type="button"
                        onClick={handleClearCustom}
                        title="Quitar URL local"
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-err hover:bg-err-soft"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* Reproductor real si hay fuente configurada */}
              {source ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-ink shadow-soft">
                  {source.kind === 'file' ? (
                    <video
                      ref={videoRef}
                      key={source.src}
                      src={source.src}
                      poster={source.src.startsWith('/videos/') ? source.src.replace(/\.mp4$/, '.jpg') : undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain bg-black"
                    >
                      {/* Vídeos propios (reels/): llevan subtítulos quemados; el .vtt queda como pista opcional (accesibilidad/búsqueda) */}
                      {source.src.startsWith('/videos/') && (
                        <track kind="subtitles" srcLang="es" label="Español" src={source.src.replace(/\.mp4$/, '.vtt')} />
                      )}
                    </video>
                  ) : (
                    <iframe
                      key={source.embedUrl}
                      src={source.embedUrl}
                      title={`Video explicativo: ${title || itemId}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  )}
                </div>
              ) : (
                /* Escenario 16:9 preparado y elegante mientras se graban los videos */
                <div className="relative aspect-video max-h-[260px] w-full overflow-hidden rounded-xl border border-dashed border-line-strong bg-sunk flex flex-col items-center justify-center text-center px-5 py-6 gap-2.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-line bg-accent-soft text-accent-ink shadow-2xs">
                    <PlayCircle size={26} />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="text-sm font-bold text-ink">
                      Video explicativo de {title || itemId} — Próximamente
                    </p>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      Aquí verás primero la explicación guiada en video antes de pasar al tablero interactivo 2D/3D.
                    </p>
                  </div>
                  <div className="rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-[10.5px] text-ink-faint">
                    Ruta lista: <span className="text-accent-ink font-semibold">public{expectedPath}</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
