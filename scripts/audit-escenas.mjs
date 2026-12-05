/* ─────────────────────────────────────────────────────────────────────────────
   ¿Qué dibuja el recorrido visual en CADA UNO de los 56 ejercicios?

   Hasta ahora se daba por bueno que, como la escena sale de la traza real, cada
   ejercicio tendría la suya. Esto lo comprueba: compila la solución oficial con
   el instrumentador, la ejecuta con sus propios argumentos, lee la traza y
   pregunta a `planScene` qué pensaba dibujar.

   Uso:  node scripts/audit-escenas.mjs  [--solo id1,id2]  [--json]
   ──────────────────────────────────────────────────────────────────────────── */
import { readdirSync, writeFileSync, mkdtempSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)
const soloArg = argv.find((a) => a.startsWith('--solo'))
const SOLO = soloArg ? (soloArg.split('=')[1] || argv[argv.indexOf(soloArg) + 1] || '').split(',').filter(Boolean) : null

const { buildFullCode } = await import(join(ROOT, 'src/utils/testHarnesses.js'))
const { instrument } = await import(join(ROOT, 'src/utils/tracer/instrumenter.js'))
const { parseTraceStream, attachOutputToLastStep } = await import(join(ROOT, 'src/utils/tracer/traceParser.js'))
const { planScene, sceneAt, pareceDeBits } = await import(join(ROOT, 'src/utils/trace/sceneFromTrace.js'))

const base = join(ROOT, 'src/data/exercises')
const exercises = []
for (const lvl of readdirSync(base)) {
  for (const f of readdirSync(join(base, lvl))) exercises.push((await import(join(base, lvl, f))).default)
}
exercises.sort((a, b) => (a.nivel - b.nivel) || a.id.localeCompare(b.id))

const dir = mkdtempSync(join(tmpdir(), 'escenas-'))
const filas = []

for (const ex of exercises.filter((e) => !SOLO || SOLO.includes(e.id))) {
  const v = ex.versiones?.find((x) => x.recomendada) || ex.versiones?.[0]
  const fila = { id: ex.id, nivel: ex.nivel, tipo: ex.tipoEntrega, estado: '', carriles: 0, cursores: 0, barras: 0, pasos: 0, nota: '' }
  filas.push(fila)
  if (!v?.codigo) { fila.estado = 'sin-solucion'; continue }

  // Un caso 'normal' con salida, no el primero que haya: el primero puede ser
  // un caso de error que sale del programa a las dos líneas, y entonces lo que
  // se mide es ese atajo, no el ejercicio.
  const caso = ex.tests?.find((t) => t.tipo === 'normal' && t.salida && t.salida.trim())
    || ex.tests?.find((t) => t.salida && t.salida.trim())
    || ex.tests?.[0]
  const args = (caso?.entrada || []).map(String)
  let full
  try {
    // `instrument` devuelve {instrumented, lineMap, ...}, no una cadena.
    full = instrument(buildFullCode(ex.id, ex.tipoEntrega, v.codigo)).instrumented
  } catch (e) { fila.estado = 'instrumentar-falla'; fila.nota = String(e).slice(0, 90); continue }
  if (typeof full !== 'string' || !full.trim()) { fila.estado = 'instrumentar-falla'; continue }

  const src = join(dir, `${ex.id}.c`)
  const bin = join(dir, ex.id)
  writeFileSync(src, full)
  try {
    execFileSync('gcc', ['-w', src, '-o', bin], { stdio: 'pipe' })
  } catch (e) { fila.estado = 'no-compila'; fila.nota = String(e.stderr || e).slice(0, 90); continue }

  let stdout = '', stderr = ''
  try {
    const r = execFileSync(bin, args, { timeout: 5000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    stdout = r
  } catch (e) {
    stdout = e.stdout || ''
    stderr = e.stderr || ''
    if (!e.stderr) { fila.estado = 'no-ejecuta'; fila.nota = String(e.message || e).slice(0, 90); continue }
  }
  // execFileSync devuelve stderr aparte solo al fallar; en el camino feliz hay
  // que pedirlo con el spawn de abajo.
  if (!stderr) {
    const { spawnSync } = await import('node:child_process')
    const r = spawnSync(bin, args, { timeout: 5000, encoding: 'utf8' })
    stdout = r.stdout || ''
    stderr = r.stderr || ''
  }

  // `parseTraceStream` devuelve {steps}, no un array.
  let pasos = parseTraceStream(stderr, full).steps || []
  pasos = attachOutputToLastStep(pasos, stdout) || pasos
  fila.pasos = pasos.length
  if (!pasos.length) { fila.estado = 'sin-traza'; continue }

  const plan = planScene(pasos.filter((p) => Number.isInteger(p.line)), { bits: pareceDeBits(v.codigo), args })
  fila.carriles = plan.carriles?.length || 0
  fila.cursores = plan.indices?.length || 0
  fila.barras = (plan.contadores?.length || 0) + (plan.caracteres?.length || 0)

  // La pregunta no es si hay cursor, es si el dibujo CAMBIA. Para Euclides,
  // dos números encogiendo son el dibujo correcto y no llevan cursor; en
  // `ft_atoi` el carril se va acortando solo. Un dibujo que no se mueve entre
  // pasos no enseña nada, lleve lo que lleve dentro.
  const utiles = pasos.filter((x) => Number.isInteger(x.line))
  const muestras = new Set()
  for (let k = 0; k < 12 && k < utiles.length; k++) {
    const paso = utiles[Math.floor((k * (utiles.length - 1)) / Math.max(1, Math.min(11, utiles.length - 1)))]
    try { muestras.add(JSON.stringify(sceneAt(plan, paso))) } catch { /* se cuenta como igual */ }
  }
  fila.cuadros = muestras.size

  // Un dibujo quieto solo es un fallo si el PROGRAMA se movía. `swap_bits` es
  // `return ((octet << 4) | (octet >> 4));`: una expresion, ninguna variable
  // cambia de valor en toda la traza. Ahi el dibujo quieto es fiel, y exigirle
  // movimiento empujaria a inventarlo. Se mide aparte, no se aprueba colando.
  const porNombre = new Map()
  for (const paso of utiles) {
    for (const v2 of paso.variables || []) {
      if (!porNombre.has(v2.name)) porNombre.set(v2.name, new Set())
      porNombre.get(v2.name).add(String(v2.value))
    }
  }
  const dibujadas = [...(plan.carriles || []), ...(plan.indices || []), ...(plan.contadores || []), ...(plan.caracteres || [])]
  fila.seMueveElEstado = dibujadas.some((d) => (porNombre.get(d.nombre)?.size || 0) > 1)

  fila.estado = plan.vacio
    ? 'VACIO'
    : muestras.size > 1
      ? 'ok'
      : fila.seMueveElEstado
        ? 'ESTATICO'
        : 'quieto'
}

export { filas }

if (process.env.AUDIT_ESCENAS_SILENCIO) {
  // Importado desde un test: ya están las filas, no hace falta imprimir nada.
} else if (argv.includes('--json')) {
  console.log(JSON.stringify(filas, null, 1))
} else {
  const ancho = Math.max(...filas.map((f) => f.id.length))
  for (const f of filas) {
    const marca = f.estado === 'ok' ? ' ' : '!'
    console.log(`${marca} ${String(f.nivel)} ${f.id.padEnd(ancho)}  ${f.estado.padEnd(17)} carriles:${String(f.carriles).padStart(2)} cursores:${String(f.cursores).padStart(2)} barras:${String(f.barras).padStart(2)} cuadros:${String(f.cuadros ?? 0).padStart(2)} pasos:${String(f.pasos).padStart(4)}  ${f.nota}`)
  }
  const por = {}
  for (const f of filas) por[f.estado] = (por[f.estado] || 0) + 1
  console.log('\n' + Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join('  ·  '))
}
