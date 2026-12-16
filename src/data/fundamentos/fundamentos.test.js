import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FUNDAMENTOS_LECCIONES,
  FUNDAMENTOS_MODULOS,
  TODAS_LAS_LECCIONES_IDS,
  todasLasLeccionesFundamentos,
} from './index.js'

const TILE_W = 44
const TILE_H = 24
const LIFT = 26
const project = (x, y, z = 0) => ({ sx: (x - y) * TILE_W, sy: (x + y) * TILE_H - z * LIFT })
const subCellOf = (it) => ({ x: (it.x ?? 0) + (it.subCell?.dx ?? 0), y: (it.y ?? 0) + (it.subCell?.dy ?? 1) })
const cuerpoDeLetra = (l) => {
  const n = String(l).length
  return n <= 2 ? 15 : Math.max(9, Math.min(12, Math.floor(72 / 0.6 / n)))
}

test('currículo de Fundamentos completo: 6 módulos, 22 lecciones con datos, código y quiz válidos', () => {
  assert.equal(FUNDAMENTOS_MODULOS.length, 6)
  assert.equal(TODAS_LAS_LECCIONES_IDS.length, 22)
  assert.equal(todasLasLeccionesFundamentos.length, 22)

  for (const id of TODAS_LAS_LECCIONES_IDS) {
    const item = FUNDAMENTOS_LECCIONES[id]
    assert.ok(item, `Falta la lección ${id}`)
    assert.ok(item.titulo && item.subtitulo && item.resumen && item.analogia, `Metadatos incompletos en ${id}`)
    assert.ok(Array.isArray(item.keys) && item.keys.length >= 2, `Faltan patrones clave en ${id}`)
    assert.ok(item.quiz && item.quiz.options.length >= 3, `Quiz incompleto en ${id}`)
    assert.ok(item.quiz.correct >= 0 && item.quiz.correct < item.quiz.options.length, `Índice correcto inválido en ${id}`)

    const lec = item.leccion
    assert.ok(lec && lec.code && Array.isArray(lec.steps) && lec.steps.length >= 3, `Lección animada incompleta en ${id}`)
    const maxLine = lec.code.split('\n').length
    lec.steps.forEach((st, idx) => {
      assert.ok(st.tag && st.titulo && st.cuerpo, `Paso ${idx + 1} sin texto en ${id}`)
      assert.ok(Array.isArray(st.datos) && st.datos.length > 0, `Paso ${idx + 1} sin datos en ${id}`)
      assert.equal(typeof st.scene, 'function', `Paso ${idx + 1} sin scene() en ${id}`)
      const items = st.scene()
      assert.ok(Array.isArray(items) && items.length > 0, `Escena vacía en ${id} paso ${idx + 1}`)
      for (const ln of st.lines || []) {
        assert.ok(ln >= 1 && ln <= maxLine, `Línea ${ln} fuera de rango (1..${maxLine}) en ${id} paso ${idx + 1}`)
      }
    })
  }
})

test('ninguna de las 22 lecciones de Fundamentos tiene solapes geométricos de texto', () => {
  const issues = []

  for (const item of todasLasLeccionesFundamentos) {
    item.leccion.steps.forEach((st, idx) => {
      const items = st.scene()
      const boxes = []

      for (const it of items) {
        if (it.type === 'badge' || it.type === 'stackBase' || it.type === 'window') continue
        if (it.type === 'callout') {
          const p = project(it.x ?? 0, it.y ?? 0, it.z ?? 0)
          const w = Math.max(36, String(it.text).length * 7.6 + 20)
          boxes.push({
            kind: 'callout',
            t: String(it.text),
            x: p.sx + (it.dx ?? 90) - w / 2,
            y: p.sy + (it.dy ?? -52) - 12,
            w,
            h: 24,
          })
        } else if (it.type === 'edge' && it.text) {
          const p1 = project(it.from.x ?? 0, it.from.y ?? 0, it.from.z ?? 1)
          const p2 = project(it.to.x ?? 0, it.to.y ?? 0, it.to.z ?? 1)
          const mx = (p1.sx + p2.sx) / 2
          const my = (p1.sy + p2.sy) / 2
          const w = Math.max(26, String(it.text).length * 7.2 + 16)
          boxes.push({ kind: 'edge', t: String(it.text), x: mx - w / 2, y: my - 11, w, h: 22 })
        } else if (it.type === 'arc' && it.text) {
          const fromY = it.from.y ?? 0
          const toY = it.to.y ?? 0
          const p1 = project(it.from.x ?? 0, fromY, it.from.z ?? 1)
          const p2 = project(it.to.x ?? 0, toY, it.to.z ?? 1)
          const crossLane = Math.abs(toY - fromY) >= 2
          const cx = crossLane ? (p1.sx + p2.sx) / 2 + 16 : (p1.sx + p2.sx) / 2
          const cy = crossLane ? (p1.sy + p2.sy) / 2 + 16 : Math.min(p1.sy, p2.sy) - Math.max(it.lift ?? 46, 68)
          const midX = 0.25 * p1.sx + 0.5 * cx + 0.25 * p2.sx
          const midY = 0.25 * p1.sy + 0.5 * cy + 0.25 * p2.sy
          const pillY = midY + (crossLane ? 0 : -12)
          const w = Math.max(32, String(it.text).length * 7.2 + 18)
          boxes.push({ kind: 'arc', t: String(it.text), x: midX - w / 2, y: pillY - 11, w, h: 22 })
        } else if (!it.type) {
          const top = project(it.x ?? 0, it.y ?? 0, (it.z ?? 0) + (it.h ?? 1))
          if (!it.hideLabel && it.label !== undefined && it.label !== '') {
            const fs = cuerpoDeLetra(it.label)
            const w = Math.min(72, String(it.label).length * fs * 0.6)
            boxes.push({ kind: 'label', t: String(it.label), x: top.sx - w / 2, y: top.sy - fs / 2, w, h: fs })
          }
          if (it.sub) {
            const c = subCellOf(it)
            const f = project(c.x, c.y)
            const w = String(it.sub).length * 6.6
            boxes.push({ kind: 'sub', t: String(it.sub), x: f.sx - w / 2, y: f.sy + TILE_H * 0.7 - 10, w, h: 12 })
          }
        }
      }

      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]
          const b = boxes[j]
          const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
          const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
          if (ix > 0 && iy > 0) {
            const area = ix * iy
            const minA = Math.min(a.w * a.h, b.w * b.h)
            if (area > minA * 0.3) {
              issues.push(`${item.id} paso ${idx + 1} (${st.tag}): [${a.kind}]"${a.t}" ∩ [${b.kind}]"${b.t}"`)
            }
          }
        }
      }
    })
  }

  assert.deepEqual(issues, [], `Solapes detectados en Fundamentos:\n${issues.join('\n')}`)
})
