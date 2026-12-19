CFG = dict(
    id='value-vs-pointer', cat='fundamentos', titulo='Valor vs índice vs puntero', accent='blue',
    doc='Módulo 00 · lección 6.', crumb='› Fundamentos › 00 · <b>Valor, índice y puntero</b>', pill='Módulo 00 · lección 6',
    BEATS=['gancho', 'tres', 'valor', 'puntero', 'deref', 'pausa', 'no', 'swap', 'asterisco', 'trampa', 'cierre'],
    SPEC=[('tres', 1, 3), ('valor', 2, 1), ('puntero', 1, 1), ('llegar', 1, 3), ('pausa', 1, 0), ('copia', 3, 1), ('ftswap', 1, 2), ('fijate', 1, 1), ('trampa', 1, 0), ('valor', 4, 0)],
    KEY={'casillero', 'valor', 'indice', 'direccion', 'x', 'puntero', 'p', 'asterisco', '42', '99', 'original', 'copia', 'ftswap', 'a', 'b', 'declaracion', 'expresion', 'inicializar', 'azar', 'big'},
    music=dict(entra='tres', corte='trampa', vuelve='cierre', lp=('swap', 'trampa')),
    CAPS={'gancho': ('Dar la dirección, no el pedido', 'historia'), 'tres': ('Valor, índice y dirección', 'entender'), 'valor': ('int x = 42 · i = 2 · &x', 'entender'),
          'puntero': ('int *p = &x', 'construir'), 'deref': ('*p sigue la flecha', 'construir'), 'pausa': ('Pausa: ¿cambia x?', 'metodo'), 'no': ('Una copia no llega al original', 'entender'),
          'swap': ('ft_swap(int *a, int *b)', 'metodo'), 'asterisco': ('El * en declaración y en expresión', 'entender'), 'trampa': ('Trampa: puntero sin inicializar', 'trampa'),
          'cierre': ('Resumen', 'codigo')},
    meta=dict(modulo='00'),
)
