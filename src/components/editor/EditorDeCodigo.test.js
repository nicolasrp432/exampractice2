import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const PUERTA = join(SRC, 'components', 'editor', 'EditorDeCodigo.jsx')

function archivos(dir) {
  const salida = []
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) salida.push(...archivos(ruta))
    else if (/\.jsx?$/.test(nombre) && !/\.test\.jsx?$/.test(nombre)) salida.push(ruta)
  }
  return salida
}

/* ─────────────────────────────────────────────────────────────────────────────
   Monaco son 2,2 MB y entra por importación estática.

   Cuatro archivos repetían `import Editor from '@monaco-editor/react'` junto a
   `import '@/lib/monacoSetup'`, y las dos líneas son estáticas: bastaba una
   para meter los 2,2 MB en la ruta entera. `/examen` —la página con
   cronómetro— cargaba 3201 KB antes de pintar nada. Con una sola puerta
   perezosa son 929 KB.

   Es un fallo que no se nota programando: la página funciona igual, solo tarda.
   Por eso lo vigila una prueba y no la vista.
   ──────────────────────────────────────────────────────────────────────────── */
test('solo EditorDeCodigo puede importar Monaco, y solo en diferido', () => {
  const culpables = []
  for (const ruta of archivos(SRC)) {
    if (ruta === PUERTA || ruta.endsWith(join('lib', 'monacoSetup.js'))) continue
    const texto = readFileSync(ruta, 'utf8')
    for (const linea of texto.split('\n')) {
      // Solo las importaciones estáticas pesan: un `import(...)` dentro de un
      // `lazy` es justo lo que se quiere.
      if (/^\s*import\s[^(]*['"](@monaco-editor\/react|@\/lib\/monacoSetup|monaco-editor)/.test(linea)) {
        culpables.push(`${relative(SRC, ruta)}: ${linea.trim()}`)
      }
    }
  }
  assert.deepEqual(
    culpables,
    [],
    'Monaco importado de forma estática fuera de la puerta:\n  ' + culpables.join('\n  ')
  )
})

test('la puerta carga el runtime empaquetado ANTES que el componente', () => {
  const texto = readFileSync(PUERTA, 'utf8')
  // Al revés, `@monaco-editor/react` se baja Monaco de jsdelivr en la primera
  // carga y la PWA deja de arrancar sin red, que es lo que `monacoSetup`
  // existía para evitar.
  const iSetup = texto.indexOf("import('@/lib/monacoSetup')")
  const iReact = texto.indexOf("import('@monaco-editor/react')")
  assert.ok(iSetup > 0, 'la puerta ya no carga monacoSetup')
  assert.ok(iReact > iSetup, 'monacoSetup tiene que resolverse primero')
  assert.match(texto, /lazy\(/, 'la puerta tiene que ser perezosa')
})
