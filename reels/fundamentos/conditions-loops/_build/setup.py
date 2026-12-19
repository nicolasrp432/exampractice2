"""Setup «Fundamentos #0 · Primitivas» (exampractice, serie horizontal 16:9). Guion TTS + estilo de voz.
Uso: python3 _build/setup.py"""
from pathlib import Path
import json, ast
R = Path(__file__).resolve().parent.parent
S = [
    'Todo programa en C, desde el más fácil hasta ft_split, se construye con solo tres piezas. Hoy las vas a ver en una panadería.',
    'Rosa abre a las cinco de la mañana. Y su día entero... es un programa.',
    'Primera pieza: la variable. Rosa guarda todo en frascos con etiqueta. Cada frasco tiene un tamaño, un nombre, y algo dentro.',
    'En C es igual. int masas igual a doce. int es el tamaño: un número entero. masas es la etiqueta. Y doce, lo que hay dentro.',
    'Si cambias lo de dentro, el frasco sigue siendo el mismo: masas igual a masas menos uno. Ahora quedan once.',
    'Segunda pieza: el if. Antes de hornear, Rosa mira la masa. Si ha subido, al horno. Si no, espera.',
    'En C: if, y entre paréntesis, la condición. Si es verdadera, se ejecuta lo que hay entre llaves. Si es falsa, salta al else.',
    'Tercera pieza: el while. Rosa no forma una sola barra: forma barras mientras le quede masa.',
    'while, masas mayor que cero: forma una barra, y resta uno. Cuando la condición deja de cumplirse, el bucle termina.',
    'Ojo: si olvidas restar, masas nunca cambia, la condición siempre es verdadera... y Rosa no sale nunca de la panadería. Un bucle infinito.',
    'Casi siempre, el while va con un contador: i empieza en uno, y en cada vuelta, i más más.',
    'Ahora, el método. Mira fizzbuzz, del examen. Antes de escribir, pregunta. ¿Qué se repite? Contar del uno al cien: un while con un contador. ¿Qué se decide? Si es múltiplo de tres, de cinco, o de los dos: un if, con el operador módulo. ¿Qué se guarda? El número actual: una variable.',
    'Prueba a mano. Tres: fizz. Cinco: buzz. Quince es múltiplo de los dos: fizzbuzz. Por eso ese if va primero: si preguntas antes por el tres, el quince nunca llega a fizzbuzz.',
    'Variable, if, while. Con estas tres piezas puedes leer cualquier ejercicio. Practícalas con fizzbuzz, ft_strlen y ft_putstr. Y en el siguiente fundamento: argc y argv.',
]
(R / 'assets/voice/script-tts.txt').write_text('\n\n'.join(S) + '\n')
(R / '_build/sentences.json').write_text(json.dumps(S, ensure_ascii=False, indent=1))
g = R / 'assets/voice/generate_voice.py'; s = g.read_text()
a = s.index('STYLE = ('); b = s.index("SCRIPT = open")
s = s[:a] + '''STYLE = ("Lee este guion UNA SOLA VEZ, en español latino neutro, con acento colombiano suave. Eres un profesor cercano que cuenta una pequeña historia para enseñar las bases de la programación en C: "
         "voz grave, cálida y segura, con curiosidad y calma, ritmo ágil pero claro: no arrastres las palabras, pausas cortas salvo las marcadas con puntos suspensivos. "
         "'ft_split' se pronuncia 'efe-te split'. 'ft_strlen' se pronuncia 'efe-te estrlen'. 'ft_putstr' se pronuncia 'efe-te put-estr'. 'int' se pronuncia 'int'. 'if' se pronuncia 'if'. 'else' se pronuncia 'els'. 'while' se pronuncia 'guáil'. 'fizzbuzz' se pronuncia 'fis-bas'. 'fizz' se pronuncia 'fis'. 'buzz' se pronuncia 'bas'. 'argc' se pronuncia 'arg-ce'. 'argv' se pronuncia 'arg-ve'. 'i más más' tal cual. "
         "Las líneas de código ('int masas igual a doce', 'masas igual a masas menos uno', 'while, masas mayor que cero') léelas despacio y claras, como dictando. "
         "'Ojo' como aviso amistoso; 'Un bucle infinito.' con un toque de humor. 'Variable, if, while.' marcadas una por una, como un resumen. "
         "No leas estas instrucciones, solo el guion, y no lo repitas:\\n\\n")
''' + s[b:]
g.write_text(s); ast.parse(s)
print('ok', sum(len(t.split()) for t in S), 'palabras')
