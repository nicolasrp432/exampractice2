import { memo, useState, useEffect } from 'react'
import { getMnemonicImageSrc } from '@/data/exercisePersonas'
import ExerciseIcon, { levelOfExercise, ROOM_TONE_CLASSES } from './ExerciseIcon'
import clsx from 'clsx'

const SIZE_CONFIG = {
  xs: { box: 'h-9 w-9 rounded-xl', icon: 20 },
  sm: { box: 'h-10 w-10 rounded-xl', icon: 22 },
  md: { box: 'h-12 w-12 rounded-xl', icon: 26 },
  lg: { box: 'h-16 w-16 rounded-2xl', icon: 34 },
  xl: { box: 'h-24 w-24 rounded-2xl', icon: 46 },
}

/**
 * Avatar unificado de cada ejercicio:
 *  - `variant="icon"` (por defecto): muestra el icono vectorial único y armonioso
 *    de cada uno de los 56 ejercicios (ideal en Home, listas, tarjetas y cabeceras).
 *  - `variant="photo"`: muestra la ilustración mnemotécnica guardada en `public/mnemonics/`
 *    (conservada intacta para la pestaña Memoria / Palacio) con fallback al icono.
 */
const MnemonicAvatar = memo(function MnemonicAvatar({
  exerciseId,
  emoji = '✨',
  alt = 'Icono del ejercicio',
  size = 'md',
  variant = 'icon',
  className = '',
  onClick = null,
}) {
  const src = variant === 'photo' ? getMnemonicImageSrc(exerciseId) : null
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [exerciseId, src, variant])

  const cfg = SIZE_CONFIG[size] || SIZE_CONFIG.md
  const level = levelOfExercise(exerciseId)
  const tone = ROOM_TONE_CLASSES[level] || ROOM_TONE_CLASSES.default
  const showPhoto = variant === 'photo' && Boolean(src) && !failed

  const inner = showPhoto ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <ExerciseIcon exerciseId={exerciseId} size={cfg.icon} />
  )

  const baseCls = clsx(
    'relative flex shrink-0 items-center justify-center overflow-hidden border shadow-2xs transition-colors',
    cfg.box,
    showPhoto ? 'border-line bg-surface' : '',
    onClick && 'cursor-pointer transition-transform hover:scale-105 active:scale-95',
    className
  )

  const inlineStyle = showPhoto ? undefined : tone.style

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={inlineStyle}
        className={baseCls}
        title={showPhoto ? `Ver imagen mnemotécnica de ${alt}` : alt}
        aria-label={alt}
      >
        {inner}
      </button>
    )
  }

  return (
    <div style={inlineStyle} className={baseCls} aria-label={alt} title={alt}>
      {inner}
    </div>
  )
})

export default MnemonicAvatar
