CFG = dict(
    id='arrays-indices', cat='fundamentos', titulo='Arrays e índices (0 .. n - 1)', accent='blue',
    doc='Módulo 00 · lección 5.', crumb='› Fundamentos › 00 · <b>Arrays e índices</b>', pill='Módulo 00 · lección 5',
    BEATS=['gancho', 'array', 'indice', 'porque', 'direccion', 'pausa', 'cuatro', 'recorrido', 'examen', 'string', 'trampa', 'cierre'],
    SPEC=[('array', 1, 1), ('llegar', 1, 1), ('por', 1, 0), ('como', 1, 1), ('pausa', 1, 0), ('cuatro', 1, 1), ('recorrido', 1, 3), ('examen', 1, 2), ('string', 1, 2), ('trampa', 1, 0), ('casillas', 2, 0)],
    KEY={'bandeja', 'array', 'memoria', 'a4', 'indice', '0', 'a0', 'a1', 'saltos', 'principio', 'direccion', 'instante', 'cuatro', 'n', '1', 'a5', 'fuera', 'i', 'sortinttab', 'tab', 'size', 'string', 'char', 'barra', 'off', 'by', 'one', 'casillas'},
    music=dict(entra='array', corte='trampa', vuelve='cierre', lp=('examen', 'trampa')),
    CAPS={'gancho': ('Una bandeja de huecos iguales', 'historia'), 'array': ('int a[4]: valores seguidos', 'entender'), 'indice': ('El índice empieza en 0', 'entender'),
          'porque': ('¿Por qué 0? Saltos desde el inicio', 'entender'), 'direccion': ('inicio + i × sizeof', 'entender'), 'pausa': ('Pausa: ¿último índice?', 'metodo'),
          'cuatro': ('De 0 a n − 1', 'entender'), 'recorrido': ('El recorrido clásico', 'construir'), 'examen': ('sort_int_tab: tab + size', 'metodo'),
          'string': ('Un string es un array de char', 'entender'), 'trampa': ('Trampa: off by one', 'trampa'), 'cierre': ('Resumen', 'codigo')},
    meta=dict(modulo='00'),
)
