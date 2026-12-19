CFG = dict(
    id='strings', cat='herramientas', titulo='Strings y char *', accent='teal',
    doc='Herramienta 1.', crumb='› Herramientas › <b>Strings y char *</b>', pill='Herramienta 1 · strings',
    BEATS=['gancho', 'bucle', 'pistas', 'pausa', 'cuatro', 'trampa', 'cierre'],
    SPEC=[('sin', 1, 0), ('pistas', 1, 0), ('pausa', 1, 0), ('4', 1, 0), ('trampa', 1, 0), ('usaras', 1, 1)],
    KEY={'string', 'char', 'tamano', '0', 'si', 'bucle', 'takes', 'displays', 'str', 'hola', '4', 'longitud', 'trampa', 'final',
         'ftputstr', 'ftstrlen', 'firstword', 'nivel'},
    music=dict(entra='bucle', corte='trampa', vuelve='cierre', lp=('pistas', 'trampa')),
    CAPS={'gancho': ('Recorrer un string: char * sin tamaño', 'historia'), 'bucle': ('El bucle: while (s[i]) … i++', 'construir'),
          'pistas': ('Pistas en el subject', 'metodo'), 'pausa': ('Pausa: ¿cuánto vale i con "hola"?', 'metodo'),
          'cuatro': ("i = 4: justo en '\\0' (la longitud)", 'entender'), 'trampa': ("Trampa: copia sin '\\0'", 'trampa'),
          'cierre': ('Dónde la usarás', 'codigo')},
    meta=dict(herramienta=1),
)
