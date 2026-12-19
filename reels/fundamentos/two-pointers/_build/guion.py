S = [
    'Para dar la vuelta a una fila de libros no necesitas otra estantería. Pones una mano en cada extremo, cambias los dos libros, y las manos avanzan hacia el centro.',
    'Esa es la técnica de los dos punteros: dos índices sobre el mismo array, que se mueven de forma coordinada.',
    'El caso clásico: left empieza en cero, y right en la longitud menos uno. Es decir, en el último carácter, no en la barra cero.',
    'En cada vuelta trabajas con s de left y s de right. Luego left sube, y right baja.',
    '¿Cuándo paras? Mientras left sea menor que right, sigues. Cuando se encuentran o se cruzan, ya está todo hecho.',
    'Pausa. Con "hola", que tiene cuatro letras, ¿cuántos intercambios haces?',
    'Dos. La h con la a, y la o con la l. Cada intercambio coloca dos letras, así que solo recorres la mitad.',
    'Esto es ft_strrev: invertir el string en el sitio, sin memoria extra. Cómo intercambiar dos chars, ya lo sabes: con una variable temporal.',
    'Los dos punteros no siempre van en sentidos opuestos. En last_word, avanzas hasta el final, retrocedes saltando los espacios, y un segundo índice marca dónde empieza la última palabra.',
    'Antes de escribir, pregúntate: ¿dónde empieza cada índice, cuándo se mueve cada uno, y cuándo paro?',
    'Trampa típica: poner right en la longitud, sin el menos uno. El primer intercambio mueve la barra cero al principio, y el string queda vacío.',
    'Dos índices, un movimiento para cada uno, y una condición de parada. En la siguiente lección: ventana deslizante y banderas.',
]
PRON = ("'left' = 'left' en inglés. 'right' = 'ráit'. 's de left' tal cual. 'ft_strrev' = 'efe-te estr-rev'. 'last_word' = 'last uord'. 'char' = 'char'. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta.")

# ---- subtítulos (reglas para ../../_kit/vo_patch.py)
JOIN = [(('la', 'longitud', 'menos', 'uno,'), ['len', '-', '1,']), (('la', 'barra', 'cero.'), ['el', "'\\0'."]), (('S', 'de', 'left'), ['s[left]']), (('S', 'de', 'right.'), ['s[right].']),
        (('left', 'sube', 'y', 'right', 'baja.'), ['left++,', 'y', 'right--.']), (('left', 'sea', 'menor', 'que', 'right,'), ['left', '<', 'right,']), (('FTSTRREV,',), ['ft_strrev:']),
        (('Last', 'Word'), ['last_word,']), (('right', 'en', 'la', 'longitud,'), ['right', '=', 'len,']), (('sin', 'el', 'menos', 'uno.'), ['sin', 'el', '-', '1.']),
        (('la', 'barra', 'cero', 'al'), ['el', "'\\0'", 'al'])]
FIX = {'clásico,': 'clásico:', 'cero': '0', 'punteros,': 'punteros:', 'hola,': '"hola",', 'H': 'h', 'A': 'a,', 'espacios': 'espacios,', 'O': 'o', 'L.': 'l.', 'sabes,': 'sabes:', 'pregúntate,': 'pregúntate:',
       'índice?': 'índice,', 'paro.': 'paro?', 'típica,': 'típica:', 'lección,': 'lección:', 'libros': 'libros', 'extremo,': 'extremo,'}
CTX = [('dos', 'libros', 'libros,'), ('cada', 'uno', 'uno,')]
DRAMA = {'centro.', 'coordinada.', "'\\0'.", 'right--.', 'hecho.', 'haces?', 'mitad.', 'temporal.', 'palabra.', 'paro?', 'vacío.'}
