import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// Leemos VIDEOS_REGISTRY sin pasar por el alias `@/` usando parseo directo de los archivos
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '../..')
const videosFile = fs.readFileSync(path.join(__dirname, 'videos.js'), 'utf8')

function extractRegisteredPaths() {
  const entries = []
  const re = /['"]?(\/videos\/(ejercicios|fundamentos|herramientas|libft)\/([a-zA-Z0-9_-]+)\.mp4)['"]?/g
  let match
  while ((match = re.exec(videosFile)) !== null) {
    entries.push({ url: match[1], category: match[2], id: match[3] })
  }
  return entries
}

test('todos los videos registrados en VIDEOS_REGISTRY existen en public/videos con su .jpg y .vtt', () => {
  const registered = extractRegisteredPaths()
  assert.ok(registered.length >= 40, `Esperados al menos 40 videos, encontrados ${registered.length}`)

  for (const { url } of registered) {
    const mp4 = path.join(repoRoot, 'public', url)
    const jpg = mp4.replace(/\.mp4$/, '.jpg')
    const vtt = mp4.replace(/\.mp4$/, '.vtt')
    assert.ok(fs.existsSync(mp4), `Falta archivo MP4: ${url}`)
    assert.ok(fs.statSync(mp4).size > 10_000, `MP4 vacío o corrupto: ${url}`)
    assert.ok(fs.existsSync(jpg), `Falta póster JPG: ${jpg}`)
    assert.ok(fs.existsSync(vtt), `Falta subtítulo VTT: ${vtt}`)
  }
})

test('ningún MP4 creado en public/videos se quedó sin enlazar en VIDEOS_REGISTRY', () => {
  const registeredSet = new Set(extractRegisteredPaths().map((e) => e.url))
  const categories = ['ejercicios', 'fundamentos', 'herramientas', 'libft']

  for (const cat of categories) {
    const dir = path.join(repoRoot, 'public/videos', cat)
    if (!fs.existsSync(dir)) continue
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.mp4')) continue
      const url = `/videos/${cat}/${file}`
      assert.ok(
        registeredSet.has(url),
        `El video ${url} existe en public/videos pero no está enlazado en src/data/videos.js`
      )
    }
  }
})
