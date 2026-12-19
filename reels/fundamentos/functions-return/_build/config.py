CFG = dict(
    id='functions-return', cat='fundamentos', titulo='Funciones, parámetros y return', accent='blue',
    doc='Módulo 00 · lección 4.', crumb='› Fundamentos › 00 · <b>Funciones y return</b>', pill='Módulo 00 · lección 4',
    BEATS=['gancho', 'partes', 'doble', 'llamar', 'copia', 'pausa', 'sigue', 'void', 'subject', 'trampa', 'cierre'],
    SPEC=[('tiene', 1, 2), ('dobleint', 1, 1), ('desde', 1, 0), ('ahora', 1, 0), ('pausa', 2, 0), ('sigue', 1, 0), ('nada', 2, 6), ('subject', 1, 2), ('trampa', 1, 0), ('prototipo', 3, 0)],
    KEY={'funcion', 'tipo', 'nombre', 'parametros', 'cuerpo', 'int', 'return', 'main', 'copia', 'original', 'ftswap', 'punteros', 'void', 'ftputstr', 'prototipo', 'contrato', 'compila', '21', 'cero', 'copias'},
    music=dict(entra='partes', corte='trampa', vuelve='cierre', lp=('subject', 'trampa')),
    CAPS={'gancho': ('Escribir una vez, usar siempre', 'historia'), 'partes': ('Las 4 partes de una función', 'entender'), 'doble': ('int doble(int x)', 'construir'),
          'llamar': ('Llamar desde main y return', 'construir'), 'copia': ('El parámetro es una copia', 'entender'), 'pausa': ('Pausa: ¿cuánto vale a?', 'metodo'),
          'sigue': ('Por eso ft_swap usa punteros', 'entender'), 'void': ('void: no devuelve nada', 'entender'), 'subject': ('El prototipo es un contrato', 'metodo'),
          'trampa': ('Trampa: olvidar el return', 'trampa'), 'cierre': ('Resumen', 'codigo')},
    meta=dict(modulo='00'),
)
