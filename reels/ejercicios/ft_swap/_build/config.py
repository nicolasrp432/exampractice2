CFG = dict(
    id='ft_swap', cat='ejercicios', titulo='ft_swap', accent='purple',
    doc='Exam Rank 02 · nivel 1.', crumb='› Ejercicios › Nivel 1 › <b>ft_swap</b>', pill='Exam Rank 02 · nivel 1',
    BEATS=['gancho', 'subject', 'punteros', 'pausa', 'respuesta', 'tmp', 'plan', 'trampas', 'turno'],
    SPEC=[('subject', 1, 1), ('direcciones', 2, 0), ('haces', 1, 1), ('acaban', 1, 2), ('tercer', 2, 3), ('plan', 1, 1), ('trampas', 1, 0), ('turno', 1, 1)],
    KEY={'ftswap', 'sapo', 'mago', 'tercer', 'vaso', 'vacio', 'intercambia', 'direcciones', 'enteros', 'void', 'valores', 'perdio', 'primera', 'temporal', 'tmp',
         'guardar', 'copiar', 'recuperar', 'orden', 'exacto', 'trampas', 'puntero', 'asterisco', 'copias', 'locales', 'turno', 'movimientos', 'animacion'},
    FORCE={'*b,'},
    music=dict(entra='subject', corte='trampas', vuelve='turno', lp=('plan', 'trampas')),
    CAPS={'gancho': ('El Sapo Mago y los dos vasos', 'historia'), 'subject': ('Qué pide el subject', 'entender'), 'punteros': ('Direcciones: trabajas con *a y *b', 'entender'),
          'pausa': ('Pausa: ¿qué pasa?', 'metodo'), 'respuesta': ('Sin tmp, el valor de a se pierde', 'entender'), 'tmp': ('El tercer vaso: int tmp', 'construir'),
          'plan': ('El plan en 3 movimientos', 'metodo'), 'trampas': ('Trampas del tester', 'trampa'), 'turno': ('Tu turno', 'codigo')},
    meta=dict(nivel=1),
)
