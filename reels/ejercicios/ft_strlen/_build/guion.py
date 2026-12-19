S = [
    'ft_strlen. El Alien Elástico se estira por el string: cada celda que toca suma uno, y al tocar la barra cero se congela.',
    'El subject pide una función que devuelve la longitud de un string. Prototipo: int ft_strlen, char asterisco str.',
    'Longitud significa caracteres antes de la barra cero. La barra cero no se cuenta.',
    'Pausa. ¿Qué devuelve ft_strlen de un string vacío, solo las comillas?',
    'Cero. El primer carácter ya es la barra cero, así que el bucle no da ni una vuelta.',
    'El plan: un contador que empieza en cero, avanza mientras str de i no sea la barra cero, y al final se devuelve.',
    'Fíjate: el mismo índice que recorre el string es la respuesta. Cuando el bucle para, i vale exactamente la longitud.',
    'Trampas: no inicializar i a cero, devolver i menos uno, o llamar a strlen, que no está permitida.',
    'Tu turno: son cuatro líneas. Escríbelas, y compáralas con la animación del ejercicio.',
]
PRON = "'ft_strlen' = 'efe-te estr-len'. 'strlen' = 'estr-len'. 'int' = 'int'. 'char asterisco str' tal cual. 'str de i' tal cual. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('Prototipo,', 'int,', 'ft,', 'stlen,', 'char,', 'asterisco,', 'str.'), ['Prototipo:', 'int', 'ft_strlen(char', '*str).']),
        (('FT', 'estrelen'), ['ft_strlen']), (('STRDI', 'no', 'sea', 'la', 'barra', 'cero,'), ['str[i]', 'no', 'sea', "'\\0',"]),
        (('la', 'barra', 'cero,', 'se'), ['la', "'\\0',", 'se']), (('de', 'la', 'barra', 'cero.'), ['del', "'\\0'."]), (('La', 'barra', 'cero', 'no'), ['El', "'\\0'", 'no']),
        (('la', 'barra', 'cero,', 'así'), ['el', "'\\0',", 'así']), (('i', 'a', 'cero.'), ['i', 'a', '0;']), (('i', 'menos', 'uno.'), ['i', '-', '1;']), (('a', 'Strelen,'), ['a', 'strlen,'])]
FIX = {'alien': 'Alien', 'elástico': 'Elástico', 'uno.': '1,', 'Cero.': '0.', 'plan.': 'plan:', 'Fíjate,': 'Fíjate:', 'Trampas.': 'Trampas:', 'turno.': 'turno:', 'vacío?': 'vacío,', 'Solo': 'solo', 'comillas.': 'comillas?'}
CTX = [('uno.', 'Y', 'y'), ('cero.', 'Devolver', 'devolver'), ('uno.', 'O', 'o')]
DRAMA = {'congela.', 'str).', 'cuenta.', 'comillas?', 'vuelta.', 'devuelve.', 'longitud.', 'permitida.'}
