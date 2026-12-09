/* `verificar` congela el caso contra el que está escrito este texto. No
   comprueba la prosa —eso no se puede automatizar—, pero impide que el caso
   cambie por debajo y deje el guion mintiendo. Pasó: al mejorar la elección
   automática de casos, cuatro guiones se quedaron con frases falsas y los 225
   tests siguieron en verde. Esto rompe el test y obliga a releer. */
export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["-15hello"]' && recorrido.stdout.trim() === '-15'

export default {
  titulo: 'ft_atoi',
  idea: 'Convertir texto en número: espacios fuera, signo aparte, y los dígitos acumulados en base diez.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: '«-15hello» son ocho caracteres, no un número',
      cuerpo: 'El guion es el byte 45 y el 1 es el byte 49. No hay nada numérico en la cadena: hay que construir el entero leyendo byte a byte, y decidir dónde parar.',
      lineas: [1, 2],
      en: { linea: 2 },
      pie: 'El texto de entrada, carácter a carácter.',
    },
    {
      tag: 'ARRANQUE',
      titulo: 'Dos variables, no una',
      cuerpo: 'result acumula los dígitos y sign recuerda si había un menos. Separarlos evita tener que decidir el signo en cada vuelta del bucle.',
      aviso: 'El primer while salta espacios y los blancos de \\t a \\r. El enunciado los incluye y es lo primero que se olvida.',
      lineas: [6, 7, 8, 9],
      en: { linea: 7 },
      pie: 'Los acumuladores recién inicializados.',
    },
    {
      tag: 'EL SIGNO',
      titulo: 'Se guarda y el puntero avanza',
      cuerpo: 'Al ver el menos, sign pasa a -1. Y el str++ de la línea siguiente es imprescindible: si el puntero se queda en el guion, el bucle de dígitos no arranca.',
      lineas: [10, 11, 12, 13, 14],
      en: { linea: 13 },
      pie: 'El signo ya registrado.',
    },
    {
      tag: 'PRIMER DÍGITO',
      titulo: 'result * 10 + (*str - 48)',
      cuerpo: "Restar '0' al carácter da su valor: el 1 vale 1. Y multiplicar lo acumulado por diez antes de sumar es lo que coloca cada dígito en su columna.",
      lineas: [16, 18],
      en: { linea: 18, vez: 1 },
      pie: 'El cursor en el primer dígito.',
    },
    {
      tag: 'ACUMULAR',
      titulo: 'Y el 5 convierte el 1 en 15',
      cuerpo: 'Segunda vuelta: 1 por diez son 10, más 5 son 15. El número crece por la izquierda sin que haya que saber cuántos dígitos hay.',
      lineas: [19, 20],
      en: { linea: 18, vez: 2 },
      pie: 'El acumulador con los dos dígitos.',
    },
    {
      tag: 'RETORNO',
      titulo: 'Y el signo se aplica al final',
      cuerpo: 'result vale 15 y sign vale -1: el producto da -15. Aplicar el signo al final, una sola vez, es más simple que arrastrarlo por el bucle.',
      aviso: 'El bucle para en el primer carácter que no sea dígito, y aquí se ve: str se queda en la h de «hello» y esas letras no estorban. El atoi de verdad hace lo mismo.',
      lineas: [21],
      en: { linea: 21 },
      pie: 'El número construido, antes de aplicar el signo.',
    },
  ],
}
