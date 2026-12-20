/**
 * Cálculo puro de posición para el popover anclado del tour guiado.
 * Mantiene la tarjeta siempre dentro del viewport (desktop y móvil),
 * sin solapar el elemento destacado siempre que haya espacio, y calcula
 * la posición exacta de la flecha direccional hacia el objetivo.
 */

export const TOUR_GAP = 14
export const TOUR_MARGIN = 12
export const TOUR_ARROW_PAD = 22
export const MOBILE_BREAKPOINT = 768

function clamp(value, min, max) {
  if (max < min) return min
  return Math.max(min, Math.min(max, value))
}

function rectsOverlap(a, b) {
  return !(
    a.left + a.width <= b.left ||
    b.left + b.width <= a.left ||
    a.top + a.height <= b.top ||
    b.top + b.height <= a.top
  )
}

/**
 * Normaliza un DOMRect de un elemento objetivo añadiendo padding visual
 * y asegurando que se mantiene dentro de los límites visibles de la pantalla.
 */
export function buildSpotRect(rect, viewport, pad = 6) {
  if (!rect || !viewport) return null
  if (rect.width < 8 || rect.height < 8) return null
  // Si el elemento está completamente fuera de la pantalla (ej. drawer aún cerrado)
  if (
    rect.right <= 2 ||
    rect.left >= viewport.width - 2 ||
    rect.bottom <= 2 ||
    rect.top >= viewport.height - 2
  ) {
    return null
  }

  const left = Math.max(4, rect.left - pad)
  const top = Math.max(4, rect.top - pad)
  const right = Math.min(viewport.width - 4, rect.right + pad)
  const bottom = Math.min(viewport.height - 4, rect.bottom + pad)
  const width = Math.max(0, right - left)
  const height = Math.max(0, bottom - top)

  if (width < 12 || height < 12) return null
  return { top, left, width, height }
}

/**
 * Calcula dónde colocar la tarjeta del tour respecto al spotlight `spotRect`.
 *
 * @param {object} params
 * @param {{ top: number, left: number, width: number, height: number } | null} params.spotRect
 * @param {{ width: number, height: number }} params.cardSize
 * @param {{ width: number, height: number }} params.viewport
 * @param {'right' | 'left' | 'top' | 'bottom' | 'auto'} [params.preferred='auto']
 * @returns {{
 *   top: number,
 *   left: number,
 *   side: 'center' | 'right' | 'left' | 'top' | 'bottom',
 *   arrowOffset: number,
 *   showArrow: boolean,
 * }}
 */
export function computePopoverLayout({ spotRect, cardSize, viewport, preferred = 'auto' }) {
  const vw = Math.max(280, viewport?.width || 1024)
  const vh = Math.max(360, viewport?.height || 768)
  const cw = Math.min(cardSize?.width || 336, vw - TOUR_MARGIN * 2)
  const ch = Math.min(cardSize?.height || 210, vh - TOUR_MARGIN * 2)

  if (!spotRect) {
    return {
      top: Math.max(TOUR_MARGIN, Math.round((vh - ch) / 2)),
      left: Math.max(TOUR_MARGIN, Math.round((vw - cw) / 2)),
      side: 'center',
      arrowOffset: 0,
      showArrow: false,
    }
  }

  const isMobile = vw < MOBILE_BREAKPOINT
  const spaceRight = vw - (spotRect.left + spotRect.width) - TOUR_MARGIN
  const spaceLeft = spotRect.left - TOUR_MARGIN
  const spaceBottom = vh - (spotRect.top + spotRect.height) - TOUR_MARGIN
  const spaceTop = spotRect.top - TOUR_MARGIN

  const fits = {
    right: spaceRight >= cw + TOUR_GAP,
    left: spaceLeft >= cw + TOUR_GAP,
    bottom: spaceBottom >= ch + TOUR_GAP,
    top: spaceTop >= ch + TOUR_GAP,
  }

  let side = 'bottom'

  if (isMobile) {
    if (preferred === 'bottom' && fits.bottom) {
      side = 'bottom'
    } else if (preferred === 'top' && fits.top) {
      side = 'top'
    } else {
      side = spaceBottom >= spaceTop ? 'bottom' : 'top'
    }
  } else {
    const order = [
      ...(preferred !== 'auto' ? [preferred] : []),
      'right',
      'bottom',
      'top',
      'left',
    ]
    const seen = new Set()
    const uniqueOrder = order.filter((s) => {
      if (seen.has(s)) return false
      seen.add(s)
      return true
    })

    const firstFit = uniqueOrder.find((s) => fits[s])
    if (firstFit) {
      side = firstFit
    } else {
      // Escoge el lado con mejor proporción de espacio disponible
      const scores = [
        ['right', spaceRight / (cw + TOUR_GAP)],
        ['left', spaceLeft / (cw + TOUR_GAP)],
        ['bottom', spaceBottom / (ch + TOUR_GAP)],
        ['top', spaceTop / (ch + TOUR_GAP)],
      ]
      scores.sort((a, b) => b[1] - a[1])
      side = scores[0][0]
    }
  }

  const spotCenterX = spotRect.left + spotRect.width / 2
  const spotCenterY = spotRect.top + spotRect.height / 2
  const maxLeft = Math.max(TOUR_MARGIN, vw - cw - TOUR_MARGIN)
  const maxTop = Math.max(TOUR_MARGIN, vh - ch - TOUR_MARGIN)

  let left = TOUR_MARGIN
  let top = TOUR_MARGIN
  let arrowOffset = TOUR_ARROW_PAD

  if (side === 'right') {
    left = clamp(spotRect.left + spotRect.width + TOUR_GAP, TOUR_MARGIN, maxLeft)
    top = clamp(spotCenterY - ch / 2, TOUR_MARGIN, maxTop)
    arrowOffset = clamp(spotCenterY - top, TOUR_ARROW_PAD, Math.max(TOUR_ARROW_PAD, ch - TOUR_ARROW_PAD))
  } else if (side === 'left') {
    left = clamp(spotRect.left - cw - TOUR_GAP, TOUR_MARGIN, maxLeft)
    top = clamp(spotCenterY - ch / 2, TOUR_MARGIN, maxTop)
    arrowOffset = clamp(spotCenterY - top, TOUR_ARROW_PAD, Math.max(TOUR_ARROW_PAD, ch - TOUR_ARROW_PAD))
  } else if (side === 'bottom') {
    top = clamp(spotRect.top + spotRect.height + TOUR_GAP, TOUR_MARGIN, maxTop)
    left = isMobile
      ? clamp(Math.round((vw - cw) / 2), TOUR_MARGIN, maxLeft)
      : clamp(spotCenterX - cw / 2, TOUR_MARGIN, maxLeft)
    arrowOffset = clamp(spotCenterX - left, TOUR_ARROW_PAD, Math.max(TOUR_ARROW_PAD, cw - TOUR_ARROW_PAD))
  } else {
    // top
    top = clamp(spotRect.top - ch - TOUR_GAP, TOUR_MARGIN, maxTop)
    left = isMobile
      ? clamp(Math.round((vw - cw) / 2), TOUR_MARGIN, maxLeft)
      : clamp(spotCenterX - cw / 2, TOUR_MARGIN, maxLeft)
    arrowOffset = clamp(spotCenterX - left, TOUR_ARROW_PAD, Math.max(TOUR_ARROW_PAD, cw - TOUR_ARROW_PAD))
  }

  const cardRect = { top, left, width: cw, height: ch }
  const showArrow = !rectsOverlap(cardRect, spotRect)

  return {
    top: Math.round(top),
    left: Math.round(left),
    side,
    arrowOffset: Math.round(arrowOffset),
    showArrow,
  }
}
