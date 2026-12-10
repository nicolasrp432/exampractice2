/**
 * La forma compacta de los pasos grabados, y cómo se abre.
 *
 * POR QUÉ ESTÁ SEPARADO DE `recorridoOficial.js`
 * ----------------------------------------------
 * Esta función es pura: tuplas dentro, objetos fuera. Vivía junto al
 * `import.meta.glob` que carga las trazas, y `import.meta.glob` solo existe
 * dentro de Vite, así que el módulo entero era inimportable desde node. El
 * test lo resolvió con una copia byte a byte de esta función, y eso es peor que
 * la duplicación: el test comprobaba SU copia, no la que corre en la
 * aplicación. Si la de verdad se rompiera, el test seguiría en verde.
 *
 * Separar lo puro de lo que depende del empaquetador deja una sola
 * implementación, y es la que el test ejecuta.
 */

/**
 * Los pasos, de su forma compacta a la que usan los reproductores.
 *
 * Se guardan con `vars` como tuplas `[nombre, tipo, valor, cambió]` porque en
 * objetos con claves el fichero pesa el triple, y son 56 ficheros.
 */
export function aPasos(datos) {
  return (datos?.pasos || []).map((p) => ({
    line: p.line,
    functionName: p.fn,
    // Cuántos pasos originales se saltan justo antes de este. El recorrido lo
    // dice en pantalla: una traza con agujeros que no los declara enseña un
    // programa que no puede existir.
    salto: p.s || 0,
    variables: (p.vars || []).map(([name, type, value, changed]) => ({
      name,
      type,
      value,
      changed: changed === 1,
    })),
  }))
}
