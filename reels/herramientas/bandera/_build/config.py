CFG = dict(
    id='bandera', cat='herramientas', titulo='La bandera de estado', accent='teal',
    doc='Herramienta 4.', crumb='› Herramientas › <b>La bandera de estado</b>', pill='Herramienta 4',
    BEATS=['gancho', 'pistas', 'estados', 'pausa', 'respuesta', 'trampa', 'cierre'],
    SPEC=[('son', 1, 0), ('int', 1, 4), ('pausa', 1, 0), ('anterior', 1, 3), ('trampa', 1, 0), ('usaras', 1, 1)],
    KEY={'bandera', 'estado', 'exactamente', 'espacio', 'primera', 'letra', 'antes', 'actual', 'int', 'levanta', 'separador', 'consulta', 'baja',
         'strcapitalizer', 'recordar', 'anterior', 'mayuscula', 'inicializarla', 'bajarla', 'viejo', 'contamina', 'epurstr', 'expandstr'},
    music=dict(entra='pistas', corte='trampa', vuelve='cierre', lp=('pausa', 'respuesta')),
    CAPS={'gancho': ('Cómo reconocerla en el subject', 'historia'), 'pistas': ('Lo que viste antes', 'entender'),
          'estados': ('int flag: levantar, consultar, bajar', 'construir'), 'pausa': ('Pausa: ¿qué recuerda?', 'metodo'),
          'respuesta': ('¿El anterior era separador?', 'entender'), 'trampa': ('Trampa: sin inicializar o sin bajar', 'trampa'),
          'cierre': ('Resumen', 'codigo')},
    meta=dict(herramienta=4),
)
