S = [
    'En la pared de Rosa hay casilleros iguales. Si le dices: el pedido está en el casillero siete, no le das el pedido. Le das dónde está.',
    'En C hay tres cosas que se confunden: el valor, el índice y la dirección.',
    'El valor es el dato: int x igual a cuarenta y dos. El índice es una posición dentro de un array: i igual a dos. Y la dirección es el lugar real de x en la memoria: ampersand x.',
    'Un puntero es una variable que guarda una dirección. int asterisco p igual a ampersand x: p no guarda el cuarenta y dos. Guarda dónde está.',
    'Y para llegar al dato, sigues la flecha con el asterisco: asterisco p es x. Si escribes asterisco p igual a noventa y nueve, cambias el x original.',
    'Pausa. Si haces int copia igual a x, y luego copia igual a cero, ¿cambia x?',
    'No. copia es otra caja con el mismo valor. Solo un puntero llega al original.',
    'Por eso ft_swap recibe int asterisco a e int asterisco b. Para intercambiar los valores de quien la llama, necesita sus direcciones, y trabajar con asterisco a y asterisco b. Cómo hacer el intercambio, te toca a ti.',
    'Y fíjate: en una declaración, el asterisco dice: esto es un puntero. En una expresión, dice: ve a esa dirección.',
    'Trampa típica: un puntero sin inicializar. int asterisco p, y luego asterisco p igual a cinco, escribe en una dirección al azar. Un puntero tiene que apuntar a algo antes de usarlo.',
    'Valor, índice, dirección y puntero. Con esto cierras el módulo cero. Lo siguiente: notación Big O.',
]
PRON = ("'ampersand x' = 'ámpersand equis'. 'int asterisco p' tal cual. 'asterisco p' tal cual. 'ft_swap' = 'efe-te suáp'. 'Big O' = 'big ou'. "
        "'Pausa.' seguido de un silencio de un segundo tras la pregunta.")

JOIN = [(('vea', 'esa'), ['ve', 'a', 'esa']), (('ampersand', 'X.'), ['&x.']), (('int', 'asterisco', 'p', 'igual', 'a', 'ampersand', 'X.'), ['int', '*p', '=', '&x:']), (('Asterisco', 'p', 'es', 'X.'), ['*p', 'es', 'x.']),
        (('asterisco', 'p', 'igual', 'a', '99,'), ['*p', '=', '99,']), (('FTSwap',), ['ft_swap']), (('int', 'asterisco', 'a', 'e', 'int', 'asterisco', 'b.'), ['int', '*a', 'e', 'int', '*b.']),
        (('asterisco', 'a', 'y', 'asterisco', 'b.'), ['*a', 'y', '*b.']), (('int', 'asterisco', 'p', 'y'), ['int', '*p;', 'y']), (('asterisco', 'p', 'igual', 'a', '5,'), ['*p', '=', '5']),
        (('módulo', '0', 'Lo'), ['módulo', '00.', 'Lo']), (('notación', 'VGO'), ['notación', 'Big', 'O.'])]
FIX = {'rosa': 'Rosa', 'dices': 'dices:', 'confunden,': 'confunden:', 'array,': 'array:', 'X': 'x', 'asterisco.': 'asterisco:', 'No,': 'No.', 'fíjate,': 'fíjate:',
       'dice,': 'dice:', 'típica,': 'típica:', 'siguiente,': 'siguiente:', '¿Cómo': 'Cómo', 'intercambio?': 'intercambio,'}
CTX = [('el', 'dato,', 'dato:'), ('array,', 'y', 'i'), ('No,', 'copia', 'copia'), ('intercambio?', 'Te', 'te')]
DRAMA = {'está.', 'dirección.', 'x.', 'original.', 'x?', 'ti.', 'dirección.', 'usarlo.'}
