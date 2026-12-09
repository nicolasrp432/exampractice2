import { charRow, callout, pointer, displayChar } from '@/components/iso/scenes'

const WORD = 'abc'

const repeatOf = (ch) => {
  if (ch >= 'a' && ch <= 'z') return ch.charCodeAt(0) - 97 + 1
  if (ch >= 'A' && ch <= 'Z') return ch.charCodeAt(0) - 65 + 1
  return 1
}

/** Cadena de salida hasta haber procesado `upto` caracteres de la entrada. */
function outputUpto(word, upto) {
  let out = ''
  for (let i = 0; i < upto && i < word.length; i++) out += word[i].repeat(repeatOf(word[i]))
  return out
}

/** Entrada arriba (carril 0) y salida delante (carril 2), ambas planas. */
function scene(activeIndex, { showOutput = true, upto = null } = {}) {
  const produced = upto === null ? activeIndex : upto
  const items = [
    ...charRow(WORD, {
      y: 0,
      prefix: 'in',
      toneOf: (_c, i) => (i === activeIndex ? 'accent' : 'base'),
      subOf: (c, i) => (i === activeIndex ? `×${repeatOf(c)}` : undefined),
    }),
  ]
  if (showOutput) {
    const out = outputUpto(WORD, produced)
    const startOfActive = outputUpto(WORD, Math.max(0, activeIndex)).length
    items.push(
      ...charRow(out, {
        y: 2,
        prefix: 'out',
        terminator: false,
        toneOf: (_c, i) => (i >= startOfActive ? 'accent' : 'base'),
      })
    )
    if (out.length === 0) {
      items.push({ key: 'outempty', x: 0, y: 2, h: 1, label: '', tone: 'ghost' })
    }
  }
  return items
}

const CODE = `#include <unistd.h>

int	main(int argc, char **argv)
{
	int	i;
	int	j;
	int	repeat;
	char	c;

	if (argc != 2)
	{
		write(1, "\\n", 1);
		return (0);
	}
	i = 0;
	while (argv[1][i])
	{
		c = argv[1][i];
		if (c >= 'a' && c <= 'z')
			repeat = c - 'a' + 1;
		else if (c >= 'A' && c <= 'Z')
			repeat = c - 'A' + 1;
		else
			repeat = 1;
		j = 0;
		while (j < repeat)
		{
			write(1, &c, 1);
			j++;
		}
		i++;
	}
	write(1, "\\n", 1);
	return (0);
}`

export default {
  id: 'repeat_alpha',
  titulo: 'repeat_alpha',
  idea: 'Cada letra se repite tantas veces como su posición en el alfabeto.',
  entrada: WORD,
  code: CODE,

  steps: [
    {
      tag: 'IDEA',
      titulo: 'Qué entra y qué sale',
      cuerpo: 'Entra una cadena. Sale la misma cadena, pero cada letra repetida tantas veces como su posición en el alfabeto: a una vez, b dos, c tres.',
      // La firma: es la línea donde se declara lo que entra. Estaba vacía, y
      // un panel de código sin nada encendido —cuando los otros seis pasos sí
      // encienden algo— se lee como que el resalte está roto.
      lines: [3],
      scene: () => scene(-1, { upto: WORD.length }),
      focus: null,
      datos: [
        { label: 'argv[1]', valor: `"${WORD}"` },
        { label: 'salida', valor: `"${outputUpto(WORD, WORD.length)}"` },
      ],
      caption: 'Arriba la entrada, delante la salida.',
    },
    {
      tag: 'GUARDA',
      titulo: 'Exactamente un argumento',
      cuerpo: 'El programa necesita un argumento y solo uno. argc los cuenta incluyendo el nombre del programa, así que un argumento significa argc igual a 2.',
      aviso: 'Si no, se imprime solo un salto de línea. Ni mensaje de error ni nada más.',
      lines: [10, 11, 12, 13, 14],
      scene: () => [
        { key: 'a0', x: 0, y: 0, h: 1, label: './rp', tone: 'base', sub: 'argv[0]' },
        { key: 'a1', x: 1, y: 0, h: 1, label: WORD, tone: 'accent', hatch: true, sub: 'argv[1]' },
        callout('k', 1, 0, 'argc = 2', { dx: 110, dy: -62 }),
      ],
      focus: null,
      datos: [{ label: 'argc', valor: '2', activo: true }, { label: 'condición', valor: 'argc != 2 → salir' }],
      caption: 'argc cuenta también el nombre del programa.',
    },
    {
      tag: 'BUCLE',
      titulo: 'Recorrer hasta el \\0',
      cuerpo: 'El índice i empieza en 0 y avanza mientras argv[1][i] no sea el byte nulo. Ese \\0 es el único freno: en C nadie guarda la longitud aparte.',
      lines: [15, 16],
      scene: () => [
        ...charRow(WORD, { y: 0, prefix: 'in', toneOf: (_c, i) => (i === 0 ? 'accent' : 'base') }),
        pointer('pi', 0, 0, 'i = 0'),
      ],
      focus: null,
      datos: [{ label: 'i', valor: '0', activo: true }, { label: 'parada', valor: "argv[1][i] == '\\0'" }],
      caption: 'El centinela \\0 marca el final.',
    },
    {
      tag: 'FÓRMULA',
      titulo: "repeat = c - 'a' + 1",
      cuerpo: "Restar 'a' convierte la letra en su distancia desde la a: la a da 0, la b da 1. Sumar 1 la convierte en posición: a es 1, b es 2, c es 3.",
      aviso: 'Sin el +1 la a se repetiría cero veces y desaparecería de la salida.',
      lines: [18, 19, 20],
      scene: () => [
        ...charRow(WORD, {
          y: 0, prefix: 'in',
          toneOf: (_c, i) => (i === 1 ? 'accent' : 'base'),
          pipsOf: (c, i) => (i === 1 ? repeatOf(c) : 0),
        }),
        callout('k', 1, 0, "'b' - 'a' + 1 = 2", { dx: 124, dy: -66 }),
      ],
      focus: null,
      datos: [
        { label: 'c', valor: "'b'" },
        { label: "c - 'a'", valor: '1' },
        { label: 'repeat', valor: '2', activo: true },
      ],
      caption: 'Los cubitos encima son las repeticiones.',
    },
    {
      tag: 'RAMAS',
      titulo: 'Mayúsculas y símbolos',
      cuerpo: "Una mayúscula usa 'A' como origen, así que A es 1 igual que la a. Lo que no es letra no se repite: sale una sola vez.",
      aviso: 'Olvidar el else deja repeat con el valor de la vuelta anterior.',
      lines: [21, 22, 23, 24],
      scene: () => {
        const demo = 'bZ;'
        return [
          ...charRow(demo, {
            y: 0, prefix: 'in', terminator: false,
            toneOf: () => 'base',
            pipsOf: (c) => repeatOf(c),
            subOf: (c) => (c >= 'a' && c <= 'z' ? "- 'a'" : c >= 'A' && c <= 'Z' ? "- 'A'" : 'else'),
          }),
        ]
      },
      focus: null,
      datos: [
        { label: "'b' minúscula", valor: '2' },
        { label: "'Z' mayúscula", valor: '26' },
        { label: "';' símbolo", valor: '1', activo: true },
      ],
      caption: 'Tres ramas, tres resultados distintos.',
    },
    {
      tag: 'ESCRITURA',
      titulo: 'Escribir y avanzar',
      cuerpo: 'Un bucle interno escribe el carácter repeat veces, byte a byte. Al terminar, i avanza y se repite el proceso con la siguiente letra.',
      lines: [26, 27, 28, 29, 30, 31, 32],
      scene: () => [...scene(1, { upto: 2 }), pointer('pi', 1, 0, 'i = 1')],
      focus: null,
      datos: [
        { label: 'i', valor: '1' },
        { label: 'repeat', valor: '2' },
        { label: 'escrito', valor: '"abb"', activo: true },
      ],
      caption: 'La salida crece a medida que avanza i.',
    },
    {
      tag: 'CIERRE',
      titulo: 'El salto de línea final',
      cuerpo: 'Cuando i llega al \\0 el bucle termina. Queda un último write con el salto de línea, fuera del bucle. Va siempre, incluso con la cadena vacía.',
      aviso: 'Meterlo dentro del bucle imprime un salto por cada letra.',
      lines: [34, 35],
      scene: () => [
        ...scene(-1, { upto: WORD.length }),
        { key: 'nl', x: outputUpto(WORD, WORD.length).length, y: 2, h: 1, label: '↵', tone: 'accent', hatch: true },
        callout('k', outputUpto(WORD, WORD.length).length, 2, 'write(1, "\\n", 1)', { dx: 110, dy: -58 }),
      ],
      focus: null,
      datos: [{ label: 'salida', valor: `"${outputUpto(WORD, WORD.length)}\\n"`, activo: true }],
      caption: 'El salto de línea cierra la salida.',
    },
  ],
}
