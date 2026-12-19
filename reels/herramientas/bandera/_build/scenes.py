# ======================================================================== Fundamentos 02 · 4 · Ventana deslizante y banderas (16:9)
TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
PAUSE_IN = '  hi  42 '      # entrada de la pausa

def cinta(F, name, left, top, s, cs=96, gap=8, label='', nul=True, idx=True, extra='opacity:0'):
    """string con espacios visibles (␣): celdas #name-c{k}, resalte azul #name-h{k}, resalte rojo #name-x{k}"""
    cells = list(s) + (['\\0'] if nul else [])
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(cells)}px;height:{cs + 50}px;{extra}">'
    if label: out += f'<div class="a lab" style="left:0;top:-46px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{label}</div>'
    for k, ch in enumerate(cells):
        sp_, nu = ch == ' ', ch == '\\0'
        txt = '␣' if sp_ else html.escape(ch)
        fs = max(28, cs * (.34 if nu else .5))
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:{Z1 if nu else "#FFFFFF"};border:2px solid {Z2};box-shadow:0 2px 4px rgba(24,24,27,.05)">'
                f'<div class="a" style="left:0;top:0;width:{cs - 4}px;height:{cs - 4}px;text-align:center;line-height:{cs - 4}px;font-family:JBM,monospace;font-weight:{500 if (nu or sp_) else 700};font-size:{fs:.0f}px;color:{Z5 if (nu or sp_) else Z9}">{txt}</div></div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(13,148,136,.10);border:4px solid {GR};opacity:0"></div>'
                f'<div id="{F.i(name + "-x" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(220,38,38,.10);border:4px solid {RD};opacity:0"></div>')
        if idx: out += f'<div class="a mono" style="left:{k * st}px;top:{cs + 6}px;width:{cs}px;text-align:center;font-size:28px;color:{Z5}">{k}</div>'
    return F.add(out + '</div>')

def ptr(F, name, left, top, cs, label, up=True, col=None, extra='opacity:0'):
    """flecha-índice bajo (up=True) o sobre (up=False) una celda; se mueve con F.to(name, {'x': k * st})"""
    col = col or GR
    tri = (f'<svg class="a" width="{cs}" height="24" style="left:0;top:{0 if up else 46}px"><path d="{f"M{cs / 2} 0 L{cs / 2 + 15} 22 L{cs / 2 - 15} 22 Z" if up else f"M{cs / 2} 22 L{cs / 2 + 15} 0 L{cs / 2 - 15} 0 Z"}" fill="{col}"/></svg>')
    lab = f'<div class="a mono" style="left:{cs / 2 - 110}px;top:{26 if up else 0}px;width:220px;text-align:center;font-size:30px;font-weight:700;color:{col}">{label}</div>'
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:72px;{extra}">{tri}{lab}</div>')

def flagbox(F, name, left, top, w=340, h=220, v=0, extra='opacity:0'):
    """variable int flag: valor 0/1 (#name-v0 / #name-v1) + banderita que sube (#name-cl)"""
    out = (f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
           f'<div class="a lab" style="left:30px;top:24px;text-transform:none;letter-spacing:0;font-family:JBM,monospace;color:{Z7}">int flag</div>')
    for k in (0, 1):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a mono" style="left:30px;top:70px;width:150px;text-align:center;font-size:112px;font-weight:800;line-height:130px;color:{GR if k else Z9};opacity:{1 if k == v else 0}">{k}</div>'
    out += (f'<div class="a" style="left:{w - 112}px;top:30px;width:8px;height:{h - 54}px;border-radius:4px;background:{Z4}"></div>'
            f'<div id="{F.i(name + "-cl")}" class="a" style="left:{w - 104}px;top:{h - 84}px;width:78px;height:52px;border-radius:4px 10px 10px 4px;background:{GR if v else Z3}"></div>')
    F.add(out + '</div>')
    if v: F.set(name + '-cl', {'y': -(h - 118)}, F.t0)

def flag_set(F, name, v, t, h=220):
    F.to(f'{name}-v{1 - v}', {'opacity': 0}, t, .12)
    F.to(f'{name}-v{v}', {'opacity': 1, 'scale': 1.25}, t, .12)
    F.to(f'{name}-v{v}', {'scale': 1}, t + .12, .3, 'back.out(2.2)')
    F.to(f'{name}-cl', {'y': -(h - 118) if v else 0, 'backgroundColor': GR if v else Z3}, t, .4, 'back.out(1.6)' if v else 'power3.inOut')

def termout(F, name, left, top, w, h, cmd, chars, size=72, csize=32, extra='opacity:0'):
    """terminal: línea de comando + salida carácter a carácter (#name-o{k}); '·' = espacio visible, '$' = fin de línea de cat -e"""
    out = (f'<div id="{F.i(name)}" class="a term" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
           f'<div class="a" style="left:40px;top:34px;white-space:pre;font-family:JBM,monospace;font-weight:600;font-size:{csize}px;color:{CT["text"]}"><span style="color:{CT["sub"]}">$&gt; </span>{html.escape(cmd)}</div>'
           f'<div class="a" style="left:40px;top:{34 + csize * 1.5 + 24:.0f}px;white-space:pre;font-family:JBM,monospace;font-weight:700;font-size:{size}px;line-height:1.3;color:{TT}">')
    for k, ch in enumerate(chars):
        col = CT['sub'] if ch in '·$' else TT
        out += f'<span id="{F.i(name + "-o" + str(k))}" style="display:inline-block;border-radius:10px;color:{col};opacity:0">{html.escape(ch)}</span>'
    return F.add(out + '</div></div>')

def typeout(F, name, ks, t, step=.07):
    for j, k in enumerate(ks): F.to(f'{name}-o{k}', {'opacity': 1}, t + j * step, .06, 'none')

def redch(F, name, k, t):
    F.to(f'{name}-o{k}', {'color': TRED, 'backgroundColor': 'rgba(243,139,168,.25)'}, t, .2)

def fbox(F, name, left, top, w, h, html_, kind='z', size=32, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'k': (Z9, Z9, '#FFFFFF')}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:24px;background:{bg};border:3px solid {bd};'
                 f'box-shadow:0 2px 6px rgba(24,24,27,.06),0 22px 44px -26px rgba(24,24,27,.3);display:flex;align-items:center;gap:18px;padding:0 32px;font-size:{size}px;font-weight:700;color:{fg};white-space:nowrap;{extra}">{html_}</div>')

def mono(t, col=None):
    return f'<span style="font-family:JBM,monospace;{f"color:{col};" if col else ""}">{html.escape(t)}</span>'

def pop(F, name, t, dy=40):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, .4, 'back.out(1.6)')

def slide(F, name, t, dx=-30):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, .3, 'back.out(2)')


# ---- F1 GANCHO · pistas en el subject
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'bandera', '50% 30%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.96) 40%,rgba(250,250,250,.55) 54%,rgba(250,250,250,0) 66%)')
close_stage(F)
kicker(F, 'k', 'Herramienta 4 · bandera', extra='opacity:1')
title(F, 'h1', f'La bandera<br>de <span style="color:{GR}">estado</span>', top=190, size=100, extra='opacity:1')
SUBJ = ('epur_str\n  … displays this string with [[e1|exactly one\n  space between words]] …\n\n'
        'str_capitalizer\n  … [[e2|capitalizes the first character of\n  each word]] …')
subcard(F, 'sub', 96, 450, 1000, 380, 'pistas en el subject', SUBJ, 30)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'reconoces') - .1, .4, 'expo.out')
mark(F, 'e1', cf(F, 'exactamente') - .05)
mark(F, 'e2', cf(F, 'primera') - .05)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 PISTAS · depende de lo que viste antes
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
title(F, 'h1', f'¿qué hago con este carácter?<br><span style="color:{GR}">depende del anterior</span>', top=170, size=64, w=1500)
cinta(F, 'c', 96, 470, 'hola  mundo', 110, 10, nul=False)
ptr(F, 'pa', 96 + 6 * 120, 470 + 110 + 50, 110, 'actual')
F.add(f'<svg id="{F.i("ar")}" class="a" width="1920" height="1080" style="left:0;top:0;overflow:visible;opacity:0"><path d="M{96 + 6 * 120 + 55} 455 C {96 + 6 * 120 + 30} 400, {96 + 5 * 120 + 80} 400, {96 + 5 * 120 + 55} 455" stroke="{GR}" stroke-width="7" fill="none" stroke-linecap="round"/>'
      f'<path d="M{96 + 5 * 120 + 40} 440 L{96 + 5 * 120 + 55} 458 L{96 + 5 * 120 + 72} 442" stroke="{GR}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')
note(F, 'na', 'lo que viste antes', 96 + 4 * 120, 340, 'b', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('h1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .1, .4, 'expo.out')
F.ft('c', {'opacity': 0}, {'opacity': 1}, F.t0 + .2, .3)
ta = cf(F, 'antes')
F.ft('ar', {'opacity': 0}, {'opacity': 1}, ta - .2, .3); F.to('c-h5', {'opacity': 1}, ta - .1, .2); slide(F, 'na', ta)
tc = cf(F, 'actual')
F.ft('pa', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tc - .2, .3, 'back.out(2)'); F.to('c-h6', {'opacity': 1}, tc - .1, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 TRES GESTOS · levantar · consultar · bajar
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
flagbox(F, 'fl', 96, 220, 360, 240, 0)
fbox(F, 'g1', 560, 200, 1260, 120, f'<span style="color:{GR}">levantar</span>{mono("flag = 1;", Z9)}<span style="color:{Z5};font-weight:600">al ver un separador</span>', 'z', 36)
fbox(F, 'g2', 560, 360, 1260, 120, f'<span style="color:{GR}">consultar</span>{mono("if (flag)", Z9)}<span style="color:{Z5};font-weight:600">cuando llega una letra</span>', 'z', 36)
fbox(F, 'g3', 560, 520, 1260, 120, f'<span style="color:{GR}">bajar</span>{mono("flag = 0;", Z9)}<span style="color:{Z5};font-weight:600">después de usarla</span>', 'z', 36)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'fl', cf(F, 'int') - .2)
tl = cf(F, 'levanta'); pop(F, 'g1', tl - .1); flag_set(F, 'fl', 1, tl + .2, 240)
tq = cf(F, 'consulta'); pop(F, 'g2', tq - .1); F.to('fl', {'scale': 1.06}, tq + .1, .15); F.to('fl', {'scale': 1}, tq + .25, .25)
tb = cf(F, 'baja'); pop(F, 'g3', tb - .1); flag_set(F, 'fl', 0, tb + .2, 240)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · str_capitalizer
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
termout(F, 't', 96, 200, 1080, 300, './str_capitalizer "a FiRSt LiTTlE TESt" | cat -e', list('A First Little Test$'), 56, 32)
pausa(F, 'pz', 1260, 260, 'Pausa: ¿qué recuerda?', 600)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .4, 'expo.out')
tq = cf(F, 'que') - .2
pausa_run(F, 'pz', tq, max(1.0, F.t1 - .45 - tq))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · ¿el anterior era separador? → mayúscula
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
fbox(F, 'q', 96, 180, 1100, 110, f'<span>flag</span><span style="color:{Z5};font-weight:600">=</span><span style="color:{GR}">¿el carácter anterior era un separador?</span>', 'z', 34)
termout(F, 't', 96, 350, 1300, 300, './str_capitalizer "a FiRSt LiTTlE TESt" | cat -e', list('A First Little Test$'), 60, 32)
note(F, 'nm', 'empieza palabra → mayúscula', 1460, 470, 'g', 30)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'q', cf(F, 'anterior') - .2)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'separador') - .2, .4, 'expo.out')
te = cf(F, 'empieza')
typeout(F, 't', range(20), te - .3, .045)
for k in (0, 2, 8, 15): F.to(f't-o{k}', {'color': '#94E2D5', 'backgroundColor': 'rgba(148,226,213,.25)'}, cf(F, 'mayuscula') - .1, .2)
slide(F, 'nm', cf(F, 'mayuscula'))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 TRAMPA · sin inicializar / sin bajar
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa', extra='opacity:0;color:#B91C1C')
code1(F, 'c1', 96, 220, 860, sp('int', 'ty') + ' ' + sp('flag', 'text') + sp(';', 'sub') + sp('        // ✕ basura', 'ov'), 40, 110)
code1(F, 'c2', 96, 360, 860, sp('flag', 'text') + sp(' = ', 'sub') + sp('1', 'num') + sp(';', 'sub') + sp('   // ✕ y nunca se baja', 'ov'), 40, 110)
termout(F, 't', 1040, 220, 800, 260, 'misma entrada', list('A FIRST LITTLE TEST$'), 48, 28)
note(F, 'nv', 'un estado viejo contamina la palabra siguiente', 96, 560, 'r', 34)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
pop(F, 'c1', cf(F, 'inicializarla') - .2)
pop(F, 'c2', cf(F, 'bajarla') - .2)
tv = cf(F, 'viejo')
F.ft('t', {'x': 60, 'opacity': 0}, {'x': 0, 'opacity': 1}, tv - .4, .35, 'expo.out')
typeout(F, 't', range(20), tv - .1, .035)
for k in (3, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18): redch(F, 't', k, cf(F, 'contamina'))
slide(F, 'nv', cf(F, 'contamina') + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 RESUMEN
F = Frame(7, 'app')
resumen(F, 'bandera', '50% 30%', ['epur_str: un solo espacio entre palabras', 'expand_str: tres espacios entre palabras', 'str_capitalizer: primera letra de cada palabra'], ['epurstr', 'expandstr', 'strcapitalizer'], None, 130, 38)
