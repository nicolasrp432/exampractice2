CFG = dict(
    id='ascii', cat='herramientas', titulo="ASCII: ±32 y - '0'", accent='teal',
    doc='Herramienta 2.', crumb='› Herramientas › <b>Aritmética ASCII</b>', pill='Herramienta 2 · ASCII',
    BEATS=['gancho', 'rango', 'fichas', 'pausa', 'respuesta', 'trampa', 'cierre'],
    SPEC=[('primero', 1, 0), ('para', 1, 0), ('pausa', 1, 0), ('b', 2, 1), ('trampa', 1, 0), ('usaras', 1, 1)],
    KEY={'ascii', 'uppercase', 'lowercase', 'rotate', 'digitos', 'rango', 'c', 'z', '32', '0', 'posicion', 'desplazamiento', 'modulo', '26',
         'b', '66', '98', 'comprobar', 'resto', 'ulstr', 'rot13', 'rotone', 'repeatalpha', 'ftatoi'},
    music=dict(entra='rango', corte='trampa', vuelve='cierre', lp=('pausa', 'respuesta')),
    CAPS={'gancho': ('Cómo reconocerla en un subject', 'historia'), 'rango': ("c >= 'a' && c <= 'z'", 'construir'),
          'fichas': ("±32 · - '0' · % 26", 'entender'), 'pausa': ("Pausa: ¿'B' + 32?", 'metodo'), 'respuesta': ("66 + 32 = 98 → 'b'", 'entender'),
          'trampa': ('Trampa: cuenta sin comprobar el rango', 'trampa'), 'cierre': ('Dónde la usarás', 'codigo')},
    meta=dict(herramienta=2),
)
