S = [
    'fizzbuzz. En la cocina vive el Microondas que cuenta mal: cuenta del uno al cien, pero con ciertos números grita una palabra en vez del número.',
    'El subject pide un programa que imprime los números del uno al cien, cada uno seguido de un salto de línea. Múltiplo de tres: fizz. Múltiplo de cinco: buzz. Múltiplo de los dos: fizzbuzz.',
    'Múltiplo se traduce con el módulo: n módulo tres, igual a cero.',
    'Pausa. ¿Qué imprime el programa en el número treinta?',
    'fizzbuzz. Treinta es múltiplo de tres y de cinco. Por eso el orden importa: primero compruebas el quince, y después el tres y el cinco, con else if.',
    'Segundo detalle: solo puedes usar write. Para escribir un número como cuarenta y dos necesitas sus dígitos: n entre diez, y n módulo diez, cada uno más el carácter cero. Y el cien es buzz, así que nunca escribes tres dígitos.',
    'El plan: un bucle del uno al cien, incluido; en cada vuelta decides qué escribir; y siempre, el salto de línea.',
    'Trampas del tester: empezar en cero, parar en noventa y nueve, o escribir Fizz con mayúscula. El corrector compara cada byte.',
    'Tu turno: escribe las condiciones en el orden correcto, y compáralo con la animación del ejercicio.',
]
PRON = "'fizzbuzz' = 'fis-bas'. 'fizz' = 'fis'. 'buzz' = 'bas'. 'else if' = 'els if'. 'write' = 'ráit'. 'n módulo tres' tal cual. 'Fizz con mayúscula' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('con', 'el', 'módulo', 'N', 'módulo', '3', 'igual', 'a', '0.'), ['con', 'el', 'módulo:', 'n', '%', '3', '==', '0.']),
        (('con', 'LSAFE.'), ['con', 'else', 'if.']), (('dígitos', 'N', 'entre', '10', 'y', 'N', 'módulo', '10,'), ['dígitos:', 'n', '/', '10', 'y', 'n', '%', '10,']),
        (('el', 'carácter', '0.'), ['el', 'carácter', "'0'."]), (('escribir', 'FIS', 'con'), ['escribir', 'Fizz', 'con']), (('y', 'de', '5,', 'por'), ['y', 'de', '5.', 'Por'])]
FIX = {'micromondas': 'Microondas', 'FISBOS.': 'fizzbuzz.', 'importa.': 'importa:', 'WRITE.': 'write.', 'BOSS,': 'buzz,', 'detalle.': 'detalle:', 'plan.': 'plan:',
       'incluido.': 'incluido;', 'escribir.': 'escribir;', 'tester.': 'tester:', 'turno.': 'turno:'}
CTX = [('de', '3,', '3:'), ('de', '5,', '5:'), ('los', '2,', '2:'), ('incluido.', 'En', 'en'), ('escribir.', 'Y', 'y')]
DRAMA = {'número.', 'fizzbuzz.', '0.', '30?', 'if.', 'dígitos.', 'línea.', 'byte.'}
