S = [
    'ft_strcpy. La Fotocopiadora de recetas copia el original en un papel en blanco, letra a letra.',
    'El subject solo dice: reproduce el comportamiento de strcpy. Así que lo que manda es el man. Prototipo: char asterisco ft_strcpy, s1, s2.',
    'Y aquí está la primera trampa: s1 es el destino, y s2 el origen. Se copia s2 dentro de s1.',
    'El man dice dos cosas más: copia también la barra cero final, y devuelve el destino, s1.',
    'Pausa. Si s2 es "hola", ¿cuántos bytes escribe ft_strcpy en s1?',
    'Cinco. Cuatro letras, más la barra cero. Sin ella, s1 no sería un string válido.',
    'El plan: recorrer s2 copiando cada carácter en la misma posición de s1; al salir del bucle, escribir la barra cero; y devolver s1.',
    'Trampas: olvidar la barra cero, porque el bucle para justo antes de copiarla; devolver s2 en lugar de s1; o cambiar el orden de los parámetros.',
    'Tu turno: escribe el bucle y la línea que falta, y compáralo con la animación del ejercicio.',
]
PRON = "'ft_strcpy' = 'efe-te estr-copi'. 'strcpy' = 'estr-copi'. 'man' = 'man'. 'char asterisco' tal cual. 's1' = 'ese uno', 's2' = 'ese dos'. 'barra cero' tal cual. 'Pausa.' seguido de un silencio de un segundo tras la pregunta."

JOIN = [(('ft', '.strcpy,', 'la'), ['ft_strcpy.', 'La']), (('char', 'asterisco,', 'ft', '.strcpy,', 's1,', 's2.'), ['char', '*ft_strcpy(s1,', 's2).']),
        (('la', 'barra', 'cero', 'final'), ['el', "'\\0'", 'final,']), (('FT', '-StreetCopy'), ['ft_strcpy']), (('es', 'hola,'), ['es', '"hola",']),
        (('más', 'la', 'barra', 'cero.'), ['más', 'el', "'\\0'."]), (('posición', 'de', 'S1.'), ['posición', 'de', 's1;']),
        (('la', 'barra', '0', 'y'), ['el', "'\\0';", 'y']), (('la', 'barra', '0', 'porque'), ['el', "'\\0',", 'porque']),
        (('lugar', 'de', 'S1'), ['lugar', 'de', 's1;']), (('Tu', 'turno'), ['Tu', 'turno:'])]
FIX = {'fotocopiadora': 'Fotocopiadora', 'dice,': 'dice:', 'strcpy,': 'strcpy.', 'Prototipo,': 'Prototipo:', 'trampa,': 'trampa:', 'destino': 'destino,',
       'S1': 's1', 'S1.': 's1.', 'S1?': 's1?', 'S2': 's2', 'más.': 'más:', 'Cinco.': '5.', 'Cuatro': '4', 'letras': 'letras,', 'plan.': 'plan:', 'Al': 'al',
       'copiarla.': 'copiarla;', 'Devolver': 'devolver', 'así': 'Así', 'Trampas': 'Trampas:', 'falta': 'falta,'}
CTX = []
DRAMA = {'letra.', 'man.', 'origen.', 'válido.'}
