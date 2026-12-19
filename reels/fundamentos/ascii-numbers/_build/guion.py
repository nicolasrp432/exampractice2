S = [
    'Para el ordenador no existen las letras. Un char es un número pequeño, de un byte, y la tabla ASCII dice qué letra corresponde a cada número.',
    'No hace falta memorizar la tabla. Basta con tres anclas: el carácter cero es cuarenta y ocho, la A mayúscula, sesenta y cinco, y la a minúscula, noventa y siete.',
    'Cada bloque es consecutivo: los dígitos van del cuarenta y ocho al cincuenta y siete, las mayúsculas del sesenta y cinco al noventa, y las minúsculas del noventa y siete al ciento veintidós.',
    'Como son números, puedes compararlos. c es minúscula si es mayor o igual que la a, y menor o igual que la z. Escríbelo con comillas simples, no con números.',
    'Y puedes hacer cuentas. Entre una minúscula y su mayúscula hay siempre treinta y dos. La a minúscula, menos treinta y dos, es la A mayúscula.',
    'Pausa. ¿Cuánto vale la expresión: la c, menos la a?',
    'Dos. Es la posición de la c en el alfabeto, contando desde cero. Con esa posición se construyen rot_13 y rotone.',
    'Para dar la vuelta al final del alfabeto, se usa el módulo veintiséis: la posición más el desplazamiento, módulo veintiséis, y vuelves a sumar la a.',
    'Y los dígitos: el carácter siete no es el número siete. Es cincuenta y cinco. Para obtener el número, le restas el carácter cero. Así trabaja ft_atoi.',
    'En el examen, ulstr te pide cambiar mayúsculas por minúsculas, y al revés. Antes de escribir código, pregúntate: ¿en qué rango está el carácter, y cuánto le sumo o le resto?',
    'Trampa típica: sumar treinta y dos sin comprobar el rango. Un espacio, un dígito o un signo también cambiarían, y el corrector compara byte a byte.',
    'Tres anclas, rangos consecutivos, más o menos treinta y dos, y menos el carácter cero. En la siguiente lección: dos punteros.',
]
PRON = "'ASCII' = 'ás-ki'. 'char' = 'char'. 'rot_13' = 'rot trece'. 'rotone' = 'rot-uan'. 'ft_atoi' = 'efe-te a-tói'. 'ulstr' = 'u-ele-ese-te-erre'. Las letras sueltas 'a', 'c', 'z', 'A' se pronuncian como letras. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('A', 'mayúscula'), ["'A'", 'mayúscula,']), (('A', 'minúscula'), ["'a'", 'minúscula,']), (('A', 'mayúscula.'), ["'A'", 'mayúscula.']), (('A', 'y'), ["'a',", 'y']),
        (('la', 'C', 'menos', 'la', 'A?'), ["'c'", '-', "'a'?"]), (('C', 'en'), ["'c'", 'en']), (('ROT', '13'), ['rot_13']), (('ROT', '1.'), ['rotone.']),
        (('carácter', '7'), ['carácter', "'7'"]), (('FT', 'Atoi.'), ['ft_atoi.']), (('número', 'le'), ['número,', 'le'])]
FIX = {'anclas.': 'anclas:', 'consecutivo.': 'consecutivo:', 'Z.': "'z'.", 'expresión': 'expresión:', 'Dos': '2.', 'A.': "'a'.", 'dígitos.': 'dígitos:', '7,': '7.',
       'Ulstra': 'ulstr', 'pregúntate,': 'pregúntate:', 'típica.': 'típica:', 'lección,': 'lección:', 'alfabeto': 'alfabeto,', 'cuentas.': 'cuentas.', 'cambiarían': 'cambiarían,'}
CTX = [('compararlos.', 'C', 'c'), ('carácter', '0', "'0'"), ('carácter', '0.', "'0'."), ('desde', 'cero.', '0.'), ('carácter', 'cero.', "'0'."), ('Dos', 'es', 'Es'), ('7,', 'es', 'Es'), ('mayúscula', '65', '65,'), ('menos', '32', '32,'), ('al', '90', '90,'), ('por', 'minúsculas', 'minúsculas,')]
DRAMA = {'letras.', 'número.', '97.', '122.', 'números.', 'mayúscula.', "'a'?", 'rotone.', "'a'.", 'ft_atoi.', 'resto?', 'byte.'}
