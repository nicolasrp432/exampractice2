CFG = dict(
    id='fizzbuzz', cat='ejercicios', titulo='fizzbuzz', accent='purple',
    doc='Exam Rank 02 · nivel 1.', crumb='› Ejercicios › Nivel 1 › <b>fizzbuzz</b>', pill='Exam Rank 02 · nivel 1',
    BEATS=['gancho', 'subject', 'modulo', 'pausa', 'respuesta', 'write', 'plan', 'trampas', 'turno'],
    SPEC=[('subject', 1, 1), ('multiplo', 4, 0), ('pausa', 1, 0), ('fizzbuzz', 3, 0), ('segundo', 1, 0), ('plan', 1, 1), ('trampas', 1, 0), ('turno', 1, 1)],
    KEY={'fizzbuzz', 'fizz', 'buzz', 'microondas', '1', '100', '3', '5', '15', 'multiplo', 'modulo', 'n', '0', '30', 'orden', 'else', 'if', 'write', 'digitos', '10',
         'bucle', 'incluido', 'siempre', 'salto', 'trampas', '99', 'byte', 'turno', 'condiciones'},
    music=dict(entra='subject', corte='trampas', vuelve='turno', lp=('write', 'trampas')),
    CAPS={'gancho': ('El Microondas que cuenta mal', 'historia'), 'subject': ('Qué pide el subject', 'entender'), 'modulo': ('Múltiplo = n % 3 == 0', 'entender'),
          'pausa': ('Pausa: ¿qué imprime el 30?', 'metodo'), 'respuesta': ('El orden importa: 15 primero', 'entender'), 'write': ('Solo write: los dígitos', 'construir'),
          'plan': ('Plan y esqueleto', 'metodo'), 'trampas': ('Trampas del tester', 'trampa'), 'turno': ('Tu turno', 'codigo')},
    meta=dict(nivel=1),
)
