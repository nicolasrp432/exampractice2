/* Genera `src/data/catalogo.js` a partir de los 56 ejercicios.
   Ver la cabecera del propio catálogo para el porqué.
   Uso:  node scripts/gen-catalogo.mjs  [--check] */
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const BASE = 'src/data/exercises'
const DESTINO = 'src/data/catalogo.js'

const ejercicios = []
for (const d of readdirSync(BASE).sort()) {
  const dir = join(BASE, d)
  if (!statSync(dir).isDirectory()) continue
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.js') || f === 'index.js') continue
    const mod = await import(pathToFileURL(join(process.cwd(), dir, f)).href)
    const ex = mod.default
    if (!ex?.id) continue
    ejercicios.push({
      id: ex.id,
      nombre: ex.nombre,
      nivel: ex.nivel,
      dificultad: ex.dificultad ?? null,
      tipoEntrega: ex.tipoEntrega ?? null,
      emoji: ex.palacio?.emoji ?? null,
      personaje: ex.palacio?.personaje ?? null,
      habitacion: ex.palacio?.habitacion ?? null,
      tieneSubject: Boolean(ex.subject?.length),
    })
  }
}

// El orden del catálogo es el de `src/data/index.js`, que es el que ve el
// alumno al avanzar de ejercicio; no el alfabético del sistema de archivos.
const orden = [...readFileSync('src/data/index.js', 'utf8').matchAll(/exercises\/level\d\/([a-z0-9_]+)\.js/g)].map((m) => m[1])
ejercicios.sort((a, b) => {
  const ia = orden.indexOf(a.id)
  const ib = orden.indexOf(b.id)
  return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib)
})

const cabecera = `/* ─────────────────────────────────────────────────────────────────────────────
   Catálogo: lo mínimo para listar un ejercicio sin cargarlo.

   GENERADO POR  scripts/gen-catalogo.mjs  —  no editar a mano.
   \`src/data/catalogo.test.js\` lo compara con los ejercicios reales, así que
   si cambias uno y no regeneras esto, el test falla.

   POR QUÉ EXISTE
   --------------
   \`src/data/index.js\` importa los 56 ejercicios de forma estática. La barra
   lateral y la portada tiran de él, y las dos están en el arranque, así que
   Rollup metía los 590 KB de datos —\`campayoMetodo\`, \`palacio\`, \`trampas\`,
   \`gdbSteps\`, cada versión de cada solución— en el chunk de entrada: se
   descargaban en TODA página, incluida la portada, que solo necesita contar
   cuántos ejercicios hay por nivel.

   Aquí están los campos que usan las vistas de lista y nada más.
   ──────────────────────────────────────────────────────────────────────────── */

export const catalogo = ${JSON.stringify(ejercicios, null, 2)}

export const catalogoPorNivel = catalogo.reduce((acc, ex) => {
  ;(acc[ex.nivel] ||= []).push(ex)
  return acc
}, {})

export const fichaDe = (id) => catalogo.find((ex) => ex.id === id) ?? null
`

if (process.argv.includes('--check')) {
  const actual = readFileSync(DESTINO, 'utf8')
  if (actual !== cabecera) {
    console.error('El catálogo está desincronizado. Ejecuta: node scripts/gen-catalogo.mjs')
    process.exit(1)
  }
  console.log(`Catálogo al día — ${ejercicios.length} ejercicios.`)
} else {
  writeFileSync(DESTINO, cabecera)
  console.log(`Escrito ${DESTINO} — ${ejercicios.length} ejercicios.`)
}
