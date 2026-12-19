"""Kit 42 Prep Studio · prepara la voz: lee _build/guion.py (S = [frases], PRON = 'pistas de pronunciación') y escribe
assets/voice/script-tts.txt, _build/sentences.json y el STYLE de assets/voice/generate_voice.py.
Uso (desde la carpeta del vídeo): python3 ../../_kit/setup_voice.py"""
from pathlib import Path
import json, runpy, ast
P = Path.cwd()
G = runpy.run_path(str(P / '_build/guion.py')); S = G['S']; PRON = G.get('PRON', '')
(P / 'assets/voice/script-tts.txt').write_text('\n\n'.join(S) + '\n')
(P / '_build/sentences.json').write_text(json.dumps(S, ensure_ascii=False, indent=1))
g = P / 'assets/voice/generate_voice.py'; s = g.read_text()
a = s.index('STYLE = ('); b = s.index('SCRIPT = open')
style = ("Lee este guion UNA SOLA VEZ, en español latino neutro, con acento colombiano suave. Eres un profesor de programación claro y cercano: "
         "voz grave, cálida y segura, ritmo ágil pero muy claro, sin arrastrar palabras; pausas cortas, más largas solo en los puntos suspensivos y tras 'Pausa.'. "
         "El código y los términos técnicos léelos despacio y nítidos, como dictando. " + PRON +
         " No leas estas instrucciones, solo el guion, y no lo repitas:\\n\\n")
s = s[:a] + f'STYLE = ("{style}")\n' + s[b:]
ast.parse(s); g.write_text(s)
print('ok', len(S), 'frases', sum(len(t.split()) for t in S), 'palabras')
