S = [
    'Rosa no repite la receta de la masa cada vez. La escribe una vez, le pone nombre, y la usa siempre que la necesita. Eso es una función.',
    'Una función tiene cuatro partes: el tipo que devuelve, el nombre, los parámetros entre paréntesis, y el cuerpo entre llaves.',
    'int doble, int x: recibe un int, y devuelve un int. Dentro, return x por dos.',
    'Desde main la llamas: int r igual a doble de a. main se pausa, doble trabaja, y return entrega el resultado, que se guarda en r.',
    'Ahora lo importante: el parámetro es una copia. Cuando llamas doble de a, x recibe una copia del valor de a, en su propia caja.',
    'Pausa. Si dentro de la función haces x igual a cero, ¿cuánto vale a en main?',
    'Sigue valiendo veintiuno. La función cambió su copia, no el original. Por eso ft_swap recibe punteros: con una copia no podría cambiar nada fuera.',
    'Y si la función no devuelve nada, su tipo es void. ft_putstr escribe en pantalla, pero no devuelve ningún valor.',
    'En el subject, el prototipo es un contrato: tipo de retorno, nombre y parámetros, exactamente como están escritos. El corrector llama a tu función con ese prototipo.',
    'Trampa típica: una función que no es void y llega al final sin return. Con menos Wall y menos Werror, ni siquiera compila.',
    'Prototipo, parámetros que son copias, y return. En la siguiente lección: arrays e índices.',
]
PRON = ("'int' = 'int'. 'doble' tal cual. 'main' = 'méin'. 'return' = 'ritérn'. 'void' = 'void'. 'ft_swap' = 'efe-te suáp'. 'ft_putstr' = 'efe-te put-estr'. "
        "'menos Wall' = 'menos güol', 'menos Werror' = 'menos uérror'. 'x por dos' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta.")

JOIN = [(('int', 'doble', 'coma', 'int', 'x.'), ['int', 'doble(int', 'x):']), (('x', 'por', '2.'), ['x', '*', '2.']), (('doble', 'de', 'a.'), ['doble(a).']), (('doble', 'de', 'a,'), ['doble(a),']),
        (('FTSwap',), ['ft_swap']), (('FTPutster',), ['ft_putstr']), (('menos', 'wall', 'y', 'menos', 'error,'), ['-Wall', 'y', '-Werror,'])]
FIX = {'partes,': 'partes:', 'Recibe': 'recibe', 'Main': 'main', 'importante.': 'importante:', 'Subject,': 'subject,', 'contrato,': 'contrato:',
       'típica,': 'típica:', 'lección,': 'lección:', 'afuera.': 'fuera.'}
CTX = [('cada', 'vez,', 'vez.'), ('vez,', 'la', 'La'), ('la', 'llamas', 'llamas:'), ('importante.', 'El', 'el'), ('contrato,', 'tipo', 'tipo'), ('típica,', 'una', 'una')]
DRAMA = {'función.', 'llaves.', 'r.', 'caja.', 'main?', '21.', 'valor.', 'prototipo.', 'compila.'}
