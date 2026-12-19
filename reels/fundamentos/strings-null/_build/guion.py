S = [
    'Un string en C no sabe cuánto mide. No hay ningún campo con la longitud: solo hay letras seguidas, y un tope al final.',
    'Piensa en un tren: un vagón por letra, y al final, un vagón vacío que hace de tope. Ese tope es el byte cero: barra cero.',
    'char asterisco s igual a "hola": en memoria son cinco bytes. h, o, l, a, y la barra cero que el compilador añade solo.',
    'Ojo: barra cero no es el carácter cero. El carácter cero vale cuarenta y ocho en ASCII. La barra cero vale cero de verdad.',
    'Por eso todos los recorridos tienen la misma forma: mientras s de i sea distinto de barra cero, avanza.',
    'Y como la barra cero vale cero, que en C es falso, puedes escribirlo más corto: mientras s de i.',
    'Pausa. ¿Cuántos bytes ocupa la cadena "42!" en memoria?',
    'Cuatro. Tres caracteres y la barra cero. Pero ft_strlen devuelve tres: cuenta hasta el tope, sin contarlo.',
    'En el subject lo verás en el prototipo: char asterisco str. Solo te dan la dirección del primer carácter. El final lo encuentras tú, buscando la barra cero.',
    'Y si creas un string nuevo con malloc, reserva longitud más uno. Ese uno es para la barra cero, y tienes que escribirla tú.',
    'Trampa típica: olvidar esa barra cero al final de una copia. ft_strlen o printf seguirán leyendo memoria que no es tuya, hasta encontrar un cero por casualidad.',
    'Letras seguidas, un tope, y bucles que paran en el tope. En la siguiente lección: el código ASCII.',
]
PRON = ("'char asterisco s' tal cual. 'barra cero' tal cual. 'ft_strlen' = 'efe-te estr-len'. 'printf' = 'print-ef'. 'malloc' = 'mal-ok'. 'ASCII' = 'ás-ki'. La cadena 42! se lee 'cuarenta y dos, exclamación'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta.")

Z = "'\\0'"
JOIN = [(('tope', 'y', 'bucle'), ['tope,', 'y', 'bucles']),
        (('byte', '0,', 'barra', '0.'), ['byte', '0:', Z + '.']),
        (('char', 'asterisco', 's', 'igual', 'a', 'hola.', 'En'), ['char', '*s', '=', '"hola":', 'en']),
        (('la', 'barra', '0', 'que'), ['la', Z, 'que']),
        (('Ojo,', 'barra', 'cero', 'no'), ['Ojo:', Z, 'no']),
        (('el', 'carácter', 'cero.'), ['el', 'carácter', "'0'."]),
        (('El', 'carácter', 'cero', 'vale'), ['El', 'carácter', "'0'", 'vale']),
        (('La', 'barra', 'cero', 'vale', 'cero'), ['La', Z, 'vale', '0']),
        (('Mientras', 'SDI', 'sea', 'distinto', 'de', 'barra', 'cero,'), ['Mientras', 's[i]', 'sea', 'distinto', 'de', Z + ',']),
        (('la', 'barra', 'cero', 'vale', 'cero,'), ['la', Z, 'vale', '0,']),
        (('Mientras', 'SDI.'), ['Mientras', 's[i].']),
        (('42', 'exclamación'), ['"42!"']),
        (('la', 'barra', 'cero.', 'Pero'), ['la', Z + '.', 'Pero']),
        (('FT', 'Strangland'), ['ft_strlen']), (('FT', 'Stranglen'), ['ft_strlen']),
        (('char', 'asterisco', 'str.'), ['char', '*str.']),
        (('buscando', 'la', 'barra', 'cero.'), ['buscando', 'la', Z + '.']),
        (('longitud', 'más', '1.'), ['longitud', '+', '1.']),
        (('para', 'la', 'barra', '0', 'y'), ['para', 'la', Z + ',', 'y']),
        (('esa', 'barra', '0'), ['esa', Z])]
FIX = {'longitud.': 'longitud:', 'seguidas': 'seguidas,', 'tren,': 'tren:', 'forma.': 'forma:', 'corto.': 'corto:', '4.': 'Cuatro.',
       'Subject': 'subject', 'prototipo': 'prototipo:', 'típica.': 'típica:', 'Printef': 'printf', 'tuya': 'tuya,', 'lección,': 'lección:'}
CTX = [('5', 'bytes,', 'bytes.'), ('l,', 'a', 'a,'), ('devuelve', 'tres.', '3:'), ('encuentras', 'tú', 'tú,')]
DRAMA = {'mide.', 'final.', "'\\0'.", 'solo.', 'verdad.', 'avanza.', 's[i].', 'memoria?', 'contarlo.', 'carácter.', 'tú.', 'casualidad.'}
