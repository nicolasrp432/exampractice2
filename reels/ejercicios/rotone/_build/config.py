CFG = dict(
    id='rotone', cat='ejercicios', titulo='rotone', accent='purple',
    doc='Exam Rank 02 · nivel 1.', crumb='› Ejercicios › Nivel 1 › <b>rotone</b>', pill='Exam Rank 02 · nivel 1',
    BEATS=['gancho', 'subject', 'masuno', 'pausa', 'llave', 'aparte', 'orden', 'trampas', 'turno'],
    SPEC=[('subject', 1, 1), ('es', 1, 0), ('pausa', 1, 0), ('la', 7, 0), ('por', 2, 0), ('fijate', 1, 0), ('trampas', 1, 0), ('tu', 1, 0)],
    KEY={'rotone', 'raton', 'teletransportador', 'peldano', 'siguiente', 'z', 'a', 'mayusculas', 'rot13', '1', 'sumar', 'llave', '122', '123', 'letra', 'aparte',
         'demas', 'igual', 'orden', 'primero', 'despues', 'trampas', 'turno', 'condiciones'},
    music=dict(entra='subject', corte='trampas', vuelve='turno', lp=('aparte', 'trampas')),
    CAPS={'gancho': ('El Ratón Teletransportador', 'historia'), 'subject': ('Qué pide el subject', 'entender'), 'masuno': ('rot_13 con +1', 'entender'),
          'pausa': ("Pausa: ¿'z' + 1?", 'metodo'), 'llave': ("'{': 123 ya no es letra", 'entender'), 'aparte': ("'z' y 'Z': casos aparte", 'construir'),
          'orden': ('El orden de las condiciones', 'metodo'), 'trampas': ('Trampas', 'trampa'), 'turno': ('Tu turno', 'codigo')},
    meta=dict(nivel=1),
)
