import { memo, useState, useEffect } from 'react'
import { getMnemonicImageSrc } from '@/data/exercisePersonas'
import clsx from 'clsx'

/**
 * Muestra la ilustración mnemotécnica (Nano Banana) del ejercicio con fallback
 * limpio al emoji Campayo si todavía no existe o falla al cargar.
 */
const MnemonicAvatar = memo(function MnemonicAvatar({
  exerciseId,
  emoji = '✨',
  alt = 'Ilustración mnemotécnica',
  size = 'md',
  className = '',
  onClick = null,
}) {
  const src = getMnemonicImageSrc(exerciseId)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [exerciseId, src])

  const dims = {
    xs: 'h-8 w-8 rounded-lg text-lg',
    sm: 'h-10 w-10 rounded-xl text-2xl',
    md: 'h-12 w-12 rounded-xl text-3xl',
    lg: 'h-16 w-16 rounded-2xl text-4xl',
    xl: 'h-24 w-24 rounded-2xl text-5xl',
  }[size] || 'h-12 w-12 rounded-xl text-3xl'

  const inner = src && !failed ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <span className="leading-none select-none">{emoji}</span>
  )

  const baseCls = clsx(
    'relative flex shrink-0 items-center justify-center overflow-hidden border border-line bg-surface shadow-xs',
    dims,
    onClick && 'cursor-pointer transition-transform hover:scale-105 active:scale-95',
    className
  )

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseCls} title={`Ver imagen mnemotécnica de ${alt}`}>
        {inner}
      </button>
    )
  }

  return <div className={baseCls}>{inner}</div>
})

export default MnemonicAvatar
