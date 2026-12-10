/* ─────────────────────────────────────────────────────────────────────────────
   Constructores de escenas visuales ricas (Launch Motion) para los guiones.

   Cada función compone bloques isométricos + tonos semánticos (ok/err/warn/info)
   + arcos curvos animados (`arc`) + tarjetas HUD (`badge`) con separación
   segura entre carriles (`y=0` y `y=3`) para cero solapes de texto.
   ──────────────────────────────────────────────────────────────────────────── */

import { arc, badge, bitRow, barRow, callout, charRow, displayChar, nodeRow, pointer } from '../../../components/iso/scenes.js'

/**
 * Escena entrada (y=0) → arco animado → salida (y=3).
 *
 * @param {string} entrada
 * @param {string} salida
 * @param {object} [opts]
 */
export function escenaEntradaSalida(entrada, salida, opts = {}) {
  const {
    inCursor = -1,       // índice actual en entrada (-1 = ninguno)
    outCursor = -1,      // índice actual en salida (-1 = ninguno)
    doneUntil = -1,      // cuántos caracteres de salida ya están escritos (-1 = todos)
    inToneOf = null,
    outToneOf = null,
    arcText = '',
    arcTone = 'accent',
    arcFrom = null,      // índice origen del arco (por defecto inCursor)
    arcTo = null,        // índice destino del arco (por defecto outCursor)
    inLabel = 'entra',
    outLabel = 'sale',
    hud = null,          // { label, value, tone }
    maxLen = 13,
  } = opts

  const sIn = String(entrada ?? '').slice(0, maxLen)
  const sOut = String(salida ?? '').slice(0, maxLen)
  const items = []

  // Carril superior: entrada
  items.push(
    ...charRow(sIn, {
      y: 0,
      prefix: 'in_',
      terminator: sIn.length < maxLen,
      toneOf: (ch, k) => {
        if (inToneOf) return inToneOf(ch, k)
        if (k === inCursor) return 'accent'
        if (inCursor >= 0 && k < inCursor) return 'base'
        return inCursor >= 0 ? 'ghost' : 'base'
      },
    })
  )

  // Carril inferior: salida
  const written = doneUntil < 0 ? sOut.length : Math.min(doneUntil, sOut.length)
  items.push(
    ...charRow(sOut, {
      y: 3,
      prefix: 'out_',
      terminator: false,
      toneOf: (ch, k) => {
        if (outToneOf) return outToneOf(ch, k)
        if (k === outCursor) return 'accent'
        if (k < written) return 'ok'
        return 'ghost'
      },
    })
  )

  // Etiquetas de carril a la derecha (sin solapar `sub`)
  const inEnd = sIn.length + (sIn.length < maxLen ? 1 : 0)
  items.push(callout('lbl_in', inEnd + 1.4, 0, inLabel, { dx: 18, dy: -10, tone: 'base' }))
  items.push(callout('lbl_out', sOut.length + 1.1, 3, outLabel, { dx: 18, dy: -10, tone: 'info' }))

  // Arco curvo animado de transformación
  const fromIdx = arcFrom ?? inCursor
  const toIdx = arcTo ?? outCursor
  if (fromIdx >= 0 && fromIdx < sIn.length && toIdx >= 0 && toIdx < sOut.length && arcText) {
    items.push(
      arc('tr_arc', { x: fromIdx, y: 0, z: 1 }, { x: toIdx, y: 3, z: 1 }, arcText, {
        tone: arcTone,
        lift: 44,
      })
    )
  }

  // Tarjeta HUD opcional arriba a la izquierda/centro
  if (hud) {
    const hx = Math.max(1, Math.floor(sIn.length / 2))
    items.push(badge('hud_main', hx, 0, hud.label, hud.value, { dy: -66, tone: hud.tone || 'warn' }))
  }

  return items
}

/**
 * Escena de dos cadenas paralelas (ft_strcmp, ft_strcspn, ft_strpbrk, wdmatch, hidenp).
 */
export function escenaDosCadenas(s1, s2, opts = {}) {
  const {
    i = -1,
    j = -1,
    label1 = 's1',
    label2 = 's2',
    tone1 = null,
    tone2 = null,
    links = [],          // [{ from, to, text, tone, bidi }]
    hud = null,
    terminator = true,
    maxLen = 13,
  } = opts

  const a = String(s1 ?? '').slice(0, maxLen)
  const b = String(s2 ?? '').slice(0, maxLen)
  const items = []

  items.push(
    ...charRow(a, {
      y: 0,
      prefix: 'a_',
      terminator: terminator && a.length < maxLen,
      toneOf: (ch, k) => (tone1 ? tone1(ch, k) : k === i ? 'accent' : 'base'),
    })
  )

  items.push(
    ...charRow(b, {
      y: 3,
      prefix: 'b_',
      terminator: terminator && b.length < maxLen,
      toneOf: (ch, k) => (tone2 ? tone2(ch, k) : k === j ? 'accent' : 'base'),
    })
  )

  const aEnd = a.length + (terminator && a.length < maxLen ? 1 : 0)
  const bEnd = b.length + (terminator && b.length < maxLen ? 1 : 0)
  items.push(callout('lbl_a', aEnd + 1.3, 0, label1, { dx: 16, dy: -10, tone: 'base' }))
  items.push(callout('lbl_b', bEnd + 1.3, 3, label2, { dx: 16, dy: -10, tone: 'info' }))

  links.forEach((lk, idx) => {
    items.push(
      arc(`lk_${idx}`, { x: lk.from, y: 0, z: 1 }, { x: lk.to, y: 3, z: 1 }, lk.text || '', {
        tone: lk.tone || 'ok',
        lift: lk.lift ?? 40,
        bidi: Boolean(lk.bidi),
      })
    )
  })

  if (hud) {
    items.push(badge('hud_2s', Math.max(1, Math.floor(Math.max(a.length, b.length) / 2)), 0, hud.label, hud.value, {
      dy: -68,
      tone: hud.tone || 'ok',
    }))
  }

  return items
}

/**
 * Escena de octeto(s) de 8 bits (print_bits, reverse_bits, is_power_of_2).
 */
export function escenaBits(rows, opts = {}) {
  const { links = [], hud = null } = opts
  const items = []
  rows.forEach((r, idx) => {
    const y = idx * 3.8
    const isLast = idx === rows.length - 1
    items.push(
      ...bitRow(r.value, {
        y,
        prefix: `b${idx}_`,
        toneOf: r.toneOf || ((bit) => (bit ? 'accent' : 'base')),
        subOf: r.subOf || (isLast ? (_bit, i) => `b${i}` : () => ''),
      })
    )
    items.push(callout(`lb_${idx}`, 9.3, y, r.label, { dx: 18, dy: -8, tone: r.labelTone || 'base' }))
  })

  links.forEach((lk, idx) => {
    const fromY = (lk.fromY / 3) * 3.8
    const toY = (lk.toY / 3) * 3.8
    items.push(
      arc(`ba_${idx}`, { x: lk.fromX, y: fromY, z: 1 }, { x: lk.toX, y: toY, z: 1 }, lk.text || '', {
        tone: lk.tone || 'accent',
        lift: lk.lift ?? 44,
        bidi: Boolean(lk.bidi),
      })
    )
  })

  if (hud) {
    items.push(badge('hud_bits', 3.5, 0, hud.label, hud.value, { dy: -66, tone: hud.tone || 'ok' }))
  }
  return items
}

/**
 * Escena de array de barras con arcos de comparación / swap / relleno (max, sort_int_tab, ft_range, ft_rrange).
 */
export function escenaBarras(values, opts = {}) {
  const {
    peak = null,
    toneOf = null,
    subOf = null,
    cursor = null,       // { x, text, tone }
    swapArc = null,      // { from, to, text, tone, bidi }
    hud = null,
    label = null,
  } = opts

  const items = barRow(values, {
    y: 0,
    prefix: 'bar_',
    peak,
    toneOf: toneOf || (() => 'base'),
    subOf,
  })

  if (label) {
    items.push(callout('lbl_bar', values.length + 1.2, 0, label, { dx: 16, dy: -12, tone: 'base' }))
  }
  if (cursor) {
    items.push(pointer('cur_bar', cursor.x, 0, cursor.text, { dy: 68, tone: cursor.tone || 'accent' }))
  }
  if (swapArc) {
    items.push(
      arc('arc_bar', { x: swapArc.from, y: 0, z: 5.2 }, { x: swapArc.to, y: 0, z: 5.2 }, swapArc.text || '', {
        tone: swapArc.tone || 'warn',
        lift: 52,
        bidi: swapArc.bidi !== false,
      })
    )
  }
  if (hud) {
    items.push(badge('hud_bar', Math.max(1, (values.length - 1) / 2), 0, hud.label, hud.value, {
      dy: -102,
      tone: hud.tone || 'ok',
    }))
  }

  return items
}

/**
 * Escena de lista enlazada con arco opcional de swap (sort_list).
 */
export function escenaListaSwap(nodos, opts = {}) {
  const { toneOf = null, swapArc = null, hud = null, label = 'lst' } = opts
  const items = nodeRow(nodos, {
    y: 0,
    prefix: 'nd_',
    toneOf: toneOf || (() => 'base'),
  })
  items.push(callout('lbl_nd', nodos.length + 2.1, 0, label, { dx: 14, dy: -10, tone: 'base' }))
  if (swapArc) {
    items.push(
      arc('arc_nd', { x: swapArc.from, y: 0, z: 1 }, { x: swapArc.to, y: 0, z: 1 }, swapArc.text || 'swap', {
        tone: swapArc.tone || 'warn',
        lift: 46,
        bidi: true,
      })
    )
  }
  if (hud) {
    items.push(badge('hud_nd', Math.max(0.5, (nodos.length - 1) / 2), 0, hud.label, hud.value, {
      dy: -68,
      tone: hud.tone || 'ok',
    }))
  }
  return items
}

export { displayChar }
