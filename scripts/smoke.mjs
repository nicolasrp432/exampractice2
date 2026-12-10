/* ─────────────────────────────────────────────────────────────────────────────
   Abre la aplicación de verdad y falla si algo revienta.

   POR QUÉ EXISTE
   --------------
   Un `ReferenceError: scenario is not defined` llegó a estar publicado en
   `/fundamentos`: el visor de Stack Frames se llevaba por delante la página
   entera —pantalla en blanco, no un hueco—, en el pilar «Stack y Heap» y en la
   pestaña Laboratorio 3D. Nada lo vio:

     · `vite build` no resuelve identificadores, así que compila sin rechistar.
     · `npm run validate` mira los datos, no el código.
     · `npm test` prueba funciones puras: ningún test renderiza un componente.
     · El proyecto no tiene eslint, que es quien habría cantado `no-undef`.

   Este guion es la red que faltaba, y no añade ni una dependencia: Playwright
   ya está en la máquina. Visita cada ruta, cada pestaña de la ficha de
   ejercicio y cada pestaña de Fundamentos, y falla si la consola suelta un
   error o si la página se queda sin contenido.

   CÓMO SE USA
   -----------
     npm run build
     npx vite preview --port 4173 &
     node scripts/smoke.mjs

   No está en `npm test` porque necesita un servidor levantado; `npm test` tiene
   que seguir siendo instantáneo y sin red.
   ──────────────────────────────────────────────────────────────────────────── */

import pw from '/opt/node-tools/node_modules/playwright/index.js'

const BASE = process.env.SMOKE_BASE || 'http://localhost:4173'

/** Errores de consola que no son culpa de la aplicación. */
const RUIDO = [
  /favicon/i,
  /manifest/i,
  /Download the React DevTools/i,
  /\[vite\]/i,
]

const esRuido = (t) => RUIDO.some((r) => r.test(t))

const RUTAS = [
  '/',
  '/fundamentos',
  '/herramientas',
  '/progreso',
  '/palacio',
  '/flashcards',
  '/examen',
  '/ejercicios/1',
  '/ejercicios/4',
  '/ejercicio/ft_strlen',
  '/ejercicio/sort_list',
  '/practicar/ft_strlen',
  '/leccion/repeat_alpha',
]

const fallos = []

function engancha(pag, donde) {
  const errores = []
  pag.on('console', (m) => {
    if (m.type() !== 'error') return
    const t = m.text()
    if (!esRuido(t)) errores.push(t.slice(0, 300))
  })
  pag.on('pageerror', (e) => errores.push(`[excepción] ${String(e).slice(0, 300)}`))
  return () => {
    for (const e of errores) fallos.push(`${donde} · ${e}`)
    errores.length = 0
  }
}

const nav = await pw.chromium.launch()
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } })
const pag = await ctx.newPage()

for (const ruta of RUTAS) {
  const vuelca = engancha(pag, ruta)
  await pag.goto(BASE + ruta, { waitUntil: 'networkidle' })
  await pag.waitForTimeout(700)
  const texto = (await pag.locator('body').innerText()).trim()
  if (texto.length < 40) fallos.push(`${ruta} · la página se queda prácticamente vacía`)
  vuelca()
  console.log(`  ${ruta.padEnd(26)} ${texto.length.toString().padStart(6)} car.`)
}

// Las pestañas no son rutas: hay que pulsarlas para que se monte su contenido,
// y es justo ahí donde vivía el fallo que motivó este guion.
async function pestanas(ruta, selector, etiqueta) {
  await pag.goto(BASE + ruta, { waitUntil: 'networkidle' })
  await pag.waitForTimeout(600)
  // Se pulsa POR POSICIÓN, no por nombre: un nombre puede llevar saltos de
  // línea o comillas y componer un selector con él es pedir una inyección de
  // CSS. Y tras cada clic se vuelve a la ruta, porque un clic puede navegar.
  const total = await pag.locator(selector).count()
  for (let i = 0; i < total; i++) {
    const diana = pag.locator(selector).nth(i)
    if (!(await diana.isVisible().catch(() => false))) continue
    const n = (await diana.getAttribute('aria-label')) || (await diana.innerText()).trim().split('\n')[0] || `#${i}`
    const vuelca = engancha(pag, `${ruta} [${n}]`)
    try {
      await diana.click({ timeout: 5000 })
      await pag.waitForTimeout(1600)
      const texto = (await pag.locator('body').innerText()).trim()
      if (texto.length < 40) fallos.push(`${ruta} [${n}] · la página se queda vacía al pulsar`)
    } catch (e) {
      fallos.push(`${ruta} [${n}] · no se puede pulsar: ${String(e).slice(0, 120)}`)
    }
    vuelca()
    console.log(`  ${ruta} · ${etiqueta}: ${n}`)
    // Un clic puede navegar (el botón «Aleatorio» abre un ejercicio al azar);
    // se vuelve siempre, para que el siguiente índice se refiera a esta página.
    if (!pag.url().endsWith(ruta)) {
      await pag.goto(BASE + ruta, { waitUntil: 'networkidle' })
      await pag.waitForTimeout(600)
    }
  }
}

await pestanas('/ejercicio/ft_strlen', '[role="tab"]', 'pestaña')
// `main button`, no `button` a secas: la cabecera y la barra lateral salen en
// todas las rutas y ya se cargan en el recorrido de arriba; aquí interesan los
// mandos de ESTA página, que son los que montan contenido nuevo.
await pestanas('/fundamentos', 'main button', 'botón')

// Recorridos de dos clics: el fallo que motivó este guion vivía DENTRO de una
// pestaña, en un botón que solo existe una vez abierta. Un barrido de un nivel
// no lo habría pillado.
const SECUENCIAS = [
  ['/fundamentos', ['Laboratorio 3D', 'Memoria & Punteros 3D']],
  ['/fundamentos', ['Laboratorio 3D', 'Stack Frames & Funciones 3D']],
  ['/fundamentos', ['Laboratorio 3D', 'Interruptores de Bits 3D']],
  ['/fundamentos', ['Laboratorio 3D', 'Listas Enlazadas 3D']],
  ['/ejercicio/print_bits', ['Lógica', 'Ver la solución oficial ejecutándose']],
  ['/ejercicio/ft_strlen', ['GDB', 'Sesión comentada']],
  ['/ejercicio/sort_list', ['Lógica', 'Ver la solución oficial ejecutándose']],
  ['/ejercicio/do_op', ['main.c']],
  // Los tres pilares que no tenian apoyo visual, cada uno con su ejercicio.
  ['/fundamentos', ['5. El Código ASCII', 'Ver la solución oficial ejecutándose']],
  ['/fundamentos', ['7. El Esqueleto de un Programa', 'Ver la solución oficial ejecutándose']],
  ['/fundamentos', ['8.', 'Ver la solución oficial ejecutándose']],
  ['/fundamentos', ['1. Memoria RAM y Punteros']],
]

for (const [ruta, pasos] of SECUENCIAS) {
  const vuelca = engancha(pag, `${ruta} → ${pasos.join(' → ')}`)
  await pag.goto(BASE + ruta, { waitUntil: 'networkidle' })
  await pag.waitForTimeout(600)
  let bien = true
  for (const nombre of pasos) {
    const porEtiqueta = pag.locator(`[role="tab"][aria-label="${nombre}"]`).first()
    const diana = (await porEtiqueta.count())
      ? porEtiqueta
      : pag.getByRole('button', { name: nombre }).first()
    try {
      await diana.click({ timeout: 6000 })
      await pag.waitForTimeout(2200)
    } catch (e) {
      fallos.push(`${ruta} → ${nombre} · no se puede pulsar: ${String(e).slice(0, 120)}`)
      bien = false
      break
    }
  }
  if (bien) {
    const texto = (await pag.locator('body').innerText()).trim()
    if (texto.length < 40) fallos.push(`${ruta} → ${pasos.join(' → ')} · la página se queda vacía`)
  }
  vuelca()
  console.log(`  ${ruta} → ${pasos.join(' → ')}`)
}

await nav.close()

console.log('')
if (fallos.length) {
  console.log(`\u001b[31m\u001b[1m✗ ${fallos.length} fallo(s)\u001b[0m`)
  for (const f of fallos) console.log('   ' + f)
  process.exit(1)
}
console.log('\u001b[32m\u001b[1m✓ Sin errores de consola en ninguna ruta ni pestaña\u001b[0m')
