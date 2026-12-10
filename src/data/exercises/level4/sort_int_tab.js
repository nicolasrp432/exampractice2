export default {
  id: 'sort_int_tab',
  nombre: 'sort_int_tab',
  nivel: 4,
  dificultad: 'medio',
  tipoEntrega: 'funcion',
  archivosEsperados: ['sort_int_tab.c'],
  funcionesPermitidas: [],

  subject: `Assignment name  : sort_int_tab
Expected files   : sort_int_tab.c
Allowed functions:
--------------------------------------------------------------------------------

Write the following function:

void sort_int_tab(int *tab, unsigned int size);

It must sort (in-place) the 'tab' int array, that contains exactly 'size'
members, in ascending order.

Doubles must be preserved.

Input is always coherent.`,

  // Subject literal del repo rank02 (sub.txt). Útil para comparar con
  // el subject didáctico activo y para la pestaña "Examen real".
  subjectReal: `Assignment name  : sort_int_tab
Expected files   : sort_int_tab.c
Allowed functions:
--------------------------------------------------------------------------------

Write the following function:

void sort_int_tab(int *tab, unsigned int size);

It must sort (in-place) the 'tab' int array, that contains exactly 'size'
members, in ascending order.

Doubles must be preserved.

Input is always coherent.`,

  descripcion: 'Función que ordena in-place un array de enteros en orden ascendente, conservando duplicados.',

  palacio: {
    habitacion: 'garaje',
    mueble: 'mesa de herramientas',
    personaje: 'El Mecánico de Burbujas',
    emoji: '🧰',
    historia: `El Mecánico mira parejas de números sobre la mesa.
Si una pareja está al revés, las intercambia y vuelve a empezar.
Repite hasta que ya no hay ningún intercambio pendiente.
Los duplicados se quedan exactamente donde toca en el orden final.`,
    anclas: [
      'swap si tab[i] > tab[i + 1]',
      'repetir hasta que no haya cambios',
      'orden ascendente',
    ],
  },

  herramientas: ['arrays', 'swap'],

  campayoMetodo: {
    feynman: `La función ordena un array de enteros de menor a mayor.
Usa bubble sort: recorre el array comparando pares de elementos adyacentes.
Si el de la izquierda es mayor que el de la derecha, los intercambia.
Repite el proceso hasta que en toda una pasada no hace ningún intercambio.
Al terminar, el array está ordenado.`,
    datosPuros: [
      { elemento: 'void sort_int_tab(int *tab, int size)', nota: 'ordena in place — void, no devuelve nada' },
      { elemento: 'flag swapped para detectar si terminó antes', nota: 'optimización: si no hubo swap en una pasada, ya está ordenado' },
    ],
    asociaciones: [
      { dato: 'bubble sort — el mayor burbujea al final', imagen: 'En cada pasada, el número más grande "burbujea" hacia el final del array como una burbuja de champán. Tras N pasadas, los N números más grandes están en su sitio. Con el flag de swap, para antes si ya está todo ordenado.' },
    ],
  },

  desglose: {
    "lineas": [
      {
        "codigo": "if (size < 2)",
        "porque": "Con 0 o 1 elemento no hay nada que ordenar. Y hay una razón más dura: size es unsigned, así que size - 1 con size = 0 no da -1, da 4294967295.",
        "concepto": "variables"
      },
      {
        "codigo": "i = 0;",
        "porque": "Un solo índice recorre el array. Esta versión no lleva dos bucles anidados.",
        "concepto": "variables"
      },
      {
        "codigo": "while (i < size - 1)",
        "porque": "Compara cada elemento con su vecino de la derecha, por eso para en size - 1.",
        "concepto": "bucles"
      },
      {
        "codigo": "if (tab[i] > tab[i + 1])",
        "porque": "Están del revés: hay que intercambiarlos.",
        "concepto": "bucles"
      },
      {
        "codigo": "temp = tab[i];",
        "porque": "Para intercambiar dos valores hace falta un tercero: sin temp, la primera asignación pisa el valor que todavía se necesita.",
        "concepto": "variables"
      },
      {
        "codigo": "i = 0;",
        "porque": "Tras intercambiar vuelve al principio, porque un valor pequeño puede tener que subir muchas posiciones y el trozo de atrás ya no está garantizado.",
        "concepto": "bucles"
      },
      {
        "codigo": "i++;",
        "porque": "Solo avanza cuando el par ya estaba en orden. Si llega al final sin intercambiar nada, el array está ordenado.",
        "concepto": "bucles"
      }
    ],
    "decisionesClave": [
      {
        "pregunta": "¿Por qué i = 0 después de cada intercambio, en vez de seguir avanzando?",
        "respuesta": "Porque al intercambiar, el valor que baja puede quedar desordenado respecto al de su izquierda, que ya habíamos pasado. Volver a empezar es la forma más corta de no dejarse nada: cuesta más pasadas que un bubble sort con dos bucles, pero es menos código y en el examen eso importa."
      },
      {
        "pregunta": "¿Por qué el return temprano si size < 2?",
        "respuesta": "size es unsigned int. Con size = 0, size - 1 vale 4294967295 y el while recorre el array entero y mucho más allá. No es una comprobación de cortesía: sin ella el programa se cae."
      }
    ]
  },

  formulaClave: {
    descripcion: 'Bubble sort simple o inserción en sitio',
    formula: 'i = 0;  mientras i < size-1:  si tab[i] > tab[i+1]: intercambia, i = 0;  si no: i++',
    ejemplo: {
      entrada: '[3,1,2]',
      calculo: '[3,1,2] → [1,3,2] → [1,2,3]',
      resultado: '[1,2,3]',
    },
  },

  // Tester oficial copiado literalmente desde rank02 (tester.sh).
  // Tests derivados del tester.sh real. Las salidas se obtuvieron
  // compilando la solución de rank02 con gcc -w y ejecutándola.
  versiones: [
    {
      id: 'clasica',
      nombre: 'Bubble sort simple',
      descripcion: 'La versión más fácil de leer y de depurar.',
      recomendada: true,
      codigo: `void\tsort_int_tab(int *tab, unsigned int size)
{
\tunsigned int i;
\tint temp;

\tif (size < 2)
\t\treturn;
\ti = 0;
\twhile (i < size - 1)
\t{
\t\tif (tab[i] > tab[i + 1])
\t\t{
\t\t\ttemp = tab[i];
\t\t\ttab[i] = tab[i + 1];
\t\t\ttab[i + 1] = temp;
\t\t\ti = 0;
\t\t}
\t\telse
\t\t\ti++;
\t}
}`,
    },
    {
      id: 'insercion',
      nombre: 'Inserción in-place',
      descripcion: 'Una alternativa un poco más lineal, con menos reinicios.',
      recomendada: false,
      codigo: `void\tsort_int_tab(int *tab, unsigned int size)
{
\tunsigned int i;
\tunsigned int j;
\tint tmp;

\ti = 1;
\twhile (i < size)
\t{
\t\ttmp = tab[i];
\t\tj = i;
\t\twhile (j > 0 && tab[j - 1] > tmp)
\t\t{
\t\t\ttab[j] = tab[j - 1];
\t\t\tj--;
\t\t}
\t\ttab[j] = tmp;
\t\ti++;
\t}
}`,
    },
  
    {
      id: 'rank02',
      nombre: 'Versión rank02 (solución de referencia)',
      descripcion: 'Solución tal y como aparece en el repo de referencia rank02. Útil para comparar estilo, validaciones y constraints reales del examen.',
      recomendada: false,
      origen: 'rank02',
      codigo: `void	sort_int_tab(int *tab, unsigned int size)
{
	unsigned int	i = 0;
	int	temp;

	while (i < (size - 1))
	{
		if (tab[i] > tab[i + 1])
		{
			temp = tab[i];
			tab[i] = tab[i+ 1];
			tab[i + 1] = temp;
			i = 0;
		}
		else
			i++;
	}
}`,
    },
  ],

  tests: [
    { id: 'test_sorted', descripcion: '[1,2,3] queda igual', entrada: ['1', '2', '3'], salida: '1\n2\n3\n', tipo: 'normal' },
    { id: 'test_reverse', descripcion: '[3,2,1] → [1,2,3]', entrada: ['3', '2', '1'], salida: '1\n2\n3\n', tipo: 'normal' },
    { id: 'test_dups', descripcion: 'Duplicados se preservan', entrada: ['4', '1', '4', '2'], salida: '1\n2\n4\n4\n', tipo: 'normal' },
    { id: 'test_empty', descripcion: 'sin elementos → salto de línea', entrada: [], salida: '\n', tipo: 'edge' },
  ],

  gdbSteps: [
    {
      paso: 1,
      titulo: 'tab = [3,1,2]',
      codigo: `i = 0
tab[0] > tab[1] → swap
tab = [1,3,2]`,
      variables: [
        { nombre: 'tab', valor: '[1,3,2]', cambio: true, nota: 'primer swap' },
      ],
    },
    {
      paso: 2,
      titulo: 'Reiniciar el recorrido tras un swap',
      codigo: `i = 0 otra vez
tab[1] > tab[2] → swap
tab = [1,2,3]`,
      variables: [
        { nombre: 'tab', valor: '[1,2,3]', cambio: true, nota: 'orden final' },
      ],
    },
  ],

  trampas: [
    {
      severidad: 'mortal',
      titulo: 'Salir demasiado pronto',
      descripcion: 'Hay que repetir pases hasta que no haya intercambios. Un solo recorrido no basta en general.',
      codigoMal: `for (...) if (tab[i] > tab[i+1]) swap; // un solo pase`,
      codigoBien: `// ✅ repetir hasta orden estable`,
    },
    {
      severidad: 'warning',
      titulo: 'Olvidar size < 2',
      descripcion: 'Un array de 0 o 1 elemento ya está ordenado.',
      codigoMal: `while (i < size - 1) ...`,
      codigoBien: `if (size < 2) return;`,
    },
  ],

  estrategia: 'ENTENDER',
  relacionados: ['max', 'ft_range', 'ft_list_size'],
}
