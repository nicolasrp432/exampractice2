S = [
    'ft_swap. El Sapo Mago tiene que intercambiar el agua de dos vasos, y para eso necesita un tercer vaso vacío.',
    'El subject pide una función que intercambia el contenido de dos enteros, cuyas direcciones recibe. Prototipo: void ft_swap, int asterisco a, int asterisco b.',
    'Direcciones, no valores. Para tocar los enteros de quien llama, trabajas con asterisco a y asterisco b.',
    'Pausa. Si haces asterisco a igual a asterisco b, y luego asterisco b igual a asterisco a, ¿qué pasa?',
    'Los dos acaban con el valor de b. El valor de a se perdió en la primera línea.',
    'Por eso el tercer vaso: una variable temporal, int tmp, que guarda un valor antes de pisarlo.',
    'El plan son tres movimientos: guardar uno, copiar el otro encima, y recuperar el guardado. El orden exacto, te toca a ti.',
    'Trampas: declarar tmp como puntero, int asterisco tmp, o intercambiar a y b sin asterisco, que solo cambia las copias locales.',
    'Tu turno: escribe los tres movimientos, y compáralos con la animación del ejercicio.',
]
PRON = "'ft_swap' = 'efe-te suáp'. 'void' = 'void'. 'int asterisco a' tal cual. 'asterisco a' tal cual. 'int tmp' = 'int temp'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('ft', '-swap.'), ['ft_swap.']), (('asterisco', 'A', 'y', 'asterisco', 'B.'), ['*a', 'y', '*b.']), (('asterisco', 'A', 'igual', 'a', 'asterisco', 'B'), ['*a', '=', '*b,']),
        (('asterisco', 'B', 'igual', 'a', 'asterisco', 'A,'), ['*b', '=', '*a,']), (('int', 'asterisco', 'temp,'), ['int', '*tmp,']), (('int', 'temp,'), ['int', 'tmp,'])]
FIX = {'Void': 'void', 'FTSwap': 'ft_swap,', 'Int': 'int', 'asteriscoA': '*a,', 'asteriscoB': '*b.', 'sapo': 'Sapo', 'mago': 'Mago', 'vasos': 'vasos,', 'Prototipo': 'Prototipo:', 'Direcciones': 'Direcciones,', 'valores': 'valores.', 'A': 'a', 'B.': 'b.',
       'vaso,': 'vaso:', 'temp': 'tmp', 'movimientos,': 'movimientos:', 'encima': 'encima,', 'exacto': 'exacto,', 'Trampas,': 'Trampas:', 'turno,': 'turno:', 'movimientos': 'movimientos,'}
CTX = []
DRAMA = {'vacío.', '*b.', 'pasa?', 'línea.', 'pisarlo.', 'ti.', 'locales.'}
