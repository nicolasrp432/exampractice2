for b_ in BEATS[1:]: sfx('swipe-whoosh', FS[b_] - .05, .14)
sfx('whoosh-low', .02, .12)
if 'pausa' in FS: sfx('riser', FS['pausa'] + .05, .06)
_i = BEATS.index('pausa') if 'pausa' in BEATS else -1
if _i >= 0 and _i + 1 < len(BEATS): sfx('chime', FS[BEATS[_i + 1]] + .25, .12)
if 'trampa' in FS: sfx('buzzer', FS['trampa'] + .9, .07); sfx('error-signal', FS['trampa'] + 1.6, .06)
sfx('pop-a', FS[BEATS[-1]] + .6, .12); sfx('pop-b', FS[BEATS[-1]] + 1.5, .12); sfx('pop-c', FS[BEATS[-1]] + 2.4, .12)
