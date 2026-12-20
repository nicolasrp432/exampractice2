import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSpotRect,
  computePopoverLayout,
  TOUR_GAP,
  TOUR_MARGIN,
} from './tourPosition.js'

test('sin objetivo (paso de bienvenida) centra la tarjeta sin flecha', () => {
  const layout = computePopoverLayout({
    spotRect: null,
    cardSize: { width: 420, height: 260 },
    viewport: { width: 1280, height: 800 },
  })
  assert.equal(layout.side, 'center')
  assert.equal(layout.showArrow, false)
  assert.equal(layout.left, 430)
  assert.equal(layout.top, 270)
})

test('en escritorio ancla la tarjeta a la derecha del sidebar con flecha alineada', () => {
  const spotRect = { top: 64, left: 6, width: 228, height: 170 }
  const layout = computePopoverLayout({
    spotRect,
    cardSize: { width: 340, height: 190 },
    viewport: { width: 1280, height: 800 },
    preferred: 'right',
  })
  assert.equal(layout.side, 'right')
  assert.equal(layout.showArrow, true)
  assert.equal(layout.left, spotRect.left + spotRect.width + TOUR_GAP)
  assert.ok(layout.top >= TOUR_MARGIN)
  assert.ok(layout.arrowOffset >= 22 && layout.arrowOffset <= 190 - 22)
})

test('en escritorio coloca el buscador del header debajo y el FAB del tutor arriba', () => {
  const searchSpot = { top: 8, left: 720, width: 190, height: 38 }
  const searchLayout = computePopoverLayout({
    spotRect: searchSpot,
    cardSize: { width: 340, height: 170 },
    viewport: { width: 1280, height: 800 },
    preferred: 'bottom',
  })
  assert.equal(searchLayout.side, 'bottom')
  assert.equal(searchLayout.showArrow, true)
  assert.equal(searchLayout.top, searchSpot.top + searchSpot.height + TOUR_GAP)

  const fabSpot = { top: 730, left: 1120, width: 140, height: 48 }
  const fabLayout = computePopoverLayout({
    spotRect: fabSpot,
    cardSize: { width: 340, height: 240 },
    viewport: { width: 1280, height: 800 },
    preferred: 'top',
  })
  assert.equal(fabLayout.side, 'top')
  assert.equal(fabLayout.showArrow, true)
  assert.ok(fabLayout.top + 240 <= fabSpot.top)
  assert.ok(fabLayout.left + 340 <= 1280 - TOUR_MARGIN)
})

test('en móvil coloca la tarjeta arriba o abajo según espacio disponible y nunca desborda', () => {
  const viewport = { width: 375, height: 667 }
  const cardSize = { width: 340, height: 190 }

  // Elemento arriba (sidebar-learn en drawer móvil) -> tarjeta abajo
  const topSpot = { top: 64, left: 8, width: 272, height: 170 }
  const bottomLayout = computePopoverLayout({
    spotRect: topSpot,
    cardSize,
    viewport,
    preferred: 'right',
  })
  assert.equal(bottomLayout.side, 'bottom')
  assert.equal(bottomLayout.showArrow, true)
  assert.ok(bottomLayout.top >= topSpot.top + topSpot.height)
  assert.ok(bottomLayout.top + cardSize.height <= viewport.height - TOUR_MARGIN)
  assert.ok(bottomLayout.left >= TOUR_MARGIN)
  assert.ok(bottomLayout.left + cardSize.width <= viewport.width - TOUR_MARGIN)

  // Elemento abajo (TutorFab en móvil) -> tarjeta arriba
  const fabSpot = { top: 600, left: 312, width: 52, height: 52 }
  const topLayout = computePopoverLayout({
    spotRect: fabSpot,
    cardSize,
    viewport,
    preferred: 'top',
  })
  assert.equal(topLayout.side, 'top')
  assert.equal(topLayout.showArrow, true)
  assert.ok(topLayout.top + cardSize.height <= fabSpot.top)
})

test('buildSpotRect ignora elementos fuera de pantalla o colapsados', () => {
  const vp = { width: 375, height: 667 }
  assert.equal(
    buildSpotRect({ top: 64, left: -288, right: 0, bottom: 200, width: 288, height: 136 }, vp),
    null
  )
  assert.equal(
    buildSpotRect({ top: 10, left: 10, right: 14, bottom: 14, width: 4, height: 4 }, vp),
    null
  )
  const valid = buildSpotRect(
    { top: 60, left: 10, right: 240, bottom: 210, width: 230, height: 150 },
    vp,
    6
  )
  assert.deepEqual(valid, { top: 54, left: 4, width: 242, height: 162 })
})
