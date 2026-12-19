S = [
    'Herramienta: recorrer un string. La reconoces cuando el subject te da un char asterisco, y ningún tamaño.',
    'Sin tamaño, el final lo marca la barra cero. Y el bucle es siempre el mismo: i empieza en cero, mientras s de i, trabajas con s de i, e i más más.',
    'Pistas en el subject: takes a string, displays, o una función que recibe char asterisco str.',
    'Pausa. Con "hola", ¿cuánto vale i cuando el bucle termina?',
    'Cuatro: justo en la barra cero. Por eso ese mismo i es la longitud.',
    'Trampa: copiar a un string nuevo y olvidar escribir la barra cero al final.',
    'La usarás en ft_putstr, ft_strlen, first_word y casi todo el nivel uno.',
]
PRON = "'char asterisco' tal cual. 'barra cero' tal cual. 's de i' tal cual. 'i más más' tal cual. 'takes a string' y 'displays' en inglés. 'char asterisco str' tal cual. 'ft_putstr' = 'efe-te put-estr'. 'ft_strlen' = 'efe-te estr-len'. 'first_word' = 'ferst uord'. La palabra hola entre comillas se lee 'hola'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

# whisper se saltó «Herramienta» (voz real en 0.22–0.86 s, comprobado con silencedetect): añadido a mano en whisper-raw.json (original en whisper-raw.orig.json)
Z = "'\\0'"
JOIN = [(('barra', 'cero.'), [Z + '.']), (('barra', 'cero', 'al'), [Z, 'al']), (('char', 'asterisco', 'y'), ['char', '*,', 'y']),
        (('takes', 'a', 'string,'), ['«takes', 'a', 'string»,']), (('char', 'asterisco', 'str.'), ['char', '*str.'])]
FIX = {'mismo.': 'mismo:', 'cero,': '0,', 'sdi': 's[i],', 'subject,': 'subject:', 'displays': '«displays»,', 'hola,': '"hola",', '4.': '4:',
       'Trampa.': 'Trampa:', 'ftputstring,': 'ft_putstr,', 'ftstringlen,': 'ft_strlen,', 'firstword': 'first_word'}
CTX = []
DRAMA = {'tamaño.', 'i++.', 'termina?', 'longitud.', 'final.'}
