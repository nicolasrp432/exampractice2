import { shellQuote, toShellArgString } from './shellArgs.js'

/**
 * La línea de comandos que ejecuta el terminal del ejercicio.
 *
 * POR QUÉ ESTÁ AQUÍ Y NO EN EL SERVIDOR
 * -------------------------------------
 * Porque así se puede probar. Esto vivía dentro del manejador de la petición,
 * y el único modo de comprobar que un argumento llega intacto era levantar el
 * servidor y mirarlo a mano. Lo que no se prueba, se rompe: se rompió.
 *
 * QUÉ SE ROMPIÓ
 * -------------
 * La línea se montaba con comillas DOBLES. Dentro de comillas dobles el shell
 * sigue mirando: `$HOME` se expande y lo que hay entre acentos graves se
 * ejecuta. Un alumno probando su `ft_strlen` con el argumento `$HOME` no medía
 * esos cinco caracteres, medía la ruta expandida; y un argumento con acentos
 * graves se ejecutaba en la máquina que sirve la aplicación.
 *
 * EL CASO DE GDB
 * --------------
 * `-ex "run ARGS"` mete los argumentos DENTRO de una cadena que gdb vuelve a
 * trocear, así que hay dos niveles de entrecomillado y el nuestro desaparece.
 * Medido con el argumento de nueve espacios de `rostring`: llegaba partido en
 * nueve. Con `--args`, gdb recibe el argv de verdad por su línea de comandos y
 * lo protege él mismo antes de arrancar el programa.
 */

const GCC_42 = 'gcc -Wall -Wextra -Werror -std=c99 -g'

/**
 * @param {string} action compile | run | asan | gdb
 * @param {string} fichero nombre del .c, ya saneado por quien llama
 * @param {unknown[]} args argumentos para el programa del alumno
 * @returns {string|null} la línea para `sh -c`, o null si la acción no es nuestra
 */
export function comandoDe(action, fichero, args = []) {
  const f = shellQuote(fichero)
  const a = toShellArgString(args)
  const conArgs = (base) => (a ? `${base} ${a}` : base)

  switch (action) {
    case 'compile':
      return `${GCC_42} ${f} -o solution`
    case 'run':
      return conArgs('./solution')
    case 'asan':
      return conArgs(`gcc -fsanitize=address -g -O1 -std=c99 ${f} -o solution_asan && ./solution_asan`)
    case 'gdb':
      return conArgs(
        `gcc -g -O0 -std=c99 ${f} -o solution_gdb && ` +
          `gdb --batch -ex 'set print pretty on' -ex run -ex where -ex 'info locals' -ex quit ` +
          `--args ./solution_gdb`
      )
    default:
      return null
  }
}
