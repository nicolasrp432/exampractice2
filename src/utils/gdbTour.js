/* ─────────────────────────────────────────────────────────────────────────────
   La primera sesión de gdb, guiada, sobre el código del propio alumno.

   POR QUÉ
   -------
   El laboratorio tenía la herramienta entera —cinco botones, consola real y
   una chuleta de veinte líneas— y ninguna forma de empezar. Una chuleta es
   referencia: sirve cuando ya sabes qué buscar, y hasta entonces es más texto
   que leer. Quien nunca ha depurado no sabe que el orden es «para el programa,
   mira dónde estás, pregunta por un valor», y ese orden es justo lo que un
   listado alfabético de comandos no enseña.

   Seis misiones, cada una un comando, en el orden en que se usan de verdad.
   Se completan igual pulsando los botones que escribiendo: el objetivo no es
   teclear, es saber qué pedirle al depurador y en qué momento.

   SE COMPRUEBA SOBRE EL LOG, NO SOBRE EL ESTADO
   ---------------------------------------------
   El estado va y viene: `delete` borra los breakpoints, `quit` reinicia la
   sesión. Si una misión mirase el estado, se desmarcaría sola y el alumno
   perdería lo que ya había hecho. El log solo crece, así que lo hecho queda
   hecho.
   ──────────────────────────────────────────────────────────────────────────── */

/** Los comandos del log, cada uno con lo que respondió el depurador. */
function ejecutados(log = []) {
  const salida = []
  for (let i = 0; i < log.length; i++) {
    if (log[i]?.kind !== 'cmd') continue
    const texto = String(log[i].text || '').trim()
    const [head, ...resto] = texto.split(/\s+/)
    salida.push({
      cmd: head.toLowerCase(),
      arg: resto.join(' '),
      // Un comando que respondió con un error no cuenta como aprendido:
      // `print noexiste` enseña la respuesta de gdb, no cómo leer un valor.
      ok: log[i + 1]?.kind !== 'err',
      respuesta: log[i + 1]?.text || '',
    })
  }
  return salida
}

/** Alias cortos de gdb: `b` es `break`, `p` es `print`. */
const MISMO = {
  b: 'break', r: 'run', c: 'continue', n: 'next', s: 'step', f: 'finish',
  p: 'print', wa: 'watch', bt: 'backtrace', l: 'list', d: 'delete',
}
const normal = (c) => MISMO[c] || c

export const MISIONES = [
  {
    id: 'break',
    titulo: 'Para el programa donde te interesa',
    porque: 'Sin un breakpoint, el programa se ejecuta entero y no ves nada.',
    comando: 'break 18',
    cumplida: (hechos) => hechos.some((h) => normal(h.cmd) === 'break' && h.ok),
  },
  {
    id: 'run',
    titulo: 'Arráncalo',
    porque: 'El programa no corre hasta que se lo dices. Parará en tu breakpoint.',
    comando: 'run',
    cumplida: (hechos) => hechos.some((h) => normal(h.cmd) === 'run'),
  },
  {
    id: 'locals',
    titulo: 'Mira dónde estás',
    porque: 'Todas las variables vivas, de golpe. Es lo primero al parar.',
    comando: 'info locals',
    cumplida: (hechos) => hechos.some((h) => normal(h.cmd) === 'info' && /^locals/.test(h.arg) && h.ok),
  },
  {
    id: 'print',
    titulo: 'Pregunta por un valor concreto',
    porque: 'Comparar lo que vale con lo que creías que valía: ahí está el fallo.',
    comando: 'print i',
    // Con argumento: `print` a secas no pregunta por nada.
    cumplida: (hechos) => hechos.some((h) => normal(h.cmd) === 'print' && h.arg && h.ok),
  },
  {
    id: 'next',
    titulo: 'Avanza una línea',
    porque: 'Ver cambiar el valor línea a línea es lo que delata el error.',
    comando: 'next',
    cumplida: (hechos) => hechos.some((h) => ['next', 'step'].includes(normal(h.cmd))),
  },
  {
    id: 'watch',
    titulo: 'Que te avise cuando algo cambie',
    porque: 'Para el bucle de 300 vueltas: en vez de mirar, pide que te paren.',
    comando: 'watch i',
    cumplida: (hechos) => hechos.some((h) => normal(h.cmd) === 'watch' && h.arg && h.ok),
  },
]

/**
 * En qué punto va el alumno.
 *
 * @param {{log?: Array<{kind:string,text:string}>}} session
 * @returns {{misiones: Array<{id,titulo,porque,comando,hecha:boolean}>, hechas:number, total:number, actual:object|null}}
 */
export function progresoTour(session) {
  const hechos = ejecutados(session?.log)
  const misiones = MISIONES.map((m) => ({ ...m, hecha: m.cumplida(hechos) }))
  const hechas = misiones.filter((m) => m.hecha).length
  // La actual es la primera sin hacer, aunque haya saltado alguna por el medio:
  // el orden importa porque es el orden en que se usan.
  return { misiones, hechas, total: misiones.length, actual: misiones.find((m) => !m.hecha) ?? null }
}
