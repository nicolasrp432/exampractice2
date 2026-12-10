/* ─────────────────────────────────────────────────────────────────────────────
   El recorrido visual de la solución oficial, para CADA ejercicio.

   POR QUÉ NO SE ESCRIBEN A MANO
   -----------------------------
   `repeat_alpha` tiene una lección escrita a mano: 209 líneas de prosa, escenas
   y datos. Excelente, y hay 55 ejercicios más. Escribir 55 deprisa habría
   repetido el error que este proyecto ya arrastraba en dos sitios —plantillas
   genéricas disfrazadas de contenido propio—, y una explicación equivocada con
   pinta de autoridad es peor que ninguna: el alumno no tiene cómo saber que le
   están mintiendo.

   EL INTENTO QUE FALLÓ, Y QUÉ ENSEÑÓ
   ----------------------------------
   El primer plan fue emparejar cada línea de `desglose` con su línea real del
   código (vía `anotarTraza`) y guardar el estado en ese instante. Salieron
   6 de 56. El motivo: `desglose.lineas[].codigo` a veces es prosa
   —«cuenta cuántas palabras hay»— y no código literal, así que no hay nada con
   qué emparejarla. Rellenar esos huecos por aproximación habría sido volver a
   inventar, en menor escala.

   LO QUE SÍ SE HACE
   -----------------
   Ejecutar de verdad la solución oficial de cada ejercicio con un caso de
   prueba representativo y guardar su traza. Ni una palabra inventada: son los
   valores que toma ESE código. En el navegador la pinta el mismo `TraceScene`
   que ya usa el alumno sobre su propio código, así que:

     · la explicación de cada línea sigue saliendo de `desglose` por el mismo
       camino de siempre (`anotarTraza`/`notaPara`), y solo aparece donde de
       verdad casa;
     · el dibujo es el mismo que verá luego con su código;
     · y funciona sin compilador, que es lo que permite ofrecerlo ANTES de
       escribir nada y en un despliegue estático.

   La traza se submuestrea: se prefieren los pasos en los que algo cambió, con
   un tope por ejercicio. Y como el alumno ve una selección, el resaltado de
   «esto acaba de cambiar» se recalcula sobre los pasos que SÍ se ven: si no,
   señalaría cambios respecto a un paso que nadie llegó a mirar.

   Uso:  node scripts/gen-lecciones.mjs [--check] [--solo id1,id2]
   ──────────────────────────────────────────────────────────────────────────── */
import { readdirSync, writeFileSync, readFileSync, mkdtempSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { shellQuote, toShellArgString } from '../src/utils/shellArgs.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)
const CHECK = argv.includes('--check')
const soloArg = argv.find((a) => a.startsWith('--solo'))
const SOLO = soloArg
  ? (soloArg.split('=')[1] || argv[argv.indexOf(soloArg) + 1] || '').split(',').filter(Boolean)
  : null

/** Tope de pasos por ejercicio: por encima, ni se lee ni cabe en el bundle. */
const TOPE = 48
/** Por debajo de esto el recorrido no enseña nada y no se emite. */
const MINIMO = 4
// Vueltas seguidas de una misma línea que se conservan antes de colapsar.
const REPES = 3
/** Largo cómodo de recorrer con el deslizador, para desempatar casos. */
const LEGIBLE = 24

const { buildFullCode } = await import(join(ROOT, 'src/utils/testHarnesses.js'))
const { instrument } = await import(join(ROOT, 'src/utils/tracer/instrumenter.js'))
const { parseTraceStream } = await import(join(ROOT, 'src/utils/tracer/traceParser.js'))

const base = join(ROOT, 'src/data/exercises')
const exercises = []
for (const lvl of readdirSync(base)) {
  for (const f of readdirSync(join(base, lvl))) exercises.push((await import(join(base, lvl, f))).default)
}

const ANCLAS = await cargarAnclas()
exercises.sort((a, b) => a.nivel - b.nivel || a.id.localeCompare(b.id))

const SALIDA = join(ROOT, 'src/data/lecciones')
const dir = mkdtempSync(join(tmpdir(), 'lecciones-'))

/**
 * Ejecutar el binario con unos argumentos y devolver su traza.
 *
 * El entrecomillado POSIX importa: sin él, un argumento con espacios
 * —`"hola mundo"`, que es media docena de tests— llega al programa partido en
 * dos, y es exactamente el fallo que el alumno veía al compilar `strobe`.
 */
function correr(bin, dir, id, args, full) {
  const errFile = join(dir, `${id}.err`)
  const outFile = join(dir, `${id}.out`)
  const cmd = [shellQuote(bin), toShellArgString(args)].filter(Boolean).join(' ')
  try {
    execFileSync('bash', ['-c', `${cmd} 2>${JSON.stringify(errFile)} >${JSON.stringify(outFile)}`], { stdio: 'pipe' })
  } catch { /* un código de salida distinto de 0 no invalida la traza */ }
  const stderr = existsSync(errFile) ? readFileSync(errFile, 'utf8') : ''
  const stdout = existsSync(outFile) ? readFileSync(outFile, 'utf8') : ''
  const pasos = (parseTraceStream(stderr, full).steps || []).filter((p) => Number.isInteger(p.line))
  return { stdout, pasos }
}

/**
 * Elegir el caso de prueba MIDIENDO cuánto del algoritmo recorre.
 *
 * Antes se cogía el primer test de tipo `normal` con salida. Para
 * `sort_int_tab` eso era `1 2 3` → `1 2 3`: una ordenación que no intercambia
 * nada, porque la entrada ya venía ordenada. No es falso, pero como ejemplo no
 * sirve de nada —el alumno ve el bucle girar y el `if` del intercambio no
 * entra nunca—, y la heurística no tenía forma de saberlo.
 *
 * Ahora se ejecutan todos los casos y gana el que toca más líneas distintas
 * del código: un caso que se salta la rama interesante pierde por definición.
 * A igualdad de cobertura gana el más corto, que se lee mejor.
 */
function mejorCaso(ex, bin, dir, full) {
  const casos = (ex.tests || []).filter((t) => t && Array.isArray(t.entrada))

  const ejecutados = casos.map((t) => {
    const args = t.entrada.map(String)
    const { stdout, pasos } = correr(bin, dir, ex.id, args, full)
    return {
      args,
      stdout,
      pasos,
      cobertura: new Set(pasos.map((p) => `${p.functionName}:${p.line}`)).size,
      // Salió sin encontrar nada: `(null)`, vacío. Recorre mucho y enseña poco.
      fallido: !stdout.trim() || stdout.trim() === '(null)',
      // Un argumento vacío o cero suele saltarse el algoritmo por la puerta de
      // atrás: `pgcd 0 5` devuelve 5 sin aplicar Euclides ni una vez.
      //
      // Y dos formas más de entrada trivial, las dos vistas midiendo por qué
      // `inter` y `union` elegían el peor caso que tenían:
      //
      //  · ARGUMENTOS REPETIDOS. `inter hello hello` hace que la pregunta «¿está
      //    este carácter en la otra cadena?» responda que sí SIEMPRE, así que la
      //    rama que de verdad decide no se ve nunca. La cobertura de líneas no
      //    lo detecta porque esa rama vive en un `&&`, no en una línea propia.
      //
      //  · SALIDA = SUMA DE LAS ENTRADAS. Si lo que sale mide lo mismo que todo
      //    lo que entró, la función no descartó nada. `union abc xyz` imprime
      //    `abcxyz`: una concatenación, con el descarte de repetidos —que es
      //    TODO el ejercicio— sin ocurrir ni una vez.
      //
      //    Esa segunda SOLO para cadenas, y el motivo lo dio una medición: con
      //    números, que las longitudes coincidan es casualidad. `lcm 4 6` da
      //    `12` —dos cifras, igual que «46»— y la regla lo descartaba a favor
      //    de `lcm 2 3`, que son coprimos y por tanto el caso MENOS
      //    interesante de un mínimo común múltiplo. Contar caracteres solo
      //    dice algo donde los caracteres son el dato.
      degenerado:
        args.length === 0 ||
        args.some((a) => a === '' || a === '0') ||
        (args.length > 1 && new Set(args).size < args.length) ||
        (args.length > 1 &&
          args.every((a) => Number.isNaN(Number(a))) &&
          stdout.trim().length === args.join('').length) ||
        // 4. El caso identidad: la salida es el argumento tal cual. En un
        //    ejercicio de TRANSFORMAR no enseña nada, porque no se ve ninguna.
        //    `swap_bits 170` (10101010) y `swap_bits 255` son simétricos: el
        //    byte sale igual que entró y el dibujo no cambia en ningún compás.
        (args.length === 1 && stdout.trim() === args[0].trim()),
    }
  })

  // La cobertura sola tiene un punto ciego: un caso que encuentra lo que busca
  // y sale pronto toca MENOS líneas que uno que recorre todo y no encuentra
  // nada, así que `ft_strpbrk` elegía el que imprime `(null)`. Se descartan
  // primero los casos que no llegan a un resultado, y solo entre los que
  // quedan se mide. Es un orden de preferencias, no una demostración: si todos
  // los casos de un ejercicio son del tipo descartado, se usan igualmente.
  const filtros = [(c) => !c.fallido && !c.degenerado, (c) => !c.fallido, () => true]
  let candidatos = []
  for (const filtro of filtros) {
    candidatos = ejecutados.filter(filtro)
    if (candidatos.length) break
  }

  // Con la misma cobertura gana el que mejor se lee. Antes ganaba el más
  // corto, y para `ft_strlen` eso elegía `"a"` teniendo `"hello world"` a
  // mano: una sola iteración no deja ver que haya un bucle. Cincuenta
  // tampoco, así que no gana el más largo: gana el más cercano a LEGIBLE.
  const distancia = (c) => Math.abs(c.pasos.length - LEGIBLE)

  // Y si tambien empatan ahi, gana el que trae MAS argumentos. El caso que lo
  // pide es `paramsum`, que suma `argc - 1`: no tiene bucle, asi que ejecutar
  // `./a.out a` y `./a.out 1 2 3 4 5` toca las mismas lineas y da las mismas
  // nueve pasos. Empatado todo, ganaba el primero de la lista —un solo
  // argumento— y la leccion de un ejercicio sobre CONTAR argumentos enseñaba
  // uno. Los argumentos se dibujan en el escenario, asi que mas argumentos es
  // literalmente mas dibujo, y aqui ademas es el tema del ejercicio.
  const mejorQue = (c, m) => {
    if (c.cobertura !== m.cobertura) return c.cobertura > m.cobertura
    if (distancia(c) !== distancia(m)) return distancia(c) < distancia(m)
    return c.args.length > m.args.length
  }

  /* Y por encima de todo lo anterior, lo que diga el ejercicio.
     Las métricas de arriba son buenas donde hay ramas que cubrir. Donde no las
     hay no distinguen nada: `swap_bits` es un `return` de una línea, así que
     sus seis casos tocan las MISMAS líneas y dan los MISMOS pasos. Ganaba el
     primero de la lista, `1`, cuyo byte es 00000001: con un solo bit encendido
     el intercambio de cuartetos no se ve, y además la lección quedaba
     contando una cosa mientras el quiz del mismo ejercicio pregunta por 0x41.
     Ningún número automático sabe eso. Un `casoLeccion` con el id del test lo
     dice en una línea, y si el id no existe se avisa en vez de callar. */
  if (ex.casoLeccion) {
    const pedido = ejecutados.find((c, k) => casos[k]?.id === ex.casoLeccion)
    if (pedido) return pedido
    console.warn(`  ! ${ex.id}: casoLeccion '${ex.casoLeccion}' no está en tests`)
  }

  let mejor = null
  for (const c of candidatos) if (!mejor || mejorQue(c, mejor)) mejor = c
  return mejor
}

/**
 * Elegir qué pasos se enseñan. Devuelve los ÍNDICES originales.
 *
 * ANTES SE SUBMUESTREABA, Y ESTABA MAL
 * ------------------------------------
 * Se repartían los pasos interesantes a lo largo de la traza. Suena razonable
 * y producía recorridos imposibles: en `fizzbuzz` se leían tres «entra en
 * ft_putnbr» seguidos sin volver nunca, y la `i` del bucle saltaba de 1 a 4 y
 * de 4 a 19. El submuestreo tira justo los pasos que no cambian nada —y los
 * retornos no cambian nada—, así que se cargaba la estructura de llamadas. El
 * alumno no veía una traza recortada: veía un programa que no puede existir.
 * Pasaba en 13 de los 56 ejercicios, y precisamente en los difíciles:
 * `ft_split`, `flood_fill`, `sort_list`, `union`, `inter`.
 *
 * LO QUE SE HACE AHORA
 * --------------------
 * Un tramo CONTIGUO desde el principio, más el último paso. Un tramo contiguo
 * siempre es coherente: ningún valor salta, ninguna llamada se queda sin su
 * retorno. Se pierde el medio, y se dice: el hueco se marca en pantalla con
 * cuántos pasos se omiten. Ver bien las primeras ocho vueltas de un bucle
 * enseña el mecanismo; ver cuarenta y ocho fotos descolocadas no enseña nada.
 */
/**
 * Colapsar las repeticiones SEGUIDAS de una misma línea.
 *
 * El tramo contiguo desde el principio es coherente, pero tiene un coste que
 * se midió tarde: `inter` y `union` empiezan poniendo a cero un array de 256
 * posiciones con `seen[i++] = 0`, una sola línea. Esas 256 vueltas se comían
 * los 48 pasos del presupuesto y el recorrido guardado NUNCA llegaba al
 * algoritmo: el alumno abría el depurador de esos dos ejercicios y veía
 * cuarenta y dos fotos de un array llenándose de ceros.
 *
 * Una línea repetida N veces seguidas enseña su mecanismo en las dos primeras
 * vueltas y en la última. Lo de en medio es la misma línea con otro número, y
 * el `s` del paso siguiente declara cuántas vueltas se saltan, así que el
 * hueco se dice en pantalla en lugar de disimularse.
 *
 * Solo afecta a bucles de UNA sentencia: en un cuerpo con dos líneas los pasos
 * alternan y no hay repetición seguida que colapsar.
 */
function colapsar(pasos, repes) {
  const fuera = new Set()
  const mismaLinea = (a, b) =>
    a.line === b.line && (a.functionName || 'main') === (b.functionName || 'main')
  let i = 0
  while (i < pasos.length) {
    let j = i
    while (j + 1 < pasos.length && mismaLinea(pasos[i], pasos[j + 1])) j++
    // Se quedan las `repes - 1` primeras y la última.
    for (let k = i + repes - 1; k < j; k++) fuera.add(k)
    i = j + 1
  }
  return pasos.map((_, k) => k).filter((k) => !fuera.has(k))
}

/**
 * Reparto del presupuesto por FUNCIÓN, cuando el tramo contiguo deja alguna
 * sin visitar ni una vez.
 *
 * El tramo contiguo tiene un punto ciego: si lo primero que hace el programa es
 * un bucle largo, se come los 48 pasos antes de llegar al algoritmo. Medido
 * sobre los 56, le pasa a UNO: `flood_fill` gasta sus 48 pasos dentro de
 * `make_area` —el copiador de rejilla del arnés— y `fill`, `flood_fill`,
 * `print_area` y `free_area` no aparecen en la traza. La lección del ejercicio
 * más difícil del nivel 4 no enseñaba su algoritmo.
 *
 * Aquí la regla es «toda función que se ejecuta sale en la lección», y esta
 * función se aplica exactamente cuando esa regla se incumple. No es un caso
 * especial para `flood_fill`: es la regla, allí donde muerde.
 *
 * El reparto es por llenado de agua: se sirve primero a las funciones con menos
 * pasos —que caben enteras— y lo que no gastan engorda la cuota de las demás,
 * así que `main` y el bucle largo se quedan con el resto en vez de con todo.
 * Dentro de cada función, el mismo criterio que fuera: el principio seguido y
 * el último paso, que es donde está el resultado.
 */
/**
 * Muestreo uniforme: `cuota` pasos repartidos a lo largo de `lista`, con el
 * último SIEMPRE dentro. Coger un prefijo (los primeros n−1 y el último) era
 * más simple y estaba mal: en una función tres veces más larga que su cuota
 * desaparecía su mitad final, y con ella el bucle de copia de `extract_word`,
 * que es justo lo que explica el compás COPIAR de `ft_split`.
 */
function muestrear(lista, cuota) {
  if (lista.length <= cuota) return [...lista]
  const salto = lista.length / cuota
  const salen = []
  for (let i = 0; i < cuota; i++) salen.push(lista[Math.floor(i * salto)])
  const ultimo = lista[lista.length - 1]
  if (salen[salen.length - 1] !== ultimo) salen[salen.length - 1] = ultimo
  return salen
}

/**
 * Reparto por función: se sirve primero a las que menos piden, y ninguna se
 * queda sin al menos un paso. Lo usan los dos caminos que tienen que repartir
 * un presupuesto —el reparto general y el relleno de lo que no es la función
 * principal—, así que vive en un sitio y no en dos.
 */
function repartirPorFuncion(claves, deQuien, tope) {
  const orden = []
  const porFn = new Map()
  for (const k of claves) {
    const fn = deQuien(k)
    if (!porFn.has(fn)) { porFn.set(fn, []); orden.push(fn) }
    porFn.get(fn).push(k)
  }
  const cola = [...orden].sort((a, b) => porFn.get(a).length - porFn.get(b).length)
  let resto = tope
  let quedan = cola.length
  const elegidos = []
  for (const fn of cola) {
    const suyos = porFn.get(fn)
    const cuota = Math.max(1, Math.floor(resto / quedan))
    elegidos.push(...muestrear(suyos, cuota))
    resto -= Math.min(suyos.length, cuota)
    quedan--
  }
  return [...new Set(elegidos)].sort((a, b) => a - b)
}

/**
 * Cuánto del presupuesto se lleva la función de la que va el ejercicio.
 *
 * El tramo contiguo premia lo que se ejecuta ANTES, y lo que se ejecuta antes
 * es el arnés: el `push_back` que monta la lista. En `ft_list_remove_if` eso
 * daba 30 pasos al arnés y 3 a la función del ejercicio, con la recursión
 * entera —que es TODO el ejercicio— fuera de la traza. Y el reparto por
 * funciones tampoco lo arreglaba, porque solo entra cuando alguna función se
 * queda sin visitar, y aquí todas se visitaban.
 *
 * La regla: la función que se llama como el ejercicio se queda con la mitad
 * del presupuesto como mínimo. No es una métrica, es una prioridad declarada,
 * y es la correcta: el arnés no se evalúa en el examen.
 */
function reservarPrincipal(pasos, indices, tope, principal) {
  if (!principal) return null
  const suyos = indices.filter((k) => (pasos[k].functionName || 'main') === principal)
  if (!suyos.length) return null
  /* «Cabe» no es «entra»: con 16 pasos propios y un tope de 48 cabían de sobra,
     y aun así el tramo contiguo los dejaba fuera porque el arnés iba delante.
     La cuota es todo lo suyo si llega a la mitad del presupuesto, y la mitad si
     se pasa. */
  // Repartidos a lo largo de su propia ejecución, no solo el principio.
  const mios = muestrear(suyos, Math.max(1, Math.floor(tope / 2)))

  /* Y el resto del presupuesto, REPARTIDO entre las demás funciones. Con un
     corte contiguo, `cmp_int` —que se llama al final— se quedaba sin un solo
     paso y el compás que habla de ella apuntaba al vacío. */
  const otros = indices.filter((k) => (pasos[k].functionName || 'main') !== principal)
  const sitio = Math.max(0, tope - mios.length)
  const resto = repartirPorFuncion(otros, (k) => pasos[k].functionName || 'main', sitio)
  return [...new Set([...mios, ...resto])].sort((a, b) => a - b)
}

/**
 * Los pasos que un guion NECESITA, resueltos con la misma regla que `pasoDe()`
 * usa en la aplicación: la `vez`-ésima vuelta por una línea, o el primer paso
 * que la pasa de largo si la línea no tiene sondeo.
 *
 * POR QUÉ ESTO EXISTE
 * Sin esto, el presupuesto decide a ciegas y a veces tira justo el paso que un
 * compás explica; el compás cae en el paso 0 y el recorrido retrocede. Lo
 * descubrí tres veces seguidas, cada una tocando el muestreo a mano para que
 * pasara el test de un ejercicio y rompiendo el de otro. El muestreo no puede
 * adivinar qué línea importa: los guiones ya lo dicen, y basta con leerlos.
 *
 * Guardar las `vez` PRIMERAS vueltas de cada línea anclada, y no solo la que
 * toca, es lo que hace exacta la correspondencia: si en la traza completa la
 * tercera vuelta por la línea 13 es la que pide el compás, en la traza guardada
 * sigue siendo la tercera, porque las dos anteriores también están.
 */
function pasosDeAnclas(pasos, indices, anclas) {
  if (!anclas?.length) return []
  const topes = new Map()
  for (const a of anclas) topes.set(a.linea, Math.max(topes.get(a.linea) || 0, a.vez))
  const fuerza = new Set()
  for (const [linea, vez] of topes) {
    const vueltas = indices.filter((k) => pasos[k].line === linea)
    if (vueltas.length) {
      for (const k of vueltas.slice(0, vez)) fuerza.add(k)
      continue
    }
    const pasa = indices.find((k) => pasos[k].line > linea)
    if (pasa !== undefined) fuerza.add(pasa)
  }
  return [...fuerza]
}

/**
 * Las anclas de cada guion: `{linea, vez}` por compás. Se leen del guion, que
 * es la única fuente de verdad sobre qué paso explica cada compás.
 */
async function cargarAnclas() {
  const dir = new URL('../src/data/guiones/', import.meta.url)
  const mapa = new Map()
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.js') && n !== 'index.js')) {
    const guion = (await import(new URL(f, dir))).default
    if (!guion?.compases) continue
    mapa.set(
      f.replace(/\.js$/, ''),
      guion.compases
        .map((c) => ({ linea: c.en?.linea ?? c.lineas?.[0], vez: Math.max(1, c.en?.vez || 1) }))
        .filter((a) => Number.isInteger(a.linea))
    )
  }
  return mapa
}

function elegir(pasos, tope, principal = null, anclas = null) {
  if (pasos.length <= tope) return pasos.map((_, i) => i)
  const colapsados = colapsar(pasos, REPES)
  if (colapsados.length <= tope) return colapsados

  // Lo que los compases explican no entra en el sorteo: entra siempre.
  const obligados = new Set(pasosDeAnclas(pasos, colapsados, anclas))
  const reducidos = colapsados.filter((k) => !obligados.has(k))
  const sitio = Math.max(0, tope - obligados.size)
  const cerrar = (elegidos) =>
    [...new Set([...obligados, ...elegidos])].sort((a, b) => a - b)
  if (reducidos.length <= sitio) return cerrar(reducidos)
  tope = sitio

  // Primero, que la función del ejercicio tenga sitio de sobra.
  const reservado = reservarPrincipal(pasos, reducidos, tope, principal)
  if (reservado) return cerrar(reservado)

  // El tramo contiguo de siempre sobre lo que queda…
  const contiguo = [...reducidos.slice(0, tope - 1), reducidos[reducidos.length - 1]]
  // …salvo que deje alguna función sin visitar: entonces se reparte.
  const todas = new Set(pasos.map((p) => p.functionName || 'main'))
  const vistas = new Set(contiguo.map((k) => pasos[k].functionName || 'main'))
  if (vistas.size === todas.size) return cerrar(contiguo)
  return cerrar(repartirPorFuncion(reducidos, (k) => pasos[k].functionName || 'main', tope))
}

/**
 * Recalcular «esto acaba de cambiar» sobre los pasos que se ven.
 *
 * El parser lo marca comparando con el paso inmediatamente anterior de la misma
 * función. Al submuestrear, ese paso puede no enseñarse nunca, y entonces el
 * resaltado señalaría un cambio invisible —o se perdería uno visible—. Se
 * recalcula contra el paso anterior MOSTRADO, que es lo que el alumno compara.
 */
function remarcarCambios(pasos) {
  const previo = new Map()
  return pasos.map((p) => {
    const fn = p.functionName || 'main'
    const antes = previo.get(fn)
    const variables = (p.variables || []).map((v) => ({
      ...v,
      changed: antes ? antes.get(v.name) !== v.value : true,
    }))
    previo.set(fn, new Map(variables.map((v) => [v.name, v.value])))
    return { ...p, variables }
  })
}

/**
 * Anonimizar las direcciones de memoria.
 *
 * Una dirección real (`0x7ffd0fe65198`) cambia en cada ejecución por ASLR, así
 * que el recorrido guardado nunca coincidiría consigo mismo y `--check` no
 * podría detectar una desviación de verdad. Y al alumno tampoco le dice nada:
 * lo único que importa de un puntero aquí es si es el MISMO que otro o no.
 *
 * Se sustituye cada dirección distinta por `0xa1`, `0xa2`… conservando esa
 * identidad. Siguen pareciendo direcciones a `ES_DIRECCION`, que es lo que
 * distingue un puntero de una cadena al decidir el dibujo, y son lo bastante
 * cortas como para que nadie las confunda con una real. `NULL` se queda NULL.
 */
function anonimizarDirecciones(pasos) {
  const vistas = new Map()
  const mapa = (valor) => {
    if (!/^0x[0-9a-f]+$/i.test(valor)) return valor
    if (!vistas.has(valor)) vistas.set(valor, `0xa${vistas.size + 1}`)
    return vistas.get(valor)
  }
  return pasos.map((p) => ({
    ...p,
    variables: (p.variables || []).map((v) => ({ ...v, value: mapa(String(v.value)) })),
  }))
}

const resultados = []

for (const ex of exercises.filter((e) => !SOLO || SOLO.includes(e.id))) {
  const fila = { id: ex.id, nivel: ex.nivel, pasos: 0, deOriginales: 0, motivo: '' }
  resultados.push(fila)

  const v = ex.versiones?.find((x) => x.recomendada) || ex.versiones?.[0]
  if (!v?.codigo) { fila.motivo = 'sin solución'; continue }

  const fuente = buildFullCode(ex.id, ex.tipoEntrega, v.codigo)

  let full
  try {
    full = instrument(fuente).instrumented
  } catch (e) {
    fila.motivo = 'no se instrumenta: ' + e.message
    continue
  }

  const cFile = join(dir, `${ex.id}.c`)
  const bin = join(dir, ex.id)
  writeFileSync(cFile, full)
  try {
    execFileSync('cc', ['-w', '-o', bin, cFile], { stdio: 'pipe' })
  } catch {
    fila.motivo = 'no compila instrumentado'
    continue
  }

  const elegido = mejorCaso(ex, bin, dir, full)
  if (!elegido) { fila.motivo = 'sin casos de prueba'; continue }
  const { args, stdout, pasos: todos } = elegido
  fila.deOriginales = todos.length
  fila.cobertura = elegido.cobertura
  if (todos.length < MINIMO) { fila.motivo = `solo ${todos.length} pasos trazados`; continue }

  const indices = elegir(todos, TOPE, ex.id, ANCLAS.get(ex.id))
  const pasos = anonimizarDirecciones(remarcarCambios(indices.map((i) => todos[i]))).map((p, k) => {
    // `s` = cuántos pasos originales se saltan justo antes de este. Se guarda
    // para que el recorrido pueda decirlo en pantalla en lugar de disimularlo.
    const salto = k === 0 ? 0 : indices[k] - indices[k - 1] - 1
    return {
      line: p.line,
      fn: p.functionName || 'main',
      vars: (p.variables || []).map((x) => [x.name, x.type, String(x.value), x.changed ? 1 : 0]),
      ...(salto > 0 ? { s: salto } : {}),
    }
  })

  fila.pasos = pasos.length

  const leccion = { id: ex.id, args, fuente, stdout, total: todos.length, pasos }
  const destino = join(SALIDA, `${ex.id}.json`)
  const texto = JSON.stringify(leccion) + '\n'

  if (CHECK) {
    // Comparar contra lo commiteado, no solo comprobar que se puede generar:
    // si alguien toca una solución o el instrumentador, el recorrido guardado
    // deja de corresponderse con el código y nadie se entera.
    const guardado = existsSync(destino) ? readFileSync(destino, 'utf8') : null
    if (guardado === null) fila.motivo = 'falta el archivo generado'
    else if (guardado !== texto) fila.motivo = 'el recorrido guardado ya no coincide'
  } else {
    if (!existsSync(SALIDA)) mkdirSync(SALIDA, { recursive: true })
    writeFileSync(destino, texto)
  }
}

rmSync(dir, { recursive: true, force: true })

const hechos = resultados.filter((r) => r.pasos >= MINIMO && !r.motivo)
const fallos = resultados.filter((r) => r.pasos < MINIMO || r.motivo)

for (const f of fallos) console.error(`!  ${f.id.padEnd(20)} ${f.motivo}`)
console.log(`\nrecorridos: ${hechos.length}/${resultados.length}`)
if (CHECK && fallos.length) process.exitCode = 1
if (!CHECK && hechos.length) {
  const total = hechos.reduce((a, r) => a + r.pasos, 0)
  const crudos = hechos.reduce((a, r) => a + r.deOriginales, 0)
  console.log(`${total} pasos guardados de ${crudos} ejecutados · ${(total / hechos.length).toFixed(1)} por ejercicio`)
}

export { resultados }
