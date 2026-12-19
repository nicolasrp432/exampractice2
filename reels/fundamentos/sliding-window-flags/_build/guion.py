S = [
    'En algunos ejercicios no puedes decidir solo con el carácter que estás viendo. Necesitas recordar algo de lo que ya pasó.',
    'Para eso sirve una bandera: una variable int, a cero o a uno, que guarda un estado mientras recorres el string una sola vez.',
    'El caso clásico es epur_str. El subject pide mostrar las palabras con exactamente un espacio entre ellas, sin espacios ni tabulaciones al principio ni al final.',
    'Si escribes cada espacio en cuanto lo ves, fallas: saldrían los dobles, y los del final.',
    'La idea es aplazar la decisión. Al ver un espacio o una tabulación, no escribes nada: solo levantas la bandera. flag igual a uno.',
    'Al ver una letra, miras la bandera. Si está levantada, y ya escribiste alguna palabra antes, escribes un solo espacio. Luego la bajas, y escribes la letra.',
    'Pausa. Con la entrada: espacio, espacio, hi, espacio, espacio, cuarenta y dos, espacio. ¿Qué sale?',
    'hi, un espacio, cuarenta y dos. Un solo espacio entre palabras, y nada al principio ni al final.',
    'Los espacios del final nunca se escriben: la bandera se levanta, pero ya no llega ninguna letra que la use.',
    'Y si necesitas recordar un trozo entero, usas una ventana: dos índices, inicio y fin, que delimitan la palabra actual mientras avanzas.',
    'Para str_capitalizer o expand_str, hazte las mismas preguntas: ¿qué tengo que recordar, cuándo lo activo, y cuándo lo reinicio?',
    'Trampa típica: no distinguir la primera palabra. Si no compruebas que ya escribiste algo, sale un espacio al principio.',
    'Una variable de estado: levantar, consultar y bajar. En la siguiente lección: argc y argv.',
]
PRON = "'epur_str' = 'épur estr'. 'flag' = 'flag'. 'str_capitalizer' = 'estr capitaláiser'. 'expand_str' = 'expánd estr'. 'hi' = 'jái'. 'argc' = 'arg-ce', 'argv' = 'arg-uve'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('a0', 'o', 'a1,'), ['a', '0', 'o', 'a', '1,']), (('epurstr.',), ['epur_str.']), (('Flag', 'igual', 'a', '1.'), ['flag', '=', '1.']),
        (('Hi', 'un', 'espacio', '42.'), ['hi,', 'un', 'espacio,', '42.']), (('STR', 'Capitalizer'), ['str_capitalizer']), (('Expand', 'String,'), ['expand_str,']),
        (('ARCSE', 'y', 'ARGUE.'), ['argc', 'y', 'argv.'])]
FIX = {'bandera,': 'bandera:', 'fallas.': 'fallas:', 'dobles': 'dobles,', 'nada.': 'nada:', 'levantada': 'levantada,', 'bajas': 'bajas,', 'entrada,': 'entrada:',
       'escriben.': 'escriben:', 'ventana.': 'ventana:', 'preguntas.': 'preguntas:', 'recordar?': 'recordar,', '¿Cuándo': 'cuándo', 'activo': 'activo,',
       'típica.': 'típica:', 'estado.': 'estado:', 'lección,': 'lección:'}
CTX = [('entrada,', 'espacio', 'espacio,'), ('espacio', 'espacio', 'espacio,'), ('espacio', 'hi', 'hi,'), ('hi', 'espacio', 'espacio,'), ('espacio', '42', '42,'),
       ('preguntas.', '¿Qué', '¿qué'), ('entre', 'palabras', 'palabras,')]
DRAMA = {'pasó.', 'vez.', 'final.', '1.', 'letra.', 'sale?', 'use.', 'avanzas.', 'reinicio?', 'principio.'}
