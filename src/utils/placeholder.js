/* ─────────────────────────────────────────────────────────────────────────────
   El archivo con el que arranca el alumno.

   POR QUÉ ESTÁ AQUÍ Y NO DENTRO DE LA PÁGINA
   ------------------------------------------
   Estaba incrustado en `PracticeMode.jsx` y decía una mentira a 19 de los 56
   ejercicios: `exercise.funcionesPermitidas?.join(', ') || 'write'`. Una lista
   vacía se une en `''`, que es falsy, así que todo ejercicio que NO autoriza
   ninguna función anunciaba `write` y arrancaba con un `#include <unistd.h>`
   que sobra. Quien se fiara del esqueleto suspendía la moulinette.

   Fuera también el nombre del ejercicio: ya está en la cabecera de la página y
   en la pestaña del editor. Repetirlo una tercera vez dentro del propio archivo
   no informa de nada.
   ──────────────────────────────────────────────────────────────────────────── */

/** Qué cabecera hace falta para cada función autorizada. */
const CABECERA = {
  write: 'unistd.h',
  read: 'unistd.h',
  malloc: 'stdlib.h',
  free: 'stdlib.h',
  atoi: 'stdlib.h',
  exit: 'stdlib.h',
  printf: 'stdio.h',
}

/** Los `#include` que piden las funciones autorizadas, sin repetir y en orden. */
export function includesPara(funciones = []) {
  const vistos = []
  for (const fn of funciones) {
    const h = CABECERA[String(fn).toLowerCase()]
    if (h && !vistos.includes(h)) vistos.push(h)
  }
  return vistos
}

const CUERPO = {
  programa: 'int main(int ac, char **av)\n{\n\t// Tu código aquí\n\t(void)ac;\n\t(void)av;\n\treturn (0);\n}\n',
  funcion: '// Escribe tu función aquí.\n// El main de pruebas lo añade la plataforma al compilar.\n',
}

/**
 * El contenido inicial del editor para un ejercicio.
 *
 * @param {{tipoEntrega?: string, funcionesPermitidas?: string[]}|null} exercise
 */
export function getPlaceholder(exercise) {
  if (!exercise) return '// Tu código aquí\n'

  const fns = exercise.funcionesPermitidas || []
  const cabeceras = includesPara(fns)

  const partes = []
  if (cabeceras.length) partes.push(cabeceras.map((h) => `#include <${h}>`).join('\n') + '\n\n')
  // Sin funciones autorizadas se dice, porque es lo que más se incumple sin
  // querer; con ellas se listan, que es lo que hay que tener a mano al escribir.
  partes.push(fns.length ? `/* Permitido: ${fns.join(', ')} */\n\n` : '/* Sin funciones autorizadas: solo C puro. */\n\n')
  partes.push(CUERPO[exercise.tipoEntrega === 'programa' ? 'programa' : 'funcion'])

  return partes.join('')
}
