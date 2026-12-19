S = [
    'Herramienta: la bandera de estado. La reconoces cuando el subject pide exactamente un espacio entre palabras, o tocar la primera letra de cada palabra.',
    'Son pistas de que la decisión depende de lo que viste antes, no solo del carácter actual.',
    'La bandera es un int: se levanta cuando ves un separador, se consulta cuando llega una letra, y se baja después de usarla.',
    'Pausa. En str_capitalizer, ¿qué tiene que recordar la bandera?',
    'Si el carácter anterior era un separador. Entonces esta letra empieza palabra, y va en mayúscula.',
    'Trampa: no inicializarla, o no bajarla. Un estado viejo contamina la palabra siguiente.',
    'La usarás en epur_str, expand_str y str_capitalizer.',
]
PRON = "'int' = 'int'. 'str_capitalizer' = 'estr capitaláiser'. 'epur_str' = 'épur estr'. 'expand_str' = 'expánd estr'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

# whisper-raw.json: whisper omitió «Herramienta:» (voz real 0.25–1.05 s); añadida a mano (original en whisper-raw.orig.json)
JOIN = [(('STR', 'Capitalizer,'), ['str_capitalizer,']), (('EPUR', 'Ester,'), ['epur_str,']), (('EXPAND', 'Ester'), ['expand_str']), (('STR', 'Capitalizer.'), ['str_capitalizer.'])]
FIX = {'palabras': 'palabras,', 'int.': 'int:', 'separador.': 'separador,', 'letra.': 'letra,', 'separador,': 'separador.', 'entonces': 'Entonces',
       'Trampa.': 'Trampa:', 'inicializarla': 'inicializarla,'}
CTX = [('separador.', 'Se', 'se'), ('letra.', 'Y', 'y'), ('empieza', 'palabra', 'palabra,'), ('estado.', 'La', 'La')]
DRAMA = {'estado.', 'actual.', 'bandera?', 'mayúscula.', 'siguiente.'}
