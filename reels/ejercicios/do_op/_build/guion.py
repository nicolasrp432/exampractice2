S = [
    'do_op. La Calculadora de la mesita recibe dos números y un operador, y muestra el resultado.',
    'El subject pide un programa que recibe tres strings. El primero y el tercero son números enteros en base diez. El segundo es el operador: suma, resta, multiplicación, división o módulo.',
    'Tres parámetros: argc igual a cuatro. Si no, solo un salto de línea. Y fíjate en las funciones permitidas: atoi, printf y write.',
    'Con atoi conviertes los strings en int. El operador es un string de un carácter: lo lees en argv de dos, de cero.',
    'Pausa. ¿Qué imprime do_op con menos siete, entre, dos?',
    'Menos tres. La división entera en C trunca hacia cero: no redondea hacia abajo. Y el módulo de menos siete entre dos es menos uno.',
    'El plan: comprobar argc; convertir los dos números; elegir la operación según el carácter; imprimir el resultado con printf; y el salto de línea.',
    'Trampas: comprobar argc igual a tres, o comparar el operador como string con igual igual, en lugar de su primer carácter.',
    'Tu turno: escribe la elección de la operación, y compárala con la animación del ejercicio.',
]
PRON = "'do_op' = 'du op'. 'argc' = 'arg-ce'. 'atoi' = 'a-tói'. 'printf' = 'print-ef'. 'write' = 'ráit'. 'argv de dos, de cero' = 'arg-uve de dos, de cero'. 'igual igual' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('Do', '-op,'), ['do_op.']), (('argv', 'de', '2', 'de', '0.'), ['argv[2][0].']), (('imprime', 'duop', 'con', 'menos', '7', 'entre', '2?'), ['imprime', 'do_op', 'con', '"-7"', '"/"', '"2"?']),
        (('Menos', '3.'), ['-3.']), (('hacia', '0.', 'no', 'redondea', 'hacia', 'abajo', 'y'), ['hacia', '0:', 'no', 'redondea', 'hacia', 'abajo.', 'Y']),
        (('de', 'menos', '7', 'entre', '2', 'es', 'menos', '1.'), ['de', '-7', '%', '2', 'es', '-1.']), (('ARC', '-C,'), ['argc;']), (('ARC', '-C', 'igual', 'a', '3'), ['argc', '==', '3,']),
        (('con', 'igual', 'igual'), ['con', '=='])]
FIX = {'calculadora': 'Calculadora', 'Subject': 'subject', 'operador,': 'operador:', 'parámetros,': 'parámetros:', 'permitidas,': 'permitidas:', 'atoy,': 'atoi,', 'plan,': 'plan:',
       'números,': 'números;', 'carácter,': 'carácter;', 'Trampas,': 'Trampas:', 'turno,': 'turno:', 'carácter.': 'carácter:', 'Lo': 'lo'}
CTX = [('la', 'calculadora', 'Calculadora'), ('igual', 'a', 'a'), ('números', 'enteros', 'enteros')]
DRAMA = {'resultado.', 'módulo.', 'write.', 'argv[2][0].', '"2"?', '-1.', 'línea.', 'carácter.'}
