#!/usr/bin/env node
// Compila la solución de referencia de cada ejercicio y le pasa TODOS sus tests.
//
// Para qué sirve:
//   1. Demuestra que el paso de argumentos funciona (modo --via-shell reproduce
//      exactamente lo que hace la capa Judge0 en producción).
//   2. Audita los datos: si un `salida` esperado está mal escrito, salta aquí.
//
// Uso:
//   node scripts/verify-solutions.mjs                # argv como array (servidor local)
//   node scripts/verify-solutions.mjs --via-shell    # argv por shell (Judge0)
//   node scripts/verify-solutions.mjs --raw-join     # argv unido por espacios (el BUG)
//   node scripts/verify-solutions.mjs --only ft_strlen,repeat_alpha
//
import { execFile, execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, readFileSync} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readdirSync } from 'node:fs'
import { promisify } from 'node:util'

const run = promisify(execFile)
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

const argv = process.argv.slice(2)
const MODE = argv.includes('--raw-join') ? 'raw-join'
  : argv.includes('--via-shell') ? 'via-shell'
  : 'array'
const onlyArg = argv.find((a) => a.startsWith('--only'))
const ONLY = onlyArg ? (onlyArg.split('=')[1] || argv[argv.indexOf(onlyArg) + 1] || '').split(',').filter(Boolean) : null

const RANK02 = argv.includes('--rank02')

// Los casos derivados del tester.sh oficial. Viven fuera de `src/` a propósito:
// son 422 casos que solo sirven para verificar aquí, y dentro de `src/` se iban
// al navegador del alumno sin que nada los leyera (146 KB).
const testsRank02 = RANK02
  ? JSON.parse(readFileSync(join(ROOT, 'scripts/data/testsRank02.json'), 'utf8'))
  : {}

const { buildFullCode } = await import(join(ROOT, 'src/utils/testHarnesses.js'))
const { toShellArgString } = await import(join(ROOT, 'src/utils/shellArgs.js'))

// ── Cargar ejercicios ────────────────────────────────────────────────────────
const base = join(ROOT, 'src/data/exercises')
const exercises = []
for (const lvl of readdirSync(base)) {
  for (const f of readdirSync(join(base, lvl))) {
    const mod = await import(join(base, lvl, f))
    exercises.push(mod.default)
  }
}
exercises.sort((a, b) => (a.nivel - b.nivel) || a.id.localeCompare(b.id))

const selected = exercises.filter((e) => !ONLY || ONLY.includes(e.id))

// ── Ejecutar ─────────────────────────────────────────────────────────────────
const dir = mkdtempSync(join(tmpdir(), 'verify-'))
let exOk = 0, exFail = 0, exSkip = 0
let tOk = 0, tFail = 0
const failures = []

for (const ex of selected) {
  const version = ex.versiones?.find((v) => v.recomendada) || ex.versiones?.[0]
  if (!version?.codigo) { exSkip++; continue }

  const full = buildFullCode(ex.id, ex.tipoEntrega, version.codigo)
  const src = join(dir, `${ex.id}.c`)
  const bin = join(dir, ex.id)
  writeFileSync(src, full)

  try {
    execFileSync('gcc', ['-Wall', '-Wextra', '-Werror', src, '-o', bin], { stdio: 'pipe' })
  } catch (err) {
    exFail++
    failures.push({ id: ex.id, kind: 'compile', detail: String(err.stderr || err).slice(0, 400) })
    continue
  }

  let exercisePassed = true
  // Para `funcion`, la salida esperada del tester.sh incluye el formato del
  // main DEL TESTER (`ft_strlen("...") = 91`), no el de nuestro harness (`91`).
  // Compararlos solo mide que los dos mains son distintos, que ya lo sabemos.
  // Los de tipo `programa` sí son comparables: ahí el programa ES la salida.
  const casos = RANK02
    ? (ex.tipoEntrega === 'programa' ? testsRank02[ex.id] || [] : [])
    : (ex.tests || [])
  if (RANK02 && !casos.length) { exSkip++; continue }
  for (const test of casos) {
    const args = (test.entrada || []).map(String)
    let stdout = ''
    try {
      if (MODE === 'array') {
        ;({ stdout } = await run(bin, args, { timeout: 5000, encoding: 'utf8' }))
      } else {
        const argString = MODE === 'raw-join' ? args.join(' ') : toShellArgString(args)
        ;({ stdout } = await run('/bin/sh', ['-c', `${bin} ${argString}`], { timeout: 5000, encoding: 'utf8' }))
      }
    } catch (err) {
      stdout = err.stdout ?? ''
    }
    if (stdout === test.salida) { tOk++ } else {
      tFail++
      exercisePassed = false
      if (failures.filter((f) => f.id === ex.id).length < 2) {
        failures.push({
          id: ex.id, kind: 'test', test: test.id || test.descripcion,
          args, expected: test.salida, got: stdout,
        })
      }
    }
  }
  exercisePassed ? exOk++ : exFail++
}

rmSync(dir, { recursive: true, force: true })

// ── Informe ──────────────────────────────────────────────────────────────────
const label = { 'array': 'argv como ARRAY (servidor local)', 'via-shell': 'argv por SHELL entrecomillado (Judge0, ya arreglado)', 'raw-join': 'argv UNIDO POR ESPACIOS (el bug original)' }[MODE]
  + (RANK02 ? '  ·  casos del tester.sh oficial' : '')
console.log(`\nModo: ${label}\n`)
console.log(`Ejercicios  ✓ ${exOk}   ✗ ${exFail}   (sin solución: ${exSkip})`)
console.log(`Tests       ✓ ${tOk}   ✗ ${tFail}   de ${tOk + tFail}`)
if (tOk + tFail > 0) console.log(`Aprobados   ${((tOk / (tOk + tFail)) * 100).toFixed(1)} %`)

if (failures.length) {
  console.log(`\nPrimeros fallos:`)
  for (const f of failures.slice(0, 12)) {
    if (f.kind === 'compile') {
      console.log(`  ✗ ${f.id} — NO COMPILA\n      ${f.detail.split('\n').slice(0, 3).join('\n      ')}`)
    } else {
      const show = (s) => JSON.stringify(s ?? '').slice(0, 60)
      console.log(`  ✗ ${f.id} · ${f.test}`)
      console.log(`      args=${JSON.stringify(f.args)}  esperado=${show(f.expected)}  obtenido=${show(f.got)}`)
    }
  }
  if (failures.length > 12) console.log(`  … y ${failures.length - 12} más`)
}
console.log()
process.exit(tFail > 0 || exFail > 0 ? 1 : 0)
