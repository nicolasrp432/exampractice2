/* ─────────────────────────────────────────────────────────────────────────────
   Suite de verificación integral para 42 Libft (43 funciones):
   1. Integridad del catálogo (23 Parte 1 + 11 Parte 2 + 9 Bonus = 43).
   2. Validez de las 43 lecciones animadas y rangos de líneas resaltadas.
   3. Cero solapes geométricos (>30%) en todos los pasos isométricos.
   4. Compilación real con cc -Wall -Wextra -Werror y ejecución de todos los
      casos de prueba en C para las 43 funciones.
   ──────────────────────────────────────────────────────────────────────────── */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { catalogoLibft, libftPorParte, fichaLibftDe, vecinosLibftDe } from './catalogo.js'
import { cargarLeccionLibft, cargarTodasLasLeccionesLibft } from './lecciones/index.js'
import { LIBFT_TESTS, buildLibftUnit, skeletonLibftDe } from './harnesses.js'

const TILE_W = 44
const TILE_H = 24
const LIFT = 26
const project = (x, y, z = 0) => ({ sx: (x - y) * TILE_W, sy: (x + y) * TILE_H - z * LIFT })
const subCellOf = (it) => ({ x: (it.x ?? 0) + (it.subCell?.dx ?? 0), y: (it.y ?? 0) + (it.subCell?.dy ?? 1) })
const cuerpoDeLetra = (l) => {
  const n = String(l).length
  return n <= 2 ? 15 : Math.max(9, Math.min(12, Math.floor(72 / 0.6 / n)))
}

test('el catálogo Libft contiene exactamente 43 funciones (23 + 11 + 9) sin duplicados', () => {
  assert.equal(catalogoLibft.length, 43)
  assert.equal(libftPorParte.parte1.length, 23)
  assert.equal(libftPorParte.parte2.length, 11)
  assert.equal(libftPorParte.bonus.length, 9)

  const ids = new Set(catalogoLibft.map((f) => f.id))
  assert.equal(ids.size, 43)

  for (const fn of catalogoLibft) {
    assert.ok(fn.prototipo.includes(fn.id), `prototipo inválido en ${fn.id}`)
    assert.ok(fn.regla.length > 0, `falta regla en ${fn.id}`)
    assert.ok(fn.complejidad?.tiempo && fn.complejidad?.espacio, `falta Big-O en ${fn.id}`)
    assert.ok(fichaLibftDe(fn.id))
    assert.ok(skeletonLibftDe(fn).includes(fn.id))
  }

  assert.equal(vecinosLibftDe(catalogoLibft[0].id).prev, null)
  assert.equal(vecinosLibftDe(catalogoLibft[42].id).next, null)
})

test('todas las 43 lecciones cargan con código, líneas válidas y escenas sin solapes geométricos', async () => {
  const todas = await cargarTodasLasLeccionesLibft()
  assert.equal(Object.keys(todas).length, 43)

  const lineIssues = []
  const overlapIssues = []

  for (const fn of catalogoLibft) {
    const lec = await cargarLeccionLibft(fn.id)
    assert.ok(lec, `falta lección para ${fn.id}`)
    assert.ok(lec.code && lec.code.includes(fn.id), `código ausente en ${fn.id}`)
    assert.ok(Array.isArray(lec.steps) && lec.steps.length >= 5, `se requieren >= 5 pasos en ${fn.id} (tiene ${lec.steps?.length})`)
    assert.ok(lec.subject && lec.trampas?.length >= 1, `falta subject o trampas en ${fn.id}`)

    const totalLineas = lec.code.split('\n').length

    lec.steps.forEach((st, idx) => {
      assert.ok(st.titulo && st.cuerpo && st.caption, `paso incompleto (título/cuerpo/caption) en ${fn.id}#${idx + 1}`)
      assert.ok(Array.isArray(st.datos) && st.datos.length >= 1, `faltan datos en ${fn.id}#${idx + 1}`)
      for (const ln of st.lines || []) {
        if (ln < 1 || ln > totalLineas) {
          lineIssues.push(`${fn.id} paso ${idx + 1}: línea ${ln} fuera de [1..${totalLineas}]`)
        }
      }

      const items = st.scene()
      assert.ok(Array.isArray(items) && items.length > 0, `escena vacía en ${fn.id}#${idx + 1}`)
      if (fn.id !== 'ft_split') {
        assert.ok(!items.some((it) => !it.type && it.label === ','), `losa con coma accidental en ${fn.id}#${idx + 1}`)
      }

      const boxes = []
      for (const it of items) {
        if (it.type === 'badge') continue
        if (it.type === 'window') {
          if (it.text) {
            const mid = project((it.x0 + it.x1) / 2, (it.y ?? 0) + 0.64, it.z ?? 0)
            const w = Math.max(40, String(it.text).length * 6.8 + 16)
            boxes.push({ kind: 'window', t: String(it.text), x: mid.sx - w / 2, y: mid.sy + 2, w, h: 20 })
          }
          continue
        }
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
          if (it.label !== undefined && it.label !== '') {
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
              overlapIssues.push(`${fn.id} paso ${idx + 1} (${st.tag}): [${a.kind}]"${a.t}" ∩ [${b.kind}]"${b.t}"`)
            }
          }
        }
      }
    })
  }

  assert.deepEqual(lineIssues, [], `Líneas fuera de rango:\n${lineIssues.join('\n')}`)
  assert.deepEqual(overlapIssues, [], `Solapes detectados:\n${overlapIssues.join('\n')}`)
})

test('las 43 soluciones de referencia compilan con -Wall -Wextra -Werror y pasan todos sus tests C', async () => {
  const todas = await cargarTodasLasLeccionesLibft()
  const dir = mkdtempSync(join(tmpdir(), 'libft-test-'))

  try {
    for (const fn of catalogoLibft) {
      const tests = LIBFT_TESTS[fn.id]
      assert.ok(Array.isArray(tests) && tests.length >= 1, `faltan tests en ${fn.id}`)

      const srcPath = join(dir, `${fn.id}.c`)
      const binPath = join(dir, fn.id)
      const unit = buildLibftUnit(fn.id, todas[fn.id].code)
      writeFileSync(srcPath, unit, 'utf8')

      execFileSync('cc', ['-Wall', '-Wextra', '-Werror', srcPath, '-o', binPath], {
        stdio: 'pipe',
      })

      for (const tc of tests) {
        const out = execFileSync(binPath, [tc.arg], { encoding: 'utf8' })
        assert.equal(out, tc.esperado, `${fn.id} [${tc.nombre}]: esperado ${JSON.stringify(tc.esperado)}, obtenido ${JSON.stringify(out)}`)
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
