CFG = dict(
    id='rot_13', cat='ejercicios', titulo='rot_13', accent='purple',
    doc='Exam Rank 02 · nivel 1.', crumb='› Ejercicios › Nivel 1 › <b>rot_13</b>', pill='Exam Rank 02 · nivel 1',
    BEATS=['gancho', 'subject', 'mitad', 'pausa', 'respuesta', 'caminos', 'talcual', 'trampas', 'turno'],
    SPEC=[('subject', 1, 1), ('como', 1, 0), ('pausa', 1, 0), ('en', 4, 0), ('hay', 1, 0), ('resto', 1, 1), ('trampas', 1, 0), ('turno', 1, 1)],
    KEY={'rot13', 'habitacion', 'rotulo', 'roto', '13', 'letra', 'subject', 'adelante', 'z', 'm', 'mayusculas', 'mayuscula', 'conservan', '26', 'mitad', 'sumas',
         'restas', 'n', 'posicion', 'modulo', '0', 'caminos', 'rangos', 'aparte', 'resto', 'espacios', 'cifras', 'signos', 'tal', 'cual', 'trampas', 'volver',
         'principio', 'abecedario', 'base', 'minuscula', 'turno', 'camino', 'animacion'},
    music=dict(entra='subject', corte='trampas', vuelve='turno', lp=('caminos', 'trampas')),
    CAPS={'gancho': ('El Rótulo Roto de la Habitación 13', 'historia'), 'subject': ('Qué pide el subject', 'entender'), 'mitad': ('13 es la mitad de 26', 'entender'),
          'pausa': ("Pausa: ¿en qué se convierte 'n'?", 'metodo'), 'respuesta': ("'n' → 'a': 26 % 26 = 0", 'entender'), 'caminos': ('Dos caminos: rangos o módulo', 'construir'),
          'talcual': ('El resto, tal cual', 'entender'), 'trampas': ('Trampas del tester', 'trampa'), 'turno': ('Tu turno', 'codigo')},
    meta=dict(nivel=1),
)
