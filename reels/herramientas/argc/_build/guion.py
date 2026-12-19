S = [
    'Herramienta: el esqueleto de argc y argv. La reconoces en cuanto el subject dice: write a program that takes.',
    'Y casi siempre añade: if the number of parameters is not 1, display a newline.',
    'Traducido: si argc es igual a dos, trabajas con argv de uno. Y fuera del if, siempre, el salto de línea.',
    'Si pide dos parámetros, argc igual a tres. Si pide tres, como do_op, argc igual a cuatro.',
    'Pausa. search_and_replace recibe tres parámetros. ¿Qué argc compruebas?',
    'Cuatro: el nombre del programa, y tres argumentos.',
    'Trampa: escribir el salto de línea solo dentro del if. Si los argumentos no cuadran, no sale nada.',
    'La usarás en casi todos los programas del examen.',
]
PRON = "'argc' = 'arg-ce'. 'argv' = 'arg-uve'. 'argv de uno' tal cual. 'write a program that takes' y 'if the number of parameters is not 1, display a newline' en inglés claro. 'do_op' = 'du op'. 'search_and_replace' = 'serch and ripléis'. 'first_word' = 'ferst uord'. 'rev_print' = 'rev print'. 'repeat_alpha' = 'ripít alfa'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('new', 'line.'), ['newline.']), (('argv', 'de', 'uno.'), ['argv[1].']), (('Search', 'and', 'Replace'), ['search_and_replace']),
        (('ARC', '-C'), ['argc']), (('a', 'cuatro.'), ['a', '4.']), (('a', 'tres.'), ['a', '3.']), (('igual', 'a', 'dos,'), ['igual', 'a', '2,'])]
FIX = {'Herramienta': 'Herramienta:', 'dice,': 'dice:', 'añade,': 'añade:', 'one,': '1,', 'Traducido,': 'Traducido:', 'doOp,': 'do_op,',
       'Cuatro.': '4:', 'Trampa.': 'Trampa:', 'IF.': 'if.'}
CTX = [('if,', 'siempre', 'siempre,'), ('del', 'programa', 'programa,')]
DRAMA = {'takes.', 'newline.', 'línea.', 'compruebas?', 'argumentos.', 'nada.'}
