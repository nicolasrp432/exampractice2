S = [
    'Antes de cualquier ejercicio, una pregunta: ¿qué es exactamente un programa? Rosa tiene la respuesta en la mano: una receta.',
    'Una receta es solo texto. No hace pan. Alguien tiene que seguirla, paso a paso, y en orden.',
    'En C pasa lo mismo. Tu archivo punto c es texto: el código fuente. Y la CPU no entiende texto.',
    'Por eso lo compilas. cc lee el texto, comprueba la sintaxis y genera un ejecutable: a punto out. En 42, siempre con menos Wall, menos Wextra y menos Werror: cualquier aviso cuenta como error.',
    'Al ejecutar punto barra a punto out, el programa entra siempre por la misma puerta: la función main. Y desde ahí ejecuta una línea detrás de otra, de arriba abajo.',
    'write escribe bytes. El primer argumento es el destino: uno es la salida estándar, la pantalla. El segundo, el texto. Y el tercero, cuántos bytes, exactamente.',
    'Pausa. ¿Qué imprime write, uno, hola, dos?',
    'Solo h, o. write no busca el final del texto: escribe los bytes que le pides, ni uno más.',
    'Y return cero termina el programa y le dice al sistema: todo ha ido bien.',
    'Ahora, cómo se lee un subject. Assignment name: el nombre exacto. Expected files: el archivo que entregas. Allowed functions: lo único que puedes usar. Aquí, solo write.',
    'Y la frase clave. Si dice write a program, escribes un main que recibe los argumentos e imprime. Si dice write a function, entregas solo la función, con su prototipo exacto, y sin main.',
    'Trampa típica: el salto de línea. El corrector compara tu salida byte a byte. Sin la barra ene del final, el test falla aunque en pantalla se vea igual.',
    'Texto, compilar, main, en orden, y return. Así funciona cualquier programa. En la siguiente lección: variables y tipos.',
]
PRON = ("'cc' se pronuncia 'ce ce'. 'a punto out' tal cual ('a punto aut'). 'punto barra a punto out' = 'punto barra a punto aut'. '-Wall' es 'menos güol', 'menos Wextra' = 'menos uéxtra', "
        "'menos Werror' = 'menos uérror'. 'main' = 'méin'. 'write' = 'ráit'. 'return' = 'ritérn'. 'Assignment name' en inglés ('asáinment néim'), 'Expected files' ('ekspékted fáils'), "
        "'Allowed functions' ('aláud fánkshons'), 'write a program' ('ráit a próugram'), 'write a function' ('ráit a fánkshon'). 'h, o' son las letras 'hache, o'. 'barra ene' tal cual. "
        "'CPU' = 'ce pe u'. 'Pausa.' seguido de un silencio de un segundo después de la pregunta.")

# ---- subtítulos (reglas para ../../_kit/vo_patch.py)
JOIN = [(('"-wool",', '"-woextra",', '"-woerror".'), ['-Wall,', '-Wextra', 'y', '-Werror:']), (('a', '.out.'), ['a.out.']), (('.a', '.out,'), ['./a.out,']), (('write1', 'o', 'la', '2?'), ['write(1,', '"hola",', '2)?']), 
        (('barra', 'N'), ['\\n'])]
FIX = {'Grite.': 'write.', 'pregunta.': 'pregunta:', 'mano.': 'mano:', '.c': '.c', 'CC': 'cc', 'ejecutable,': 'ejecutable:', 
       'puerta,': 'puerta:', 'Write': 'write', 'destino.': 'destino:', 'HO.': '"ho".', 'Grite': 'write', 'sistema.': 'sistema:',
       'name,': 'name:', 'files,': 'files:', 'functions,': 'functions:', 'clave.': 'clave:', 'típica,': 'típica:', 'Compilar,': 'compilar,', 'Main,': 'main,', 'En': 'En', 'Orden': 'orden',
       'Return.': 'return.', 'lección,': 'lección:', 'Variables': 'variables', 'Tipos.': 'tipos.', 'entrega': 'entregas', 'a': 'a'}
CTX = [('es', 'texto,', 'texto:'), ('Texto,', 'En', 'en'), ('compilar,', 'En', 'en'), ('Main,', 'En', 'en'), ('Uno', 'es', 'es'), ('dice', 'Write', 'write'), ('abajo.', 'Write', 'write')]
DRAMA = {'receta.', 'pan.', 'texto.', 'error.', 'exactamente.', '2)?', 'más.', 'bien.', 'write.', 'main.', 'igual.'}
