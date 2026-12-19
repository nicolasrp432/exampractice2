S = [
    'ft_putstr. La Tele que grita letras recibe un texto, y lo grita letra a letra, sin añadir nada.',
    'El subject pide una función que muestra un string en la salida estándar. Recibe la dirección del primer carácter. Prototipo: void ft_putstr, char asterisco str.',
    'Es una función, no un programa: no hay main ni argv. Y es void: no devuelve nada.',
    'Pausa. Si llamas a ft_putstr con "hola", y después con "42", ¿qué aparece en la pantalla?',
    'hola42, todo pegado. ft_putstr no añade salto de línea: eso lo decide quien la llama.',
    'El plan: recorrer el string hasta la barra cero, y escribir cada carácter con write: uno, la dirección del carácter, y un byte.',
    'La herramienta es recorrer un string. El esqueleto: mientras str de i, un write, e i más más.',
    'Trampas: añadir un salto de línea al final, o usar printf, que no está permitido. Solo write.',
    'Tu turno: escribe el bucle, y compáralo con la animación del ejercicio.',
]
PRON = "'ft_putstr' = 'efe-te put-estr'. 'void' = 'void'. 'char asterisco str' tal cual. 'main' = 'méin'. 'argv' = 'arg-uve'. 'hola42' se lee 'hola cuarenta y dos'. 'write' = 'ráit'. 'str de i' tal cual. 'i más más' tal cual. 'printf' = 'print-ef'. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('ft', '-putstr.'), ['ft_putstr.']), (('void', 'ftputstr,', 'char,', 'asterisco,', 'str.'), ['void', 'ft_putstr(char', '*str);']),
        (('Hola', '42,'), ['hola42,']), (('la', 'barra', '0', 'y'), ['la', "'\\0',", 'y'])]
FIX = {'tele': 'Tele', 'texto': 'texto,', 'Prototipo,': 'Prototipo:', 'programa.': 'programa:', 'argv,': 'argv.', 'void,': 'void:', 'ftputster': 'ft_putstr',
       'hola': '"hola",', 'línea.': 'línea:', 'quién': 'quien', 'plan.': 'plan:', 'write,': 'write:', 'string,': 'string.', 'esqueleto,': 'esqueleto:',
       'strdi,': 'str[i],', 'Trampas,': 'Trampas:', 'permitido,': 'permitido.', 'turno,': 'turno:', 'bucle': 'bucle,'}
CTX = [('argv,', 'y', 'Y'), ('con', '42,', '"42",'), ('del', 'carácter', 'carácter,'), ('string,', 'el', 'El'), ('un', 'write', 'write,'), ('al', 'final', 'final,'),
       ('permitido,', 'solo', 'Solo')]
DRAMA = {'nada.', '*str);', 'pantalla?', 'pegado.', 'llama.', 'byte.', 'i++.'}
