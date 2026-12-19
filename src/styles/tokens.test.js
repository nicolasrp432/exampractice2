import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import cfg from '../../tailwind.config.js'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const colores = cfg.theme.extend.colors

test('los colores del tema aceptan opacidad', () => {
  // Declarados como un simple `var(--x)`, Tailwind no genera la clase cuando
  // se les pide opacidad: ni la emite ni avisa. `text-code-ink/75` acabó
  // heredando `rgb(24,24,27)` sobre un fondo `rgb(27,29,33)` —contraste
  // 1,01:1— y el código de las soluciones era invisible en pantalla.
  const malos = []
  for (const [nombre, valor] of Object.entries(colores)) {
    if (typeof valor === 'string' && valor.startsWith('var(')) {
      malos.push(`${nombre}: declarado como cadena, no admitirá /NN`)
      continue
    }
    if (typeof valor !== 'function') continue
    const sinAlfa = valor({ opacityValue: 'var(--tw-text-opacity)' })
    const conAlfa = valor({ opacityValue: 0.5 })
    if (/NaN|undefined/.test(sinAlfa)) malos.push(`${nombre}: sin modificador da "${sinAlfa}"`)
    if (!/50%/.test(conAlfa)) malos.push(`${nombre}: con /50 da "${conAlfa}"`)
  }
  assert.deepEqual(malos, [])
})

test('ninguna clase pide opacidad sobre un color que no la admita', () => {
  // La red de seguridad por el otro lado: si alguien vuelve a declarar un
  // token como cadena, esto señala exactamente qué pantallas se rompen.
  const deCadena = new Set(
    Object.entries(colores).filter(([, v]) => typeof v === 'string' && v.startsWith('var(')).map(([k]) => k)
  )
  if (!deCadena.size) return
  const re = new RegExp(`\\b(?:text|bg|border|ring|fill|stroke|divide|from|via|to)-(?:${[...deCadena].join('|')})/\\d+`, 'g')
  const usos = []
  const recorrer = (dir) => {
    for (const e of readdirSync(dir)) {
      const ruta = join(dir, e)
      if (statSync(ruta).isDirectory()) { recorrer(ruta); continue }
      if (!/\.(jsx?|css)$/.test(e) || e.endsWith('.test.js')) continue
      for (const m of readFileSync(ruta, 'utf8').matchAll(re)) usos.push(`${ruta}: ${m[0]}`)
    }
  }
  recorrer(RAIZ)
  assert.deepEqual(usos, [], 'estas clases no llegan a generarse')
})

test('el acento principal usa la paleta azul cobalto en claro y oscuro', () => {
  const tokens = readFileSync(join(RAIZ, 'styles', 'tokens.css'), 'utf8')
  assert.match(tokens, /--accent:\s*#2563eb;/i)
  assert.match(tokens, /--accent:\s*#3b82f6;/i)
  assert.doesNotMatch(tokens, /#d9614a|#e2705a/i)
})
