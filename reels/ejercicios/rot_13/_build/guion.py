S = [
    'rot_13. En la Habitación 13, el rótulo está roto: cada letra se ha movido trece posiciones en el abecedario.',
    'El subject pide un programa que sustituye cada letra por la que está trece posiciones más adelante. La z pasa a ser la m, y la Z mayúscula, la M. Las mayúsculas se conservan.',
    'Como el abecedario tiene veintiséis letras, trece es justo la mitad: de la a a la m sumas trece, de la n a la z restas trece.',
    'Pausa. ¿En qué se convierte la n?',
    'En la a. La n está en la posición trece; trece más trece, veintiséis; y veintiséis módulo veintiséis es cero: la a.',
    'Hay dos caminos. Con rangos: sumas trece de la a a la m, y restas trece de la n a la z. Con módulo: la posición más trece, módulo veintiséis, más la a. Y lo mismo, aparte, para las mayúsculas.',
    'El resto de caracteres, espacios, cifras y signos, se escribe tal cual.',
    'Trampas: sumar trece sin volver al principio, que se sale del abecedario; o usar la a minúscula como base para las mayúsculas.',
    'Tu turno: elige un camino, escríbelo, y compáralo con la animación del ejercicio.',
]
PRON = "'rot_13' = 'rot trece'. Las letras sueltas 'a', 'm', 'n', 'z', 'Z', 'M' se pronuncian como letras. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('Rot', '-13.'), ['rot_13.']),
        (('La', 'Z', 'pasa', 'a', 'ser', 'la', 'M,', 'y', 'la', 'Z', 'mayúscula', 'la', 'M.'), ['La', "'z'", 'pasa', 'a', 'ser', 'la', "'m',", 'y', 'la', "'Z'", 'mayúscula,', 'la', "'M'."]),
        (('M', 'y', 'restas'), ["'m',", 'y', 'restas'])]
FIX = {'habitación': 'Habitación', 'roto.': 'roto:', 'Subject': 'subject', 'mitad.': 'mitad:', 'A': "'a'", 'M': "'m'", 'N': "'n'", 'Z': "'z'", 'N?': "'n'?",
       'A,': "'a'.", 'A.': "'a'.", 'Z.': "'z'.", '26.': '26;', '0,': '0:', 'rangos,': 'rangos:', 'módulo,': 'módulo:', 'signos': 'signos,', 'Trampas.': 'Trampas:',
       'turno.': 'turno:', 'escríbelo': 'escríbelo,'}
CTX = [('sumas', '13.', '13,'), ('13.', 'De', 'de'), ('A,', 'la', 'La'), ('posición', '13.', '13;'), ('26.', 'Y', 'y'), ('del', 'abecedario,', 'abecedario;')]
DRAMA = {'abecedario.', 'conservan.', '13.', "'n'?", "'a'.", 'mayúsculas.', 'cual.'}
