S = [
    'search_and_replace. El Ninja Reemplazador recorre la lista de ingredientes, y cambia uno por otro.',
    'El subject pide un programa que recibe tres argumentos: un string, una letra a buscar, y otra letra para reemplazarla.',
    'Tres argumentos: argc igual a cuatro. Si no, solo un salto de línea. Y si la letra no aparece, se escribe el string tal cual.',
    'Pausa. En el ejemplo del subject: "zaz", "art", "zul". ¿Qué sale?',
    'Solo un salto de línea. "art" no es una letra: el segundo y el tercer argumento deben tener exactamente un carácter. Lo compruebas con argv de dos, de uno, igual a la barra cero.',
    'El plan: validar argc y las dos letras; recorrer argv de uno; si el carácter es argv de dos, de cero, escribir argv de tres, de cero; si no, el original. Y el salto de línea.',
    'No modifiques nada en memoria: basta con decidir qué escribes en cada posición.',
    'Trampas: comprobar argc igual a tres, olvidando el nombre del programa; aceptar argumentos de más de una letra; o perder el salto de línea final.',
    'Tu turno: escribe la validación y el bucle, y compáralos con la animación del ejercicio.',
]
PRON = "'search_and_replace' = 'serch and ripléis'. 'argc' = 'arg-ce'. 'argv de dos, de uno' = 'arg-uve de dos, de uno' (igual para los demás argv). 'zaz' = 'sas', 'art' = 'art', 'zul' = 'sul'. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('Search', 'and', 'replace.'), ['search_and_replace.']), (('ingredientes', 'y'), ['ingredientes,', 'y']), (('buscar', 'y'), ['buscar,', 'y']),
        (('cuatro,', 'si', 'no,'), ['4.', 'Si', 'no,']), (('es', 'una', 'letra.'), ['es', 'una', 'letra:']),
        (('ARGV', 'de', '2,', 'de', '1,', 'igual', 'a', 'la', 'barra', '0.'), ['argv[2][1]', 'igual', 'a', "'\\0'."]),
        (('ARGV', 'de', '1.'), ['argv[1];']), (('Si', 'el', 'carácter', 'es', 'argv', 'de', '2', 'de', '0,'), ['si', 'el', 'carácter', 'es', 'argv[2][0],']),
        (('escribir', 'argv', 'de', '3', 'de', '0,', 'sino'), ['escribir', 'argv[3][0];', 'si', 'no,']), (('bucle', 'y'), ['bucle,', 'y'])]
FIX = {'ninja': 'Ninja', 'reemplazador': 'Reemplazador', 'argumentos,': 'argumentos:', 'subject,': 'subject:', 'SAS,': '"zaz",', 'ART,': '"art",', 'ZUL,': '"zul".',
       '¿qué': '¿Qué', 'ART': '"art"', 'plan.': 'plan:', 'ARGC': 'argc', 'letras.': 'letras;', 'Recorrer': 'recorrer', 'memoria.': 'memoria:',
       'Trampas.': 'Trampas:', '3': '3,', 'programa.': 'programa;', 'Aceptar': 'aceptar', 'O': 'o', 'turno.': 'turno:'}
CTX = [('una', 'letra.', 'letra;')]
DRAMA = {'otro.', 'cual.', 'sale?', "'\\0'.", 'posición.'}
