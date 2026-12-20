import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Gauge,
} from 'lucide-react'
import clsx from 'clsx'
import { resolveVideoSource } from '@/data/videos'

const CATEGORY_LABEL = {
  ejercicios: 'Explicación en video',
  fundamentos: 'Video del fundamento',
  herramientas: 'Video de la herramienta',
  libft: 'Explicación de Libft',
}

const SPEEDS = [1, 1.25, 1.5, 2]

/**
 * Reproductor de video explicativo introductorio.
 * Solo se renderiza cuando el ejercicio/fundamento/herramienta/Libft ya tiene
 * un video enlazado en `VIDEOS_REGISTRY` (o una URL guardada localmente).
 */
export default function VideoIntroPlayer({
  category = 'ejercicios',
  itemId,
  title = '',
  className = '',
}) {
  const [speed, setSpeed] = useState(1)
  const videoRef = useRef(null)

  const source = useMemo(
    () => resolveVideoSource(category, itemId),
    [category, itemId]
  )

  const [expanded, setExpanded] = useState(() => Boolean(source))

  useEffect(() => {
    setExpanded(Boolean(resolveVideoSource(category, itemId)))
  }, [category, itemId])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [speed, source])

  if (!source) return null

  const catLabel = CATEGORY_LABEL[category] || 'Video explicativo'

  return (
    <section
      aria-label={`Video introductorio: ${title || itemId}`}
      className={clsx(
        'rounded-2xl border border-line bg-surface shadow-soft overflow-hidden',
        className
      )}
    >
      {/* Barra superior compacta */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-accent-line bg-accent text-white shadow-2xs">
            <PlayCircle size={16} />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-ink truncate">
                {catLabel}
                {title ? `: ${title}` : ''}
              </span>
              <span className="rounded-full bg-ok-soft text-ok border border-ok/30 px-2 py-0.5 text-[10px] font-bold">
                Video
              </span>
            </div>
            <p className="text-[11px] text-ink-faint truncate">
              Mira la explicación rápida antes de explorar la animación paso a paso.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {source.kind === 'file' && expanded && (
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
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-sunk px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition-colors"
          >
            <span>{expanded ? 'Ocultar' : 'Ver video'}</span>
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
            <div className="p-3.5 sm:p-4">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
