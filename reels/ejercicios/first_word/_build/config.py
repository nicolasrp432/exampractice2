CFG = dict(
    id='first_word', cat='ejercicios', titulo='first_word', accent='purple',
    doc='Exam Rank 02 · nivel 1.', crumb='› Ejercicios › Nivel 1 › <b>first_word</b>', pill='Exam Rank 02 · nivel 1',
    BEATS=['gancho', 'subject', 'parametros', 'pausa', 'respuesta', 'plan', 'herramientas', 'trampas', 'turno'],
    SPEC=[('subject', 1, 1), ('numero', 1, 2), ('pausa', 1, 0), ('loremipsum', 2, 0), ('plan', 1, 1), ('herramientas', 1, 0), ('trampas', 1, 0), ('turno', 1, 1)],
    KEY={'firstword', 'cuchillo', 'salta', 'corta', 'detiene', 'programa', 'string', 'primera', 'palabra', 'espacios', 'tabulaciones', 'numero', '1', 'salto',
         'loremipsum', 'coma', 'separador', 'tab', 'fases', 'saltar', 'escribir', '0', 'siempre', 'argc', 'argv', 'while', 'argv1', 'trampas', 'turno', 'bucles', 'animacion'},
    music=dict(entra='subject', corte='trampas', vuelve='turno', lp=('plan', 'trampas')),
    CAPS={'gancho': ('El Cuchillo: salta, corta, para', 'historia'), 'subject': ('Qué pide el subject', 'entender'), 'parametros': ('argc != 2 o sin palabras → "\\n"', 'entender'),
          'pausa': ('Pausa: ¿qué sale?', 'metodo'), 'respuesta': ('lorem,ipsum: la coma no separa', 'entender'), 'plan': ('El plan en 3 fases', 'metodo'),
          'herramientas': ('Herramientas y esqueleto', 'construir'), 'trampas': ('Trampas del tester', 'trampa'), 'turno': ('Tu turno', 'codigo')},
    meta=dict(nivel=1),
)
