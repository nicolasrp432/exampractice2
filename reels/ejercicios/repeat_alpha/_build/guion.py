S = [
    'repeat_alpha. El Loro Alfa repite cada letra tantas veces como su posición en el abecedario: la a una vez, la b dos, la z veintiséis.',
    'El subject pide un programa que recibe un string, y lo muestra repitiendo cada carácter alfabético tantas veces como su índice alfabético, seguido de un salto de línea. Las mayúsculas se quedan como están.',
    'El índice alfabético, aquí, empieza en uno: la a es uno, la e es cinco. Para calcularlo: c menos la a, más uno. En mayúsculas: c menos la A mayúscula, más uno.',
    'Pausa. ¿Qué sale con "ab.c"?',
    'a, b b, punto, c c c. El punto no es una letra: se escribe una sola vez.',
    'El plan: recorrer argv de uno; si el carácter es una letra, calcular cuántas veces, y escribirlo en un segundo bucle; si no, escribirlo una vez. Al final, el salto de línea.',
    'Son dos bucles anidados: el de fuera recorre el string, el de dentro cuenta las repeticiones.',
    'Trampas: olvidar el más uno, que hace desaparecer la a; tratar igual mayúsculas y minúsculas; o repetir también los símbolos.',
    'Tu turno: escribe los dos bucles, y compáralos con la animación del ejercicio.',
]
PRON = "'repeat_alpha' = 'ripít alfa'. 'c menos la a, más uno' tal cual. 'argv de uno' = 'arg-uve de uno'. La cadena ab.c se lee 'a, be, punto, ce'. En la frase que empieza 'a, b b, punto, c c c' lee las letras sueltas: 'a, be be, punto, ce ce ce'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('RepeatAlpha.',), ['repeat_alpha.']), (('string', 'y', 'lo'), ['string,', 'y', 'lo']),
        (('C', 'menos', 'la', 'A', 'más', '1.'), ['c', '-', "'a'", '+', '1.']),
        (('En', 'mayúsculas,', 'C', 'menos', 'la', 'A', 'mayúscula', 'más', '1.'), ['En', 'mayúsculas:', 'c', '-', "'A'", '+', '1.']),
        (('AB', '.C?'), ['"ab.c"?']), (('ABB', '.CCC.'), ['abb.ccc.']), (('arc', 'v', 'de', '1.'), ['argv[1];']),
        (('más', '1', 'que'), ['+1,', 'que']), (('bucles', 'y'), ['bucles,', 'y'])]
FIX = {'loro': 'Loro', 'alfa': 'Alfa', 'abecedario,': 'abecedario:', 'veintiséis.': '26.', 'aquí': 'aquí,', 'alfabético': 'alfabético', 'calcularlo,': 'calcularlo:',
       'letra.': 'letra:', 'plan.': 'plan:', 'bucle.': 'bucle;', 'anidados.': 'anidados:', 'string.': 'string,', 'Trampas.': 'Trampas:',
       'minúsculas.': 'minúsculas;', 'turno,': 'turno:'}
CTX = [('índice', 'alfabético', 'alfabético,'), ('en', '1.', '1:'), ('La', 'A', 'a'), ('la', 'E', 'e'), ('1.', 'Si', 'si'), ('bucle.', 'Si', 'si'), ('cuántas', 'veces', 'veces,'),
       ('string.', 'El', 'el'), ('la', 'A.', 'a;'), ('A.', 'Tratar', 'tratar'), ('minúsculas.', 'O', 'o')]
DRAMA = {'26.', 'están.', '"ab.c"?', 'vez.', 'repeticiones.', 'símbolos.'}
