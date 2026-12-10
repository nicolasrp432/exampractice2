import { useId, useMemo } from 'react'

/* ─────────────────────────────────────────────────────────────────────────────
   Escenario isométrico en SVG.

   POR QUÉ SVG Y NO THREE.JS
   -------------------------
   El laboratorio 3D anterior usaba three.js con cámara orbitable. Tres
   problemas, por orden de gravedad:

   1. La cámara libre roba atención. El alumno gira el modelo en vez de leer el
      algoritmo. Aquí el punto de vista es fijo y elegido: siempre se ve lo que
      hay que ver.
   2. No distinguía ejercicios: 56 ejercicios compartían 9 escenas genéricas.
      Con una primitiva declarativa, montar una escena propia para un ejercicio
      cuesta unas pocas líneas de datos.
   3. three.js es el paquete más pesado del bundle y dibuja en canvas: borroso
      al ampliar, invisible para el lector de pantalla, imposible de copiar.

   La proyección isométrica da la misma sensación de volumen con geometría
   plana: nítida a cualquier zoom, animable con CSS y accesible.
   ──────────────────────────────────────────────────────────────────────────── */

/** Mitad del ancho de una celda en pantalla. */
export const TILE_W = 44
/** Mitad del alto de una celda en pantalla (ángulo isométrico 2:1). */
export const TILE_H = 24
/** Altura de un nivel en el eje vertical. */
export const LIFT = 26

/**
 * Proyecta coordenadas de rejilla (x hacia la derecha-abajo, y hacia la
 * izquierda-abajo, z hacia arriba) a coordenadas de pantalla.
 */
export function project(x, y, z = 0) {
  return {
    sx: (x - y) * TILE_W,
    sy: (x + y) * TILE_H - z * LIFT,
  }
}

/** Las tres caras visibles de un prisma en la celda (x, y, z) de altura `h`. */
function facesOf(x, y, z, h) {
  const top = project(x, y, z + h)
  const w = TILE_W
  const d = TILE_H
  const height = h * LIFT

  const topFace = [
    [top.sx, top.sy - d],
    [top.sx + w, top.sy],
    [top.sx, top.sy + d],
    [top.sx - w, top.sy],
  ]
  const leftFace = [
    [top.sx - w, top.sy],
    [top.sx, top.sy + d],
    [top.sx, top.sy + d + height],
    [top.sx - w, top.sy + height],
  ]
  const rightFace = [
    [top.sx, top.sy + d],
    [top.sx + w, top.sy],
    [top.sx + w, top.sy + height],
    [top.sx, top.sy + d + height],
  ]
  return { topFace, leftFace, rightFace, center: top }
}

const toPoints = (pts) => pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')

/* ── Un bloque ──────────────────────────────────────────────────────────────*/

/**
 * Cubitos sobre la cara superior de una losa.
 *
 * Es la forma de representar una CANTIDAD sin usar altura. Una columna alta
 * tapa lo que tiene detrás y rompe la lectura; unos cubitos encima no tapan
 * nada y se cuentan de un vistazo. Por encima de `maxPips` se pasa a número,
 * porque nadie cuenta 26 cubos.
 */
function Pips({ n, center, dimmed, maxPips = 9 }) {
  if (!n || n < 1) return null
  const fill = dimmed ? 'var(--iso-dim-top)' : 'var(--iso-face-top)'
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : 'var(--iso-stroke)'

  if (n > maxPips) {
    return (
      <g>
        <rect x={center.sx - 17} y={center.sy - 22} width="34" height="19" rx="6"
          fill={dimmed ? 'var(--iso-dim-top)' : 'var(--accent)'} stroke={stroke} strokeWidth="1.2" />
        <text x={center.sx} y={center.sy - 12} textAnchor="middle" dominantBaseline="middle"
          fontSize="11" fontWeight="700" fill={dimmed ? 'var(--ink-faint)' : '#fff'}
          style={{ pointerEvents: 'none' }}>×{n}</text>
      </g>
    )
  }

  const cols = Math.min(3, n)
  const rows = Math.ceil(n / cols)
  const cw = TILE_W / 3.8
  const ch = TILE_H / 3.8
  const lift = LIFT / 2.6
  // Se elevan sobre la losa para no pisar la etiqueta del carácter.
  const rise = TILE_H * 0.62
  const out = []
  let k = 0
  for (let r = 0; r < rows && k < n; r++) {
    for (let c = 0; c < cols && k < n; c++, k++) {
      const ox = (c - (cols - 1) / 2)
      const oy = (r - (rows - 1) / 2)
      const sx = center.sx + (ox - oy) * cw * 1.25
      const sy = center.sy + (ox + oy) * ch * 1.25 - lift - rise
      out.push(
        <g key={k}>
          <polygon points={`${sx - cw},${sy} ${sx},${sy + ch} ${sx},${sy + ch + lift} ${sx - cw},${sy + lift}`}
            fill={dimmed ? 'var(--iso-dim-left)' : 'var(--iso-face-left)'} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <polygon points={`${sx},${sy + ch} ${sx + cw},${sy} ${sx + cw},${sy + lift} ${sx},${sy + ch + lift}`}
            fill={dimmed ? 'var(--iso-dim-right)' : 'var(--iso-face-right)'} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <polygon points={`${sx},${sy - ch} ${sx + cw},${sy} ${sx},${sy + ch} ${sx - cw},${sy}`}
            fill={fill} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
        </g>
      )
    }
  }
  return <g>{out}</g>
}

/**
 * Cuerpo del prisma. Se pinta en la primera pasada, de atrás hacia delante,
 * para que la oclusión entre bloques sea correcta.
 */
function BlockBody({ item, dimmed, hatchId }) {
  const { x = 0, y = 0, z = 0, h = 1, tone = 'base', hatch = false } = item
  const { topFace, leftFace, rightFace } = facesOf(x, y, z, h)

  const accent = tone === 'accent'
  const ghost = tone === 'ghost'

  const fillTop = dimmed ? 'var(--iso-dim-top)' : accent ? 'var(--accent)' : 'var(--iso-face-top)'
  const fillLeft = dimmed ? 'var(--iso-dim-left)' : accent ? 'var(--accent-hover)' : 'var(--iso-face-left)'
  const fillRight = dimmed ? 'var(--iso-dim-right)' : accent ? 'var(--accent-ink)' : 'var(--iso-face-right)'
  const stroke = dimmed ? 'var(--iso-dim-stroke)' : 'var(--iso-stroke)'

  return (
    <g style={{ transition: 'opacity 220ms ease' }} opacity={ghost ? 0.3 : 1}>
      <polygon points={toPoints(leftFace)} fill={fillLeft} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={toPoints(rightFace)} fill={fillRight} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      {/* Tramado diagonal: marca el bloque vivo sin depender sólo del color. */}
      {hatch && !dimmed && (
        <polygon points={toPoints(rightFace)} fill={`url(#${hatchId})`} stroke="none" />
      )}
      <polygon points={toPoints(topFace)} fill={fillTop} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
    </g>
  )
}

/**
 * Etiquetas, cubitos y pies de cada bloque.
 *
 * Van en una SEGUNDA pasada, por encima de todos los cuerpos. Cuando se
 * pintaban junto a su bloque, el bloque de delante tapaba la etiqueta del de
 * detrás y el diagrama quedaba ilegible justo donde más importaba.
 */
/**
 * La celda de papel donde se escribe el pie de un bloque.
 *
 * Por defecto, una celda hacia delante (`y + 1`): es lo correcto para una fila
 * de caracteres, que se extiende en `x` y deja ese hueco libre. Pero las
 * barras se apilan precisamente en `y`, y ahí "una celda hacia delante" ES la
 * barra siguiente: el nombre de cada barra se pintaba dentro de su vecina y
 * desaparecía. `tab_mult` enseñaba dos barras y un solo nombre; `pgcd`
 * amontonaba `tmp` y `b` en el mismo punto. Por eso la figura declara su
 * dirección libre con `subCell` en vez de que el escenario la suponga.
 */
function subCellOf(item) {
  const { x = 0, y = 0, subCell } = item
  return { x: x + (subCell?.dx ?? 0), y: y + (subCell?.dy ?? 1) }
}

/* El rótulo de un cubo tiene que caber en la cara de arriba, que da para unos
   72 px. En monoespaciada un carácter ocupa 0,6 del cuerpo, así que el cuerpo
   máximo es 120/n. Antes era fijo —15 o 12— y `./ft_strlen "hello world"`
   pintaba un rótulo de 79 px que se salía del cubo por los dos lados.

   Suelo de 9 px: por debajo no se lee. Lo que no quepa ni así se recorta, y no
   se pierde nada, porque la cabecera del reproductor enseña la línea de
   comandos entera y la tabla de Estado el valor completo. */
const CUERPO_MIN = 9
const ANCHO_CARA = 72

export function cuerpoDeLetra(label) {
  const n = String(label).length
  if (n <= 2) return 15
  return Math.max(CUERPO_MIN, Math.min(12, Math.floor(ANCHO_CARA / 0.6 / n)))
}

export function recortado(label) {
  const t = String(label)
  const caben = Math.floor(ANCHO_CARA / (0.6 * CUERPO_MIN))
  return t.length <= caben ? t : t.slice(0, caben - 1) + '…'
}

function BlockDecor({ item, dimmed }) {
  const { x = 0, y = 0, z = 0, h = 1, label, sub, tone = 'base', pips = 0 } = item
  const pie = subCellOf(item)
  const { center } = facesOf(x, y, z, h)
  const accent = tone === 'accent'
  const ghost = tone === 'ghost'

  const textFill = dimmed ? 'var(--ink-faint)' : accent ? '#fff' : 'var(--ink)'
  const hasLabel = label !== undefined && label !== null && label !== ''

  return (
    <g style={{ transition: 'opacity 220ms ease' }} opacity={ghost ? 0.45 : 1}>
      {pips > 0 && <Pips n={pips} center={center} dimmed={dimmed} />}

      {hasLabel && (
        <text
          x={center.sx}
          y={center.sy + (pips > 0 ? TILE_H * 0.42 : 1)}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={cuerpoDeLetra(label)}
          fontWeight="600"
          fill={textFill}
          style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
        >
          {recortado(label)}
        </text>
      )}

      {/* El pie va DEBAJO del bloque, sobre el papel, no sobre una cara:
          encima de la cara en color no había contraste suficiente. */}
      {sub !== undefined && sub !== null && sub !== '' && (
        <text
          x={project(pie.x, pie.y).sx}
          y={project(pie.x, pie.y).sy + TILE_H * 0.7}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={dimmed ? 'var(--ink-faint)' : accent ? 'var(--accent-ink)' : 'var(--ink-soft)'}
          style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', pointerEvents: 'none' }}
        >
          {sub}
        </text>
      )}
    </g>
  )
}


/* ── Una llamada (pastilla + línea guía) ────────────────────────────────────*/

function Callout({ item, dimmed }) {
  const { x = 0, y = 0, z = 0, text, dx = 90, dy = -52, tone = 'base' } = item
  const anchor = project(x, y, z)
  const px = anchor.sx + dx
  const py = anchor.sy + dy

  const accent = tone === 'accent'
  const bg = dimmed ? 'var(--surface-sunk)' : accent ? 'var(--accent)' : 'var(--ink)'
  const fg = dimmed ? 'var(--ink-faint)' : '#fff'
  const w = Math.max(34, String(text).length * 7.6 + 18)

  return (
    <g style={{ transition: 'opacity 220ms ease' }} opacity={dimmed ? 0.45 : 1}>
      <line x1={anchor.sx} y1={anchor.sy} x2={px - w / 2} y2={py} stroke={bg} strokeWidth="1.5" />
      <circle cx={anchor.sx} cy={anchor.sy} r="3.5" fill={bg} />
      <rect x={px - w / 2} y={py - 12} width={w} height="24" rx="7" fill={bg} />
      <text
        x={px} y={py + 1}
        textAnchor="middle" dominantBaseline="middle"
        fontSize="12" fontWeight="600" fill={fg}
        style={{ pointerEvents: 'none' }}
      >
        {text}
      </text>
    </g>
  )
}

/* ── Rejilla de fondo ───────────────────────────────────────────────────────*/

function Grid({ cols, rows }) {
  const lines = []
  for (let i = 0; i <= cols; i++) {
    const a = project(i, 0), b = project(i, rows)
    lines.push(<line key={`c${i}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} />)
  }
  for (let j = 0; j <= rows; j++) {
    const a = project(0, j), b = project(cols, j)
    lines.push(<line key={`r${j}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} />)
  }
  return <g stroke="var(--iso-grid)" strokeWidth="1" opacity="0.9">{lines}</g>
}

/* ── Escenario ──────────────────────────────────────────────────────────────*/

/**
 * @param {object}   props
 * @param {Array}    props.items   bloques y llamadas de la escena
 * @param {Set|Array|null} [props.focus] claves de los elementos resaltados.
 *        Si se indica, TODO lo demás se apaga. Es el mecanismo central:
 *        una sola escena y cada paso ilumina una parte distinta.
 * @param {string}   [props.caption] pie de figura, una línea
 * @param {boolean}  [props.grid=true]
 */
export default function IsometricStage({
  items = [],
  focus = null,
  caption = null,
  grid = true,
  gridCols = 0,
  gridRows = 0,
  className = '',
  height = 380,
  title = 'Diagrama del algoritmo',
}) {
  const uid = useId().replace(/:/g, '')
  const hatchId = `hatch-${uid}`

  const focusSet = useMemo(() => {
    if (!focus) return null
    return focus instanceof Set ? focus : new Set(focus)
  }, [focus])

  // Pintar de atrás hacia delante para que los bloques se solapen bien.
  // Las llamadas van siempre encima de todos los bloques.
  const blocks = useMemo(
    () =>
      items
        .filter((it) => it.type !== 'callout')
        .map((it, i) => ({ ...it, _k: it.key ?? `b${i}` }))
        .sort((a, b) => (a.x + a.y + (a.z || 0)) - (b.x + b.y + (b.z || 0))),
    [items]
  )
  const callouts = useMemo(
    () => items.filter((it) => it.type === 'callout').map((it, i) => ({ ...it, _k: it.key ?? `c${i}` })),
    [items]
  )

  // Encuadre automático: se calcula la caja que ocupan los elementos y se
  // añade margen. Así una escena de 3 celdas y otra de 40 se ven igual de bien.
  const viewBox = useMemo(() => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    const touch = (sx, sy) => {
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy
    }
    for (const it of items) {
      const h = it.type === 'callout' ? 0 : (it.h ?? 1)
      const { topFace, leftFace, rightFace } = facesOf(it.x ?? 0, it.y ?? 0, it.z ?? 0, h)
      for (const face of [topFace, leftFace, rightFace]) for (const [a, b] of face) touch(a, b)
      if (it.sub) {
        /* El ancho se calcula a partir del texto, como ya se hacía con las
           callouts. Con un ±34 fijo, un subtítulo de veinte caracteres se salía
           del encuadre por la izquierda y se veía «ode→next» en vez de
           «node→next». Se vio en una captura: ningún test mira el recorte. */
        const c = subCellOf(it)
        const f = project(c.x, c.y)
        const w = Math.max(68, String(it.sub).length * 7 + 12)
        touch(f.sx - w / 2, f.sy + TILE_H + 6)
        touch(f.sx + w / 2, f.sy + TILE_H + 6)
      }
      if (it.pips) touch(project(it.x ?? 0, it.y ?? 0).sx, project(it.x ?? 0, it.y ?? 0, it.z ?? 0).sy - h * LIFT - TILE_H - 14)
      if (it.type === 'callout') {
        const p = project(it.x ?? 0, it.y ?? 0, it.z ?? 0)
        const w = Math.max(34, String(it.text).length * 7.6 + 18)
        touch(p.sx + (it.dx ?? 90) - w / 2, p.sy + (it.dy ?? -52) - 14)
        touch(p.sx + (it.dx ?? 90) + w / 2, p.sy + (it.dy ?? -52) + 14)
      }
    }
    if (!Number.isFinite(minX)) return { caja: '-200 -140 400 280', ancho: 400, alto: 280 }
    const pad = 26
    const ancho = maxX - minX + pad * 2
    const alto = maxY - minY + pad * 2
    return { caja: `${minX - pad} ${minY - pad} ${ancho} ${alto}`, ancho, alto }
  }, [items])

  /* El encuadre ya se ajusta al contenido, pero el lienzo medía 380 px de alto
     SIEMPRE y `meet` estira el dibujo hasta llenarlo. Una escena de una sola
     variable —`fizzbuzz` no tiene más que su `i`— salía como un cubo gigante
     de 380 px con un número dentro, y debajo quedaba media pantalla en blanco.
     Nada se entiende mejor por estar más grande: lo que se entiende mejor es
     tener el pie de foto y el código cerca, y para eso hace falta el sitio.
     Así que `height` deja de ser una medida fija para ser un techo.

     MATIZ, MEDIDO CONTRA LA REFERENCIA
     ----------------------------------
     Lo que sí era demasiado estricto es «no pasar del tamaño natural». En
     `byte-sized-algorithms` el lienzo mide 640x672 en todas sus lecciones, un
     escenario fijo y grande; aquí `rot_13` dibujaba 452 px en una columna de
     552 y dejaba el resto en blanco, porque 452 es el ancho natural de su
     viewBox y ahí paraba.

     El margen de 1,5x usa ese sitio sin reeditar el problema de antes: el
     techo de alto sigue siendo `height`, así que una escena de una variable
     no se convierte en un cubo de media pantalla —crece como mucho la mitad,
     y solo si hay hueco horizontal de verdad. */
  const anchoMax = Math.min(viewBox.ancho * 1.5, 980)

  const isDim = (key) => focusSet !== null && !focusSet.has(key)

  return (
    <figure className={`m-0 ${className}`}>
      <svg
        viewBox={viewBox.caja}
        role="img"
        aria-label={caption || title}
        style={{
          width: '100%',
          maxWidth: anchoMax,
          height: 'auto',
          maxHeight: height,
          margin: '0 auto',
          display: 'block',
        }}
      >
        <defs>
          <pattern id={hatchId} width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--accent)" strokeWidth="3.5" opacity="0.75" />
          </pattern>
        </defs>

        {grid && gridCols > 0 && gridRows > 0 && <Grid cols={gridCols} rows={gridRows} />}

        {/* 1 · cuerpos, de atrás hacia delante */}
        {blocks.map((it) => (
          <BlockBody key={`body-${it._k}`} item={it} dimmed={isDim(it._k)} hatchId={hatchId} />
        ))}
        {/* 2 · etiquetas y cubitos, por encima de todos los cuerpos */}
        {blocks.map((it) => (
          <BlockDecor key={`decor-${it._k}`} item={it} dimmed={isDim(it._k)} />
        ))}
        {/* 3 · llamadas, siempre lo más alto */}
        {callouts.map((it) => (
          <Callout key={it._k} item={it} dimmed={isDim(it._k)} />
        ))}
      </svg>
      {caption && (
        <figcaption className="mt-1 text-center text-[11px] text-ink-faint">{caption}</figcaption>
      )}
    </figure>
  )
}
