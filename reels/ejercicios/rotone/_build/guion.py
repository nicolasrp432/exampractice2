S = [
    'rotone. El Ratón Teletransportador mueve cada letra un peldaño hacia delante en el abecedario.',
    'El subject pide un programa que sustituye cada letra por la siguiente. La z pasa a ser la a, y la Z mayúscula, la A. Las mayúsculas se conservan.',
    'Es rot_13 con un desplazamiento de uno. Para casi todas las letras basta con sumar uno.',
    'Pausa. Si a la z le sumas uno, sin más, ¿qué carácter sale?',
    'La llave abierta. La z es el ciento veintidós; el ciento veintitrés ya no es una letra.',
    'Por eso la z, y la Z mayúscula, son casos aparte: vuelven a la a. Todo lo demás, más uno; y lo que no es letra, igual.',
    'Fíjate en el orden: primero preguntas por la z, y después por el resto de letras.',
    'Trampas: olvidar la Z mayúscula, convertirla en a minúscula, o modificar también espacios y cifras.',
    'Tu turno: escribe las condiciones, y compáralas con la animación del ejercicio.',
]
PRON = "'rotone' = 'rot-uan'. 'rot_13' = 'rot trece'. Las letras sueltas 'a', 'z', 'Z', 'A' se pronuncian como letras. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('La', 'Z', 'pasa', 'a', 'ser', 'la', 'A', 'y', 'la', 'Z', 'mayúscula', 'la', 'A.'), ['La', "'z'", 'pasa', 'a', 'ser', 'la', "'a',", 'y', 'la', "'Z'", 'mayúscula,', 'la', "'A'."]),
        (('a', 'la', 'Z', 'le', 'sumas'), ['a', 'la', "'z'", 'le', 'sumas']),
        (('la', 'llave', 'abierta', 'la', 'zeta', 'es', 'el', '122', 'el', '123', 'ya', 'no', 'es', 'una', 'letra'), ['La', 'llave', 'abierta:', "'{'.", 'La', "'z'", 'es', 'el', '122;', 'el', '123', 'ya', 'no', 'es', 'una', 'letra.']),
        (('por', 'eso', 'la', 'zeta', 'y', 'la', 'zeta', 'mayúscula', 'son', 'casos', 'aparte', 'vuelven', 'a', 'la', 'a', 'todo', 'lo', 'demás', 'más', 'uno', 'y', 'lo', 'que', 'no', 'es', 'letra', 'igual'),
         ['Por', 'eso', 'la', "'z',", 'y', 'la', "'Z'", 'mayúscula,', 'son', 'casos', 'aparte:', 'vuelven', 'a', 'la', "'a'.", 'Todo', 'lo', 'demás,', '+1;', 'y', 'lo', 'que', 'no', 'es', 'letra,', 'igual.']),
        (('fíjate', 'en', 'el', 'orden', 'primero', 'preguntas', 'por', 'la', 'zeta', 'y', 'después', 'por', 'el', 'resto', 'de', 'letras'),
         ['Fíjate', 'en', 'el', 'orden:', 'primero', 'preguntas', 'por', 'la', "'z',", 'y', 'después', 'por', 'el', 'resto', 'de', 'letras.']),
        (('trampas', 'olvidar', 'la', 'zeta', 'mayúscula', 'convertirla', 'en', 'A', 'minúscula', 'o'), ['Trampas:', 'olvidar', 'la', "'Z'", 'mayúscula,', 'convertirla', 'en', "'a'", 'minúscula,', 'o'])]
FIX = {'Rotone,': 'rotone.', 'ratón': 'Ratón', 'teletransportador,': 'Teletransportador', 'Subject': 'subject', 'rot13': 'rot_13', 'turno.': 'turno:'}
CTX = [('Rotone,', 'el', 'El')]
DRAMA = {'abecedario.', 'conservan.', '1.', 'sale?', 'letra.', 'igual.', 'letras.', 'cifras.'}
