S = [
    'Para hornear doce magdalenas, Rosa no usa doce moldes sueltos. Usa una bandeja: doce huecos iguales, uno al lado del otro.',
    'Un array es eso: varios valores del mismo tipo, pegados en memoria. int a, corchete cuatro: cuatro ints seguidos.',
    'Para llegar a uno, usas su índice. Y en C, el primero es el cero. a de cero vale diez, a de uno, veinte.',
    '¿Por qué cero? Porque el índice no es un número de orden: es cuántos saltos das desde el principio. El primero está a cero saltos.',
    'Y como todas las casillas miden lo mismo, la máquina calcula la dirección al instante: el inicio, más i por el tamaño de cada casilla.',
    'Pausa. Si un array tiene cinco elementos, ¿cuál es el último índice válido?',
    'El cuatro. Los índices van de cero a n menos uno. a de cinco ya está fuera: es memoria que no es tuya.',
    'Por eso el recorrido clásico es: i igual a cero, mientras i sea menor que n, y en cada vuelta, i más más.',
    'En el examen lo verás así: sort_int_tab recibe un int asterisco tab y un unsigned int size. El tamaño te lo dan, porque el array no sabe cuánto mide.',
    'Y un string es un array de char. La diferencia: no trae el tamaño, termina con una barra cero. Eso es la siguiente pieza.',
    'Trampa típica: el off by one. Escribir i menor o igual que n da una vuelta de más y lee fuera del array.',
    'Casillas seguidas, índice desde cero, último en n menos uno. En la siguiente lección: valor, índice y puntero.',
]
PRON = ("'int a, corchete cuatro' tal cual. 'a de cero' tal cual. 'sort_int_tab' = 'sort int tab'. 'int asterisco tab' tal cual. 'unsigned int size' = 'ansáind int sáis'. "
        "'off by one' en inglés ('of bai uán'). 'i más más' tal cual. 'n menos uno' tal cual. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta.")

JOIN = [(('int,', 'a,', 'corchete', '4,'), ['int', 'a[4]:']), (('a', 'de', '0'), ['a[0]']), (('a', 'de', '1,'), ['a[1],']), (('n', '-1.'), ['n', '-', '1.']), (('A', 'de', 'cinco'), ['a[5]']),
        (('Sort', 'int', 'tab'), ['sort_int_tab']), (('int', 'asterisco', 'tab'), ['int', '*tab']), (('de', 'la', 'ray.'), ['del', 'array.']), (('i', 'más', 'más.'), ['i++.'])]
FIX = {'sueltos,': 'sueltos:', 'bandeja,': 'bandeja:', 'eso,': 'eso:', 'memoria,': 'memoria:', 'índice,': 'índice.', 'c,': 'C,', 'orden.': 'orden:', 'instante.': 'instante:',
       'fuera.': 'fuera:', 'así.': 'así:', 'diferencia': 'diferencia:', 'típica,': 'típica:', 'I': 'i', 'lección,': 'lección:', 'size.': 'size.'}
CTX = [('fuera.', 'es', 'es'), ('así.', 'Sort', 'sort'), ('diferencia', 'no', 'no'), ('índice,', 'y', 'Y'), ('instante.', 'El', 'el'), ('orden.', 'Es', 'es')]
DRAMA = {'otro.', 'seguidos.', 'saltos.', 'casilla.', 'válido?', 'tuya.', 'mide.', 'pieza.', 'array.'}
