S = [
    'Rosa guarda cada ingrediente en un frasco. Y el tamaño no le da igual: uno pequeño para la sal, uno grande para la harina.',
    'Una variable es eso: una caja en la memoria, con un nombre, un tipo y un valor.',
    'El tipo decide el tamaño de la caja. char ocupa un byte. int, cuatro bytes. long, ocho.',
    'Declarar reserva la caja: int x igual a cinco. Asignar cambia lo de dentro: x igual a x más tres. Primero lee el cinco, suma tres y guarda ocho en la misma caja. El cinco desaparece.',
    'Un char también es un número. char c igual a A, entre comillas simples, guarda un sesenta y cinco: el código ASCII de la letra.',
    'Pausa. Si un int tiene cuatro bytes, ¿cuál es el número más grande que cabe?',
    'Dos mil ciento cuarenta y siete millones, cuatrocientos ochenta y tres mil seiscientos cuarenta y siete. Si te pasas, el valor da la vuelta a negativo. En C es comportamiento indefinido: nunca cuentes con ello.',
    'Por eso, cuando un cálculo se puede pasar, se usa long. Por ejemplo, en ft_itoa: cambiar de signo el int más pequeño no cabe en un int, pero en un long sí.',
    'Cómo aplicarlo a un subject: el prototipo ya te dice los tipos. ft_strlen devuelve un int. ft_swap recibe dos punteros a int. ft_putstr recibe un char asterisco. Cópialo tal cual.',
    'Trampa típica: una variable sin inicializar no vale cero. Vale lo que hubiera en esa memoria. Si vas a contar, empieza con i igual a cero.',
    'Caja, nombre, tipo y valor. Y el tipo decide qué cabe. En la siguiente lección: decisiones y bucles.',
]
PRON = ("'char' = 'char' (como en charla). 'int' = 'int'. 'long' = 'long'. 'ASCII' = 'ásqui'. 'ft_itoa' = 'efe-te ái-tu-a'. 'ft_strlen' = 'efe-te estrlen'. 'ft_swap' = 'efe-te suáp'. "
        "'ft_putstr' = 'efe-te put-estr'. 'char asterisco' tal cual. 'Pausa.' seguido de un silencio de un segundo después de la pregunta. "
        "El número largo léelo despacio y claro.")

# ---- subtítulos (reglas para ../../_kit/vo_patch.py)
JOIN = [(('2', ',147', ',483', ',647'), ['2.147.483.647.']), (('FT', 'y', 'TOA.'), ['ft_itoa:']), (('FT', 'Strength'), ['ft_strlen']), (('FT', 'Swap'), ['ft_swap']),
        (('FT', 'Putstre'), ['ft_putstr']), (('Asignar,', 'cámbialo', 'de', 'dentro.'), ['Asignar', 'cambia', 'lo', 'de', 'dentro:'])]
FIX = {'char': 'char', 'Char': 'char', 'a,': "'A',", '65,': '65:', 'indefinido.': 'indefinido:',
       'ejemplo,': 'ejemplo,', '¿Cómo': 'Cómo', 'subject?': 'subject:', 'típica.': 'típica:', 'menoria.': 'memoria.', 'que': 'que', 'lección,': 'lección:', '8.': '8.',}
CTX = [('la', 'caja,', 'caja:'), ('la', 'caja.', 'caja:'), ('es', 'eso,', 'eso:'), ('decide', 'que', 'qué')]
DRAMA = {'harina.', 'valor.', '8.', 'desaparece.', 'letra.', 'cabe?', 'ello.', 'sí.', 'cual.', 'cero.'}
