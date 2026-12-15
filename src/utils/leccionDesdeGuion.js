// Relativo y no `@/`: asi este modulo se puede importar desde `node --test`
// sin resolver el alias de Vite, que es lo que permite comprobar los 56
// guiones en el test de abajo. `sceneFromTrace` ya lo hacia igual.
import { planScene, sceneAt, textoDeValor } from './trace/sceneFromTrace.js'

/* ─────────────────────────────────────────────────────────────────────────────
   De un guion a una lección, usando la ejecución real.

   EL PROBLEMA QUE RESUELVE
   -----------------------
   La lección escrita a mano de `repeat_alpha` son 209 líneas: siete pasos,
   cada uno con su escena isométrica dibujada a mano, sus líneas de código,
   su tabla de datos y su aviso. Multiplicado por 56 son unas 11 000 líneas,
   y la parte cara —la escena— es justo la que ya sabemos construir solos:
   `sceneFromTrace` lo hace desde la traza real de los 56.

   Así que lo que se escribe a mano por ejercicio se reduce al GUION: cinco o
   siete compases, cada uno con un título, cuarenta palabras de explicación,
   una trampa y **un número de línea**. Unas veinte líneas en vez de doscientas.

   Y la escena de cada compás no se dibuja: se saca de la traza, del paso en
   el que el programa está ejecutando ESA línea. Es la diferencia entre
   explicar lo que debería pasar y enseñar lo que pasa.

   POR QUÉ EL NÚMERO DE LÍNEA Y NO EL TEXTO
   ----------------------------------------
   Lo intenté con el texto, casando `desglose.lineas[].codigo` contra la
   solución, y solo casaba el 24 %: el desglose está escrito para leerse
   —`if minúscula: n = c - 'a' + 1;`— y, cuando sí es código, la Norma 42
   prohíbe declarar e inicializar en la misma línea, así que el desglose dice
   `int i = 0;` donde la solución tiene `int i;` y más abajo `i = 0;`. Casar
   por parecido acertaría en una parte y señalaría la línea equivocada en el
   resto, que es peor que no señalar ninguna. El número lo pone quien escribe
   el guion, mirando la fuente.

   `lineas` es lo que se ilumina en el panel de código y puede incluir líneas
   sin paso de traza —el instrumentador sondea sentencias, no `while (...)`—.
   `en` dice qué paso dibujar, y admite `vez` para quedarse en la tercera
   vuelta de un bucle en vez de la primera.
   ──────────────────────────────────────────────────────────────────────────── */

/** El paso de la traza que le toca a un compás. */
export function pasoDe(pasos, compas) {
  const objetivo = compas?.en?.linea ?? compas?.lineas?.[0]
  if (!Number.isInteger(objetivo)) return null
  const vez = Math.max(1, compas?.en?.vez || 1)
  const candidatos = []
  for (let i = 0; i < pasos.length; i++) if (pasos[i].line === objetivo) candidatos.push(i)
  if (!candidatos.length) {
    // La línea no tiene sondeo —una llave, un `while`—. El paso que mejor la
    // representa es el primero que la pasa de largo: el cuerpo del bucle, la
    // primera sentencia del bloque.
    for (let i = 0; i < pasos.length; i++) if (pasos[i].line > objetivo) return i
    return null
  }
  return candidatos[Math.min(vez, candidatos.length) - 1]
}

/** La tabla de datos de un compás: lo que vale cada variable en ese paso. */
export function datosDe(paso, compas, recorrido = null) {
  if (compas?.datos) return compas.datos
  const vars = (paso?.variables || [])
    // `argv` es una dirección y `argc` un número que no cambia: en la tabla
    // ocupan sitio y no dicen nada cuando ya hay variables del algoritmo.
    .filter((v) => v.name !== 'argv' && v.name !== 'argc')
    .map((v) => ({ label: v.name, valor: String(textoDeValor(v) ?? v.value), activo: Boolean(v.changed) }))
  if (vars.length > 0) return vars
  const args = recorrido?.args || []
  const fallback = [{ label: 'argc', valor: String(args.length + 1), activo: false }]
  args.forEach((a, idx) => {
    fallback.push({
      label: `argv[${idx + 1}]`,
      valor: JSON.stringify(String(a)),
      activo: idx === 0,
    })
  })
  return fallback
}

/**
 * @param {object} guion     `{ titulo, idea, compases: [...] }`
 * @param {object} recorrido el JSON de `src/data/lecciones/<id>.json`
 * @param {Array}  pasos     el resultado de `aPasos(recorrido)`
 * @returns la lección en la forma que consume `LessonView`, o null.
 */
export function construirLeccion(guion, recorrido, pasos) {
  if (!guion?.compases?.length || !recorrido || !pasos?.length) return null
  const plan = planScene(pasos, { fuente: recorrido.fuente, args: recorrido.args })

  const steps = guion.compases.map((c) => {
    const i = pasoDe(pasos, c)
    const paso = i === null ? null : pasos[i]
    return {
      tag: c.tag,
      titulo: c.titulo,
      cuerpo: c.cuerpo,
      aviso: c.aviso,
      lines: c.lineas || [],
      // Una función, no un array: `LessonView` la llama al pintar, igual que
      // hacen las lecciones escritas a mano.
      //
      // `compas.escena` la sustituye cuando la traza NO tiene el dato. El caso
      // que lo motiva es `flood_fill`: su rejilla es un `char *zone[]` en el
      // código, y el instrumentador solo guarda de ella la dirección
      // (`0xa2`), así que sus seis compases dibujaban un contador. El dato
      // existe —está en el literal que el alumno tiene en el panel de código,
      // dos dedos a la izquierda del dibujo— pero no pasa por la traza.
      //
      // Esto no es una puerta para inventar escenas: la lección escrita a mano
      // de `repeat_alpha` ya construye las suyas así, y lo que se hace aquí es
      // dejar que el formato corto llegue donde llega el largo. Quien use el
      // hueco tiene que poder señalar de dónde sale cada caja.
      // Se le pasa también el recorrido: así una escena propia saca los
      // argumentos y la salida de los datos grabados en vez de repetirlos como
      // constantes dentro del guion, que es una copia más que puede quedarse
      // vieja sin que nadie lo note.
      scene: c.escena ? () => c.escena(paso, recorrido) : () => (paso ? sceneAt(plan, paso) : []),
      datos: datosDe(paso, c, recorrido),
      caption: c.pie,
    }
  })

  return { titulo: guion.titulo, idea: guion.idea, code: recorrido.fuente, steps }
}
