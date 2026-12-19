S = [
    'Herramienta: aritmética ASCII. La reconoces cuando el subject habla de letras que cambian: uppercase, lowercase, rotate. O de dígitos que hay que convertir en números.',
    'Primero, el rango: c mayor o igual que la a, y menor o igual que la z.',
    'Para cambiar de mayúscula a minúscula, más o menos treinta y dos. Para un dígito, menos el carácter cero. Y para rotar: la posición, más el desplazamiento, módulo veintiséis.',
    'Pausa. ¿Qué carácter es la B mayúscula, más treinta y dos?',
    'La b minúscula. Sesenta y seis, más treinta y dos: noventa y ocho.',
    'Trampa: aplicar la cuenta sin comprobar el rango. El resto de caracteres no debe cambiar.',
    'La usarás en ulstr, rot_13, rotone, repeat_alpha y ft_atoi.',
]
PRON = "'ASCII' = 'ás-ki'. 'uppercase', 'lowercase' y 'rotate' en inglés. Las letras sueltas 'a', 'z', 'B', 'b' se pronuncian como letras. 'ulstr' = 'u-ele-ese-te-erre'. 'rot_13' = 'rot trece'. 'rotone' = 'rot-uan'. 'repeat_alpha' = 'ripít alfa'. 'ft_atoi' = 'efe-te a-tói'. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."
JOIN = [(('A', 'y'), ["'a'", 'y']), (('B', 'mayúscula'), ["'B'", 'mayúscula,']), (('B', 'minúscula.'), ["'b'", 'minúscula.']), (('FTA', 'TOI.'), ['ft_atoi.'])]
FIX = {'Herramienta': 'Herramienta:', 'cambian,': 'cambian:', 'rotate,': 'rotate.', 'Z.': "'z'.", 'rotar,': 'rotar:', '32,': '32:', 'Trampa.': 'Trampa:',
       'ULSTR,': 'ulstr,', 'ROT13,': 'rot_13,', 'ROTOWN,': 'rotone,', 'REPEATALFA': 'repeat_alpha'}
CTX = [('rotate,', 'o', 'O'), ('el', 'rango,', 'rango:'), ('rango,', 'C', 'c'), ('carácter', 'cero.', "'0'."), ('minúscula.', '66', '66,')]
DRAMA = {'números.', "'z'.", '26.', '32?', '98.'}
