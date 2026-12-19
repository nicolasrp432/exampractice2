S = [
    'first_word. El Cuchillo de la encimera salta los espacios del principio, corta la primera palabra, y se detiene en el siguiente hueco.',
    'El subject pide un programa que recibe un string, y muestra su primera palabra, seguida de un salto de línea. Una palabra está delimitada por espacios, tabulaciones, o el inicio y el final del string.',
    'Y si el número de parámetros no es uno, o no hay palabras, solo un salto de línea.',
    'Pausa. Con la entrada: espacio, espacio, lorem coma ipsum, espacio, espacio. ¿Qué sale?',
    'lorem coma ipsum. La coma no es un separador: solo lo son el espacio y el tab.',
    'El plan tiene tres fases: saltar separadores; escribir hasta el siguiente separador o la barra cero; y al final, siempre, el salto de línea.',
    'Herramientas: argc y argv para la entrada, y dos bucles while sobre argv de uno.',
    'Trampas del tester: olvidar el tab, y un string solo de espacios, que debe dar únicamente el salto de línea.',
    'Tu turno: escribe los dos bucles, y compáralos con la animación del ejercicio.',
]
PRON = "'first_word' = 'ferst uord'. 'lorem coma ipsum' = 'lórem, coma, ípsum'. 'tab' = 'tab'. 'argc' = 'arg-ce'. 'argv de uno' = 'arg-uve de uno'. 'while' = 'guáil'. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('First', 'word.'), ['first_word.']), (('string', 'y', 'muestra'), ['string,', 'y', 'muestra']), (('lorem,', 'coma,', 'ipsum,'), ['lorem,ipsum,']),
        (('Lorem,', 'coma,', 'ipsum.'), ['lorem,ipsum.']), (('o', 'la', 'barra', 'cero,'), ['o', "'\\0';"]), (('Con', 'la', 'entrada,'), ['Con', 'la', 'entrada:']), (('Arc', 'C', 'y', 'Arc', 'B'), ['argc', 'y', 'argv']),
        (('Wild', 'sobre', 'Arc', 'B', 'de', '1.'), ['while', 'sobre', 'argv[1].']), (('bucles', 'y'), ['bucles,', 'y'])]
FIX = {'cuchillo': 'Cuchillo', 'tabulaciones': 'tabulaciones,', 'string,': 'string.', 'separador.': 'separador:', 'fases.': 'fases:',
       'separadores,': 'separadores;', 'siempre': 'siempre,', 'Herramientas.': 'Herramientas:', 'tester,': 'tester:', 'turno.': 'turno:'}
CTX = [('primera', 'palabra', 'palabra,'), ('string,', 'y', 'Y'), ('es', 'uno', '1,'), ('el', 'tab', 'tab,')]
DRAMA = {'hueco.', 'línea.', 'sale?', 'tab.', 'argv[1].'}
