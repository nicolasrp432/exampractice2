S = [
    'rev_print. El Reverendo Moonwalk camina hacia atrás: imprime el string desde la última letra hasta la primera.',
    'El subject pide un programa que recibe un string, y lo muestra al revés, seguido de un salto de línea. Si el número de parámetros no es uno, solo el salto de línea.',
    'Para ir hacia atrás, primero necesitas saber dónde está el final. Un primer bucle avanza i hasta la barra cero.',
    'Pausa. Con "hola", cuando el primer bucle termina, i vale cuatro. ¿Qué hay en argv de uno, de cuatro?',
    'La barra cero. Por eso el segundo bucle empieza en i menos uno, la a, y baja hasta el índice cero, incluido.',
    'El plan: avanzar hasta el final; retroceder una posición; escribir mientras i sea mayor o igual que cero; y el salto de línea.',
    'Las herramientas son argc y argv, y recorrer un string, pero en los dos sentidos.',
    'Trampas: empezar en i sin restar uno, que escribe la barra cero; o parar cuando i es mayor que cero, que se come la primera letra.',
    'Tu turno: escribe los dos bucles, y compáralos con la animación del ejercicio.',
]
PRON = "'rev_print' = 'rev print'. 'Moonwalk' = 'mun-uok'. 'argv de uno, de cuatro' = 'arg-uve de uno, de cuatro'. 'argc' = 'arg-ce'. 'barra cero' tal cual. 'i menos uno' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

Z = "'\\0'"
JOIN = [(('RevPrint.',), ['rev_print.']), (('avanza', 'ahí', 'hasta', 'la', 'barra', 'cero.'), ['avanza', 'i', 'hasta', 'el', Z + '.']), (('Con', 'hola.'), ['Con', '"hola",']),
        (('argü', 'B', 'de', '1', 'de', '4?'), ['argv[1][4]?']), (('La', 'barra', '0.'), ['El', Z + '.']), (('en', 'I', '-1,'), ['en', 'i', '-', '1,']),
        (('mientras', 'I', 'sea'), ['mientras', 'i', 'sea']), (('mayor', 'o', 'igual', 'que', '0,'), ['>=', '0;']), (('son', 'argü', 'B', 'y', 'argü', 'B,'), ['son', 'argc', 'y', 'argv,']),
        (('en', 'I', 'sin', 'restar', '1,'), ['en', 'i', 'sin', 'restar', '1,']), (('la', 'barra', '0.', 'O'), ['el', Z + ';', 'o']), (('cuando', 'I', 'es', 'mayor', 'que', '0,'), ['cuando', 'i', '>', '0,'])]
FIX = {'reverendo': 'Reverendo', 'moonwalk': 'Moonwalk', 'atrás.': 'atrás:', 'Imprime': 'imprime', 'plan.': 'plan:', 'final.': 'final;', 'posición.': 'posición;', 'Escribir': 'escribir',
       'Trampas.': 'Trampas:', 'Empezar': 'empezar', 'turno.': 'turno:', 'Escribe': 'escribe', 'cuatro.': '4.', 'uno,': '1,'}
CTX = [('de', '0,', '0,')]
DRAMA = {'primera.', 'línea.', 'argv[1][4]?', 'incluido.', 'sentidos.', 'letra.'}
