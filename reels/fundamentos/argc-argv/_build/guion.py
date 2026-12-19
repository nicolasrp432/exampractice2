S = [
    'Leo, el recepcionista, empieza cada turno igual: cuenta cuántas personas llegan, y apunta sus nombres en el libro, en orden.',
    'Tu programa hace lo mismo al arrancar. main puede recibir dos parámetros: int argc, y char asterisco asterisco argv.',
    'argc es el contador: cuántas palabras se escribieron en la terminal. argv es la lista: un puntero a cada palabra.',
    'Si ejecutas a punto out, hola, mundo: argv de cero es el nombre del programa, argv de uno es hola, y argv de dos es mundo. Y argv de argc vale NULL.',
    'Pausa. Si ejecutas a punto out, con "hola mundo" entre comillas, ¿cuánto vale argc?',
    'Dos. Las comillas lo unen todo en un solo argumento: argv de uno es hola, espacio, mundo.',
    'Cada argv de k es un string normal, terminado en barra cero. Así que argv de uno, de i, es el carácter i del primer argumento.',
    'Ahora, el subject. Casi todos los programas del examen lo dicen igual: if the number of parameters is not 1, display a newline.',
    'Traducido: si argc es distinto de dos, escribe solo un salto de línea. Dos, porque el nombre del programa también cuenta.',
    'El esqueleto se repite: comprobar argc, recorrer argv de uno, y escribir el salto de línea al final, en todos los casos.',
    'Trampa típica: leer argv de uno sin comprobar argc antes. Si no te pasaron argumentos, argv de uno es NULL, y el programa se cae.',
    'argc cuenta, argv apunta, y tus argumentos empiezan en el uno. Con esto cierras el módulo dos. Lo siguiente: listas enlazadas.',
]
PRON = "'argc' = 'arg-ce'. 'argv' = 'arg-uve'. 'main' = 'méin'. 'char asterisco asterisco argv' tal cual. 'a punto out' tal cual. 'NULL' = 'nul'. 'barra cero' tal cual. 'if the number of parameters is not 1, display a newline' en inglés claro. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('char', 'asterisco', 'asterisco', 'argv.'), ['char', '**argv.']), (('a', '.out', 'hola', 'mundo,'), ['./a.out', 'hola', 'mundo:']),
        (('argv', 'de', '0'), ['argv[0]']), (('argv', 'de', '1'), ['argv[1]']), (('Argv', 'de', '1'), ['argv[1]']), (('argv', 'de', '2'), ['argv[2]']), (('argv', 'de', 'argc'), ['argv[argc]']),
        (('a', '.out', 'con', 'hola', 'mundo', 'entre'), ['./a.out,', 'con', '"hola', 'mundo"', 'entre']), (('argübe', 'de', 'k'), ['argv[k]']), (('barra', 'cero.'), ["'\\0'."]),
        (('argübe', 'de', 'uno,', 'de', 'i,'), ['argv[1][i]']), (('new', 'line.'), ['newline.']), (('ARC', '-VD1', 'y'), ['argv[1],', 'y']), (('ARC', '-VD1'), ['argv[1]']),
        (('ARC', '-C,'), ['argc,']), (('ARC', '-C'), ['argc']), (('ARC', '-V'), ['argv']), (('módulo', '2.'), ['módulo', '02.'])]
FIX = {'recepcionista': 'recepcionista,', 'igual.': 'igual:', 'llegan': 'llegan,', 'Main': 'main', 'parámetros,': 'parámetros:', 'contador,': 'contador:', 'lista,': 'lista:',
       'nul.': 'NULL.', 'nul': 'NULL,', 'espacio': 'espacio,', 'Ahora': 'Ahora,', 'one,': '1,', 'Traducido,': 'Traducido:', 'dos,': '2,', 'Dos': '2,',
       'repite,': 'repite:', 'típica,': 'típica:', 'siguiente,': 'siguiente:', 'lista,': 'lista:'}
CTX = [('int', 'argc', 'argc,'), ('es', 'hola', 'hola,'), ('es', 'mundo', 'mundo.'), ('mundo', 'y', 'Y'), ('solo', 'argumento.', 'argumento:'), ('-V', 'apunta', 'apunta,')]
DRAMA = {'orden.', '**argv.', 'palabra.', 'NULL.', 'argc?', 'mundo.', "'\\0'.", 'newline.', 'cuenta.', 'casos.', 'cae.'}
