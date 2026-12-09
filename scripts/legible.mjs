#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────────────────────
   ¿SE LEE? — la revisión que ni los tests ni el barrido hacen.

   `npm test` comprueba que cada compás dibuja piezas. El barrido del navegador
   comprueba que no hay errores de consola. Ninguno de los dos ve que una
   etiqueta caiga encima de otra o que un texto se salga del lienzo, y esos son
   justo los defectos que más se repiten: durante el rediseño aparecieron ocho,
   todos mirando capturas de una en una. Así no se revisan 329 compases.

   Esto los mide en el navegador con getBBox(), compás por compás, en el build
   de producción. La primera pasada completa encontró 14 solapes en cuatro
   ejercicios que habían pasado 237 tests y un barrido limpio.

   USO
     npm run build
     NODE_ENV=production node dist/server.cjs &
     node scripts/legible.mjs                 # los 56
     node scripts/legible.mjs ft_range        # unos pocos

   Sale con código 1 si encuentra algo, para poder usarlo como puerta.
   ──────────────────────────────────────────────────────────────────────────── */
import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const PW = '/opt/node-tools/node_modules/playwright/index.js'
const BASE = process.env.BASE_URL || 'http://localhost:3000'

let pw
try {
  pw = (await import(PW)).default ?? (await import(PW))
} catch {
  try {
    pw = createRequire(import.meta.url)('playwright')
  } catch {
    console.error('No encuentro Playwright. Este script necesita un navegador.')
    process.exit(2)
  }
}

const ids = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(new URL('../src/data/guiones/', import.meta.url))
      .filter((f) => f.endsWith('.js') && f !== 'index.js')
      .map((f) => f.slice(0, -3))

/* Dos cajas de texto se estorban si se solapan de verdad: un roce por el
   descuelgue de una «g» no es un defecto. Se exige que el solape cubra más de
   un tercio de la más pequeña. */
const MEDIR = () => {
  const svg = [...document.querySelectorAll('svg')]
    .map((s) => [s, s.querySelectorAll('text').length])
    .sort((a, b) => b[1] - a[1])[0]?.[0]
  if (!svg) return { sinSvg: true }
  const vb = svg.viewBox.baseVal
  const textos = [...svg.querySelectorAll('text')]
    .map((t) => {
      const r = t.getBBox()
      return { t: t.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }
    })
    .filter((t) => t.t && t.w > 0)

  const solapes = []
  for (let i = 0; i < textos.length; i++) {
    for (let j = i + 1; j < textos.length; j++) {
      const a = textos[i]
      const c = textos[j]
      const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x)
      const iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y)
      if (ix <= 0 || iy <= 0) continue
      if (ix * iy > Math.min(a.w * a.h, c.w * c.h) / 3) solapes.push(`«${a.t}» ∩ «${c.t}»`)
    }
  }
  /* Fuera del lienzo: el viewBox se calcula en JS y un rótulo largo puede
     quedarse cortado, que es lo que pasó con «node→next». */
  const fuera = textos
    .filter(
      (t) =>
        t.x < vb.x - 1 ||
        t.y < vb.y - 1 ||
        t.x + t.w > vb.x + vb.width + 1 ||
        t.y + t.h > vb.y + vb.height + 1
    )
    .map((t) => `«${t.t}»`)
  return { solapes, fuera }
}

const b = await pw.chromium.launch()
const pg = await b.newPage({ viewport: { width: 1500, height: 1100 } })
const errores = []
pg.on('pageerror', (e) => errores.push(String(e).slice(0, 110)))

let compases = 0
let solapes = 0
let fuera = 0
for (const id of ids) {
  await pg.goto(`${BASE}/ejercicio/${id}`, { waitUntil: 'networkidle' })
  await pg.waitForTimeout(250)
  await pg.click('button[role="tab"]:has-text("Lógica")').catch(() => {})
  await pg.waitForTimeout(1200)
  const fallos = []
  for (let k = 1; k <= 8; k++) {
    const r = await pg.evaluate(MEDIR)
    if (r.sinSvg) break
    compases++
    if (r.solapes?.length) {
      solapes += r.solapes.length
      fallos.push(`  compás ${k}: solapan ${r.solapes.join(', ')}`)
    }
    if (r.fuera?.length) {
      fuera += r.fuera.length
      fallos.push(`  compás ${k}: fuera del lienzo ${r.fuera.join(', ')}`)
    }
    const siguiente = await pg.$('button:has-text("Siguiente")')
    if (!siguiente || !(await siguiente.isEnabled())) break
    await siguiente.click()
    await pg.waitForTimeout(450)
  }
  if (fallos.length) console.log(`✗ ${id}\n${fallos.join('\n')}`)
}
await b.close()

console.log(`\n${compases} compases · ${solapes} solapes · ${fuera} textos fuera del lienzo`)
if (errores.length) console.log('errores de página:', errores.slice(0, 3).join(' | '))
process.exit(solapes + fuera > 0 ? 1 : 0)
