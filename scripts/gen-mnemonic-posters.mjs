#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────────────────────
   Genera carteles mnemotécnicos vectoriales (SVG) de alta precisión para los
   ejercicios que aún no tienen render Nano Banana (.webp) en public/mnemonics/,
   y escribe `src/data/mnemonicManifest.js` para que la app cargue siempre el
   archivo exacto (.webp o .svg) sin un solo 404.
   ──────────────────────────────────────────────────────────────────────────── */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalogo } from '../src/data/catalogo.js'
import { PERSONAS } from '../src/data/exercisePersonas.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'public/mnemonics')
const MANIFEST_PATH = path.join(ROOT, 'src/data/mnemonicManifest.js')

fs.mkdirSync(OUT_DIR, { recursive: true })

const ROOM_THEMES = {
  cocina:     { bg1: '#f5f0ff', bg2: '#e7dcff', accent: '#7c3aed', soft: '#ede9fe', ink: '#3b0764', label: 'COCINA · N1' },
  salon:      { bg1: '#ecfdf5', bg2: '#d1fae5', accent: '#059669', soft: '#d1fae5', ink: '#064e3b', label: 'SALÓN · N2' },
  'salón':    { bg1: '#ecfdf5', bg2: '#d1fae5', accent: '#059669', soft: '#d1fae5', ink: '#064e3b', label: 'SALÓN · N2' },
  dormitorio: { bg1: '#fff7ed', bg2: '#ffedd5', accent: '#ea580c', soft: '#ffedd5', ink: '#7c2d12', label: 'DORMITORIO · N3' },
  garaje:     { bg1: '#fef2f2', bg2: '#fee2e2', accent: '#dc2626', soft: '#fee2e2', ink: '#7f1d1d', label: 'GARAJE · N4' },
}

const escXml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function motifFor(id, accent) {
  if (/bits|power_of_2/.test(id)) {
    const bits = id === 'is_power_of_2' ? '00001000' : id === 'reverse_bits' ? '10000000' : id === 'swap_bits' ? '00010100' : '00000010'
    return bits
      .split('')
      .map((b, i) => {
        const x = 66 + i * 48
        const on = b === '1'
        return `<g transform="translate(${x}, 318)">
          <rect width="40" height="44" rx="10" fill="${on ? accent : '#ffffff'}" stroke="${on ? accent : '#d4d0c8'}" stroke-width="2.5"/>
          <text x="20" y="28" text-anchor="middle" font-family="ui-monospace, monospace" font-size="20" font-weight="800" fill="${on ? '#fff' : '#71717a'}">${b}</text>
        </g>`
      })
      .join('')
  }

  if (/flood_fill/.test(id)) {
    const grid = ['11111', '10001', '10111', '11101']
    return grid
      .flatMap((row, r) =>
        row.split('').map((c, col) => {
          const x = 146 + col * 44
          const y = 266 + r * 30
          const filled = c === '1'
          return `<rect x="${x}" y="${y}" width="38" height="24" rx="6" fill="${filled ? accent : '#fff'}" fill-opacity="${filled ? 0.9 : 0.95}" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>`
        })
      )
      .join('')
  }

  if (/list|sort_list/.test(id)) {
    return [0, 1, 2]
      .map((i) => {
        const x = 84 + i * 116
        const active = i === 1
        return `<g>
          <rect x="${x}" y="314" width="76" height="48" rx="14" fill="${active ? accent : '#fff'}" stroke="${accent}" stroke-width="2.5"/>
          <circle cx="${x + 26}" cy="338" r="10" fill="${active ? '#fff' : accent}" opacity="0.85"/>
          <line x1="${x + 48}" y1="314" x2="${x + 48}" y2="362" stroke="${active ? '#fff' : accent}" stroke-opacity="0.35" stroke-width="2"/>
          ${i < 2 ? `<path d="M ${x + 76} 338 L ${x + 110} 338" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/><polygon points="${x + 114},338 ${x + 104},332 ${x + 104},344" fill="${accent}"/>` : ''}
        </g>`
      })
      .join('')
  }

  if (/epur|expand/.test(id)) {
    const gap = id === 'expand_str' ? 3 : 1
    const pills = [
      { x: 96, w: 68, fill: '#fff', stroke: accent },
      ...Array.from({ length: gap }, (_, k) => ({
        x: 180 + k * (gap === 3 ? 34 : 52),
        w: gap === 3 ? 24 : 44,
        fill: accent,
        stroke: accent,
        dot: true,
      })),
      { x: gap === 3 ? 298 : 254, w: 68, fill: '#fff', stroke: accent },
    ]
    return pills
      .map((p) =>
        p.dot
          ? `<rect x="${p.x}" y="324" width="${p.w}" height="28" rx="14" fill="${p.fill}" opacity="0.9"/>`
          : `<rect x="${p.x}" y="314" width="${p.w}" height="48" rx="14" fill="${p.fill}" stroke="${p.stroke}" stroke-width="2.5"/>`
      )
      .join('') +
      `<path d="M 130 302 Q 256 262 340 302" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>`
  }

  if (/max|sort_int|range|rrange|tab_mult|paramsum/.test(id)) {
    const heights =
      id === 'ft_rrange' ? [92, 72, 52, 32] :
      id === 'max' ? [48, 96, 36, 62] :
      id === 'sort_int_tab' ? [40, 64, 88, 104] :
      [34, 54, 74, 94]
    return heights
      .map((h, i) => {
        const x = 130 + i * 68
        const y = 376 - h
        const hi = (id === 'max' && i === 1) || (id !== 'max' && i === heights.length - 1)
        return `<rect x="${x}" y="${y}" width="48" height="${h}" rx="12" fill="${hi ? accent : '#fff'}" stroke="${accent}" stroke-width="2.5"/>`
      })
      .join('')
  }

  if (/mirror|strrev|rev_|rostring/.test(id)) {
    return `
      <rect x="88" y="316" width="52" height="46" rx="12" fill="${accent}"/>
      <rect x="154" y="316" width="52" height="46" rx="12" fill="#fff" stroke="${accent}" stroke-width="2.5"/>
      <rect x="220" y="316" width="52" height="46" rx="12" fill="#fff" stroke="${accent}" stroke-width="2.5"/>
      <rect x="286" y="316" width="52" height="46" rx="12" fill="#fff" stroke="${accent}" stroke-width="2.5"/>
      <rect x="352" y="316" width="52" height="46" rx="12" fill="${accent}" opacity="0.82"/>
      <path d="M 114 310 Q 246 254 378 310" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="382,312 370,305 374,316" fill="${accent}"/>
      <polygon points="110,312 122,305 118,316" fill="${accent}"/>
    `
  }

  if (/strcmp|strcspn|strpbrk|wdmatch|hidenp|inter|union/.test(id)) {
    return `
      <g>
        ${[0, 1, 2, 3].map((i) => `<rect x="${112 + i * 74}" y="294" width="56" height="32" rx="9" fill="${i === 2 ? accent : '#fff'}" stroke="${accent}" stroke-width="2.2"/>`).join('')}
        ${[0, 1, 2, 3].map((i) => `<rect x="${112 + i * 74}" y="348" width="56" height="32" rx="9" fill="${i === 2 ? accent : '#fff'}" fill-opacity="${i === 2 ? 0.9 : 0.7}" stroke="${accent}" stroke-width="2.2"/>`).join('')}
        <path d="M 288 326 L 288 348" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="288" cy="337" r="7" fill="${accent}"/>
      </g>
    `
  }

  if (/prime|pgcd|lcm|fprime|hex|atoi|itoa/.test(id)) {
    return `
      <g>
        <circle cx="152" cy="336" r="34" fill="#fff" stroke="${accent}" stroke-width="3"/>
        <circle cx="256" cy="336" r="40" fill="${accent}"/>
        <circle cx="360" cy="336" r="28" fill="#fff" stroke="${accent}" stroke-width="3"/>
        <path d="M 188 336 L 214 336 M 298 336 L 330 336" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
      </g>
    `
  }

  // Default: animated tile row with elevated hero block + arc
  return `
    ${[0, 1, 2, 3, 4].map((i) => {
      const x = 96 + i * 66
      const on = i === 2
      return `<rect x="${x}" y="${on ? 304 : 320}" width="52" height="46" rx="12" fill="${on ? accent : '#fff'}" stroke="${accent}" stroke-width="2.5"/>`
    }).join('')}
    <path d="M 122 314 Q 256 266 384 314" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
  `
}

function buildPosterSvg(ex) {
  const room = ROOM_THEMES[ex.habitacion] || ROOM_THEMES.cocina
  const persona = PERSONAS[ex.id] || {}
  const accent = persona.tint || room.accent
  const regla = (persona.regla || '').slice(0, 44)
  const personaje = (ex.personaje || ex.nombre).slice(0, 34)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="${escXml(ex.personaje || ex.nombre)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${room.bg1}"/>
      <stop offset="100%" stop-color="${room.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="${accent}" flood-opacity="0.18"/>
    </filter>
  </defs>

  <rect width="512" height="512" rx="36" fill="url(#bg)"/>
  <rect width="512" height="512" rx="36" fill="url(#glow)"/>

  <!-- Subtle isometric blueprint dots -->
  <g fill="${accent}" opacity="0.14">
    ${Array.from({ length: 7 }, (_, r) =>
      Array.from({ length: 7 }, (_, c) => `<circle cx="${52 + c * 68}" cy="${52 + r * 68}" r="2.2"/>`).join('')
    ).join('')}
  </g>

  <!-- Room pill -->
  <rect x="28" y="26" width="146" height="30" rx="15" fill="#ffffff" fill-opacity="0.88" stroke="${accent}" stroke-opacity="0.28" stroke-width="1.5"/>
  <text x="101" y="45" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="800" letter-spacing="0.8" fill="${room.ink}">${escXml(room.label)}</text>

  <!-- Exercise badge top right -->
  <rect x="336" y="26" width="148" height="30" rx="15" fill="${accent}"/>
  <text x="410" y="45" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#ffffff">${escXml(ex.nombre.slice(0, 18))}</text>

  <!-- Central Campayo medallion -->
  <g filter="url(#sh)">
    <circle cx="256" cy="176" r="78" fill="#ffffff" stroke="${accent}" stroke-width="4"/>
    <circle cx="256" cy="176" r="66" fill="${room.soft}" fill-opacity="0.65"/>
  </g>
  <text x="256" y="202" text-anchor="middle" font-size="82">${escXml(ex.emoji || '✨')}</text>

  <!-- Bespoke visual algorithmic motif -->
  ${motifFor(ex.id, accent)}

  <!-- Bottom character & 3-second rule card -->
  <rect x="28" y="402" width="456" height="84" rx="20" fill="#ffffff" fill-opacity="0.94" stroke="${accent}" stroke-opacity="0.25" stroke-width="2"/>
  <text x="256" y="434" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="800" fill="#18181b">${escXml(personaje)}</text>
  <text x="256" y="464" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12.5" font-weight="600" fill="${accent}">${escXml(regla)}</text>
</svg>
`
}

const manifest = {}
let webpCount = 0
let svgCount = 0

for (const ex of catalogo) {
  const webpPath = path.join(OUT_DIR, `${ex.id}.webp`)
  const svgPath = path.join(OUT_DIR, `${ex.id}.svg`)
  if (fs.existsSync(webpPath) && fs.statSync(webpPath).size > 1000) {
    manifest[ex.id] = `/mnemonics/${ex.id}.webp`
    webpCount++
  } else {
    fs.writeFileSync(svgPath, buildPosterSvg(ex), 'utf8')
    manifest[ex.id] = `/mnemonics/${ex.id}.svg`
    svgCount++
  }
}

const manifestCode = `/* Generado por scripts/gen-mnemonic-posters.mjs — mapa exacto de ilustraciones mnemotécnicas (.webp Nano Banana o .svg vectorial) */
export const MNEMONIC_IMAGES = ${JSON.stringify(manifest, null, 2)}
`
fs.writeFileSync(MANIFEST_PATH, manifestCode, 'utf8')
console.log(`Manifest generado: ${webpCount} Nano Banana WebP + ${svgCount} pósters SVG = ${webpCount + svgCount} ejercicios cubiertos.`)
