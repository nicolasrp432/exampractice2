import test from 'node:test'
import assert from 'node:assert/strict'
import { getUniversalTools } from '../../utils/tools.js'
import { HERRAMIENTAS_LECCIONES } from './leccionesHerramientas.js'

const TILE_W = 44
const TILE_H = 24
const LIFT = 26
const project = (x, y, z = 0) => ({ sx: (x - y) * TILE_W, sy: (x + y) * TILE_H - z * LIFT })
const subCellOf = (it) => ({ x: (it.x ?? 0) + (it.subCell?.dx ?? 0), y: (it.y ?? 0) + (it.subCell?.dy ?? 1) })
const cuerpoDeLetra = (l) => {
  const n = String(l).length
  return n <= 2 ? 15 : Math.max(9, Math.min(12, Math.floor(72 / 0.6 / n)))
}

test('las 7 herramientas universales tienen lección animada 2D/3D válida y sin solapes', () => {
  const tools = getUniversalTools()
  assert.equal(tools.length, 7)

  const issues = []
  for (const t of tools) {
    const lec = HERRAMIENTAS_LECCIONES[t.id]
    assert.ok(lec, `Falta lección animada para herramienta ${t.id}`)
    const maxLine = lec.code.split('\n').length
    assert.ok(lec.steps.length >= 3, `Muy pocos pasos en herramienta ${t.id}`)

    lec.steps.forEach((st, idx) => {
      assert.ok(st.tag && st.titulo && st.cuerpo, `Paso incompleto en ${t.id} #${idx + 1}`)
      assert.ok(Array.isArray(st.datos) && st.datos.length > 0, `Faltan datos en ${t.id} #${idx + 1}`)
      for (const ln of st.lines || []) {
        assert.ok(ln >= 1 && ln <= maxLine, `Línea ${ln} fuera de rango (1..${maxLine}) en ${t.id}`)
      }

      const items = st.scene()
      assert.ok(items.length > 0, `Escena vacía en ${t.id} #${idx + 1}`)

      const boxes = []
      for (const it of items) {
        if (it.type === 'badge' || it.type === 'stackBase' || it.type === 'window') continue
        if (it.type === 'callout') {
          const p = project(it.x ?? 0, it.y ?? 0, it.z ?? 0)
          const w = Math.max(36, String(it.text).length * 7.6 + 20)
          boxes.push({ kind: 'callout', t: String(it.text), x: p.sx + (it.dx ?? 90) - w / 2, y: p.sy + (it.dy ?? -52) - 12, w, h: 24 })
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
              issues.push(`${t.id} paso ${idx + 1} (${st.tag}): [${a.kind}]"${a.t}" ∩ [${b.kind}]"${b.t}"`)
            }
          }
        }
      }
    })
  }

  assert.deepEqual(issues, [], `Solapes en Herramientas:\n${issues.join('\n')}`)
})
