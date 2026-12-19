# gancho
sfx('whoosh-low', .02, .14); sfx('bass-impact', c('tres') - .05, .16)
for k in range(3): sfx(['pop-a', 'pop-b', 'pop-c'][k], c('piezas') - .2 + k * .14, .16)
sfx('whoosh-clean', c('panaderia') - .25, .12)
# rosa
sfx('swipe-whoosh', FS['rosa'] - .05, .16); sfx('ding-dong', _cl('rosa', 'abre') + .1, .1)
for k in range(5): sfx('key-press', _cl('rosa', 'dia') - .1 + k * .12, .08)
sfx('chime', _cl('rosa', 'programa'), .12)
# variable
sfx('swipe-whoosh', FS['variable'] - .05, .16); sfx('menu-select', FS['variable'] + .1, .16); sfx('plop', _cl('variable', 'guarda') - .1, .14)
for w in ['tamano', 'nombre', 'dentro']: sfx('pop-b', _cl('variable', w) - .1, .14)
# int masas = 12
sfx('swipe-whoosh', FS['int'] - .05, .16); sfx('typing', FS['int'] + .1, .08)
for w in ['tamano', 'etiqueta', 'dentro']: sfx('blip-mid', _cl('int', w) - .1, .12)
sfx('typing', _cl('int', 'cambias'), .08); sfx('coin', _cl('int', 'quedan'), .14)
# if
sfx('swipe-whoosh', FS['if'] - .05, .16); sfx('menu-select', FS['if'] + .1, .16); sfx('whoosh-air', _cl('if', 'mira') - .1, .1)
sfx('powerup', _cl('if', 'horno') - .2, .12); sfx('denied', _cl('if', 'espera') - .2, .1)
sfx('swipe-whoosh', FS['ifc'] - .05, .16); sfx('ui-click', _cl('ifc', 'parentesis'), .16)
sfx('chime', _cl('ifc', 'verdadera') - .1, .12); sfx('error-signal', _cl('ifc', 'falsa') - .05, .08); sfx('whoosh-fast', _cl('ifc', 'salta'), .1)
# while
sfx('swipe-whoosh', FS['while'] - .05, .16); sfx('menu-select', FS['while'] + .1, .16); sfx('riser', _cl('while', 'mientras') - .3, .06)
sfx('swipe-whoosh', FS['whilec'] - .05, .16); sfx('ui-click', _cl('whilec', 'mayor'), .16)
_t0 = _cl('whilec', 'forma'); _per = (_cl('whilec', 'termina') - _t0) / 3.4
for k in range(3): sfx('pop-a', _t0 + k * _per + .1, .14); sfx('coin', _t0 + k * _per + _per * .55, .1)
sfx('hit-impact', _t0 + 3 * _per, .14)
# ojo · bucle infinito (la música se corta)
sfx('tape-stop', FS['ojo'] - .2, .1); sfx('record-scratch', _cl('ojo', 'restar'), .1)
sfx('error-signal', _cl('ojo', 'verdadera') - .1, .1); sfx('deep-whoosh', _cl('ojo', 'rosa') - .2, .14)
for k in range(4): sfx('glitch-short', _cl('ojo', 'infinito') - .2 + k * .3, .07)
sfx('buzzer', _cl('ojo', 'infinito') - .1, .1)
# contador (vuelve la música)
sfx('swipe-whoosh', FS['contador'] - .05, .16); sfx('ui-click2', _cl('contador', 'empieza'), .14)
for k in range(4): sfx('blip-high', _cl('contador', 'vuelta') + .15 + k * .32, .1)
# método
sfx('whoosh-low', FS['metodo'] - .05, .16); sfx('page-flip', _cl('metodo', 'fizzbuzz') - .2, .14)
for w in ['repite', 'decide', 'guarda']: sfx('whoosh-air', _cl('metodo', w) - .35, .12)
for w in ['while', 'if', 'variable']: sfx('stamp', _cl('metodo', w), .12)
# prueba a mano
sfx('swipe-whoosh', FS['mano'] - .05, .16)
for k in range(6): sfx('pop-c', FS['mano'] + .15 + k * .09, .07)
for w, nm in [('3', 'pop-a'), ('5', 'pop-b')]: sfx(nm, _cl('mano', w) + .2, .14)
sfx('powerup', _cl('mano', 'fizzbuzz'), .14); sfx('ui-click', _cl('mano', 'primero'), .16); sfx('denied', _cl('mano', 'nunca'), .14)
# cierre
sfx('whoosh-clean', FS['cierre'] - .05, .16)
for w, nm in [('variable', 'pop-a'), ('if', 'pop-b'), ('while', 'pop-c')]: sfx(nm, _cl('cierre', w), .18)
sfx('chime', _cl('cierre', 'cualquier'), .12)
