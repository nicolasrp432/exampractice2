# ======================================================================== Herramientas · 2 · Aritmética ASCII: ±32 y - '0' (16:9, vídeo corto)
RDC = '#F38BA8'      # rojo Catppuccin (resultados malos dentro de la terminal)
MONO = 'font-family:JBM,monospace;font-weight:800'

def chl_(c, col='str', i=None):
    """literal de carácter C coloreado: chl_('a') → 'a'"""
    return sp(html.escape(f"'{c}'"), col, i)

def pop(F, name, t, dy=40, d=.35, e='back.out(1.8)'):
    F.ft(name, {'y': dy, 'opacity': 0}, {'y': 0, 'opacity': 1}, t, d, e)

def slide(F, name, t, dx=-30, d=.3):
    F.ft(name, {'x': dx, 'opacity': 0}, {'x': 0, 'opacity': 1}, t, d, 'back.out(2)')

def lit(F, sid, t, col='rgba(250,179,135,.28)'):
    F.ft(sid, {'backgroundColor': 'rgba(250,179,135,0)'}, {'backgroundColor': col}, t - .05, .2)

def strip(F, name, left, top, letters, cs=62, gap=4, nums=None, extra='opacity:0'):
    """fila de letras: celdas #name-c{k}, números opcionales #name-n{k}"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(letters)}px;height:{cs + 60}px;{extra}">'
    for k, c in enumerate(letters):
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:{cs * .2:.0f}px;background:#FFFFFF;border:3px solid {Z2};'
                f'text-align:center;line-height:{cs - 6}px;font-family:JBM,monospace;font-weight:800;font-size:{cs * .46:.0f}px;color:{Z9}">{html.escape(c)}</div>')
        if nums and nums.get(k): out += f'<div id="{F.i(name + "-n" + str(k))}" class="a mono" style="left:{k * st - 20}px;top:{cs + 10}px;width:{cs + 40}px;text-align:center;font-size:30px;font-weight:700;color:{GRD};opacity:0">{nums[k]}</div>'
    return F.add(out + '</div>')

def ctile(F, name, ch, num, left, top, cs=200, tone='v', extra='opacity:0'):
    """carácter + su código debajo (#name-b caja, #name-n número)"""
    bg, bd, fg = {'v': ('#FFFFFF', Z2, Z9), 'a': (GR50, GR, GRD), 'g': (OKG50, OKG, OKGD)}[tone]
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:{cs}px;{extra}">'
                 f'<div id="{F.i(name + "-b")}" class="a" style="left:0;top:0;width:{cs}px;height:{cs}px;border-radius:30px;background:{bg};border:3px solid {bd};box-shadow:0 2px 6px rgba(24,24,27,.06),0 24px 44px -26px rgba(24,24,27,.35)"></div>'
                 f'<div class="a mono" style="left:0;top:26px;width:{cs}px;text-align:center;font-size:{cs * .38:.0f}px;font-weight:800;line-height:1;color:{fg}">{html.escape(ch)}</div>'
                 f'<div id="{F.i(name + "-n")}" class="a mono" style="left:0;top:{cs - 66}px;width:{cs}px;text-align:center;font-size:44px;font-weight:800;line-height:1;color:{fg};opacity:0">{num}</div></div>')

def ficha(F, name, left, top, w, h, lab, code_, ex1, ex2, tag):
    """ficha de herramienta: etiqueta + cuenta en terminal + ejemplo real + palabra del subject que la delata"""
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;opacity:0">'
                 f'<div class="a lab" style="left:32px;top:30px">{lab}</div>'
                 f'<div class="a term" style="left:28px;top:88px;width:{w - 56}px;height:130px;border-radius:22px"><div class="a" style="left:0;top:0;width:{w - 56}px;height:130px;display:flex;align-items:center;justify-content:center;'
                 f'font-family:JBM,monospace;font-weight:700;font-size:54px;color:{CT["text"]}"><span style="white-space:pre">{code_}</span></div></div>'
                 f'<div id="{F.i(name + "-e")}" class="a mono" style="left:32px;top:250px;width:{w - 64}px;font-size:34px;font-weight:700;color:{Z9};white-space:pre;opacity:0">{ex1}</div>'
                 f'<div id="{F.i(name + "-f")}" class="a mono" style="left:32px;top:304px;width:{w - 64}px;font-size:28px;font-weight:600;color:{Z5};white-space:pre;opacity:0">{ex2}</div>'
                 f'<div class="a" style="left:32px;top:{h - 112}px;width:{w - 64}px;height:2px;background:{Z1}"></div>'
                 f'<div class="a" style="left:32px;top:{h - 84}px;font-size:28px;font-weight:500;color:{Z5};white-space:nowrap">en el subject:</div>'
                 f'<div id="{F.i(name + "-t")}" class="a" style="right:32px;top:{h - 96}px;height:56px;padding:0 20px;border-radius:999px;background:{GR50};border:2px solid {GR200};color:{GRD};'
                 f'{MONO};font-size:28px;line-height:52px;white-space:nowrap;opacity:0">{tag}</div></div>')

def tok(t, c, i):
    """token de código con fondo resaltable (lit)"""
    return f'<span id="{i}" style="color:{CT[c]};border-radius:10px;padding:0 4px">{t}</span>'

# ---- F1 GANCHO · foto + título + subjects reales con las palabras que la delatan
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'regla', '70% 40%')
close_stage(F)
kicker(F, 'k', 'Herramienta 2 · ASCII', extra='opacity:1')
title(F, 'h1', f'Aritmética ASCII:<br><span style="font-family:JBM,monospace;color:{GR};letter-spacing:-.02em">±32</span> y <span style="font-family:JBM,monospace;color:{GR};letter-spacing:-.02em">- \'0\'</span>',
      top=200, size=96, extra='opacity:1')
B = f'<b style="color:{Z9}">'
SUBJ = (f"{B}ulstr</b>    reverses the [[m1|case]] of all its letters.\n\n"
        f"{B}rotone</b>   …letters by the [[m2|next one in alphabetical order]].\n\n"
        f"{B}ft_atoi</b>  - Read [[m3|digits]] until non-digit.")
subcard(F, 'sub', 96, 470, 1090, 330, 'subjects reales · rank 02', SUBJ, 28)
for nm, txt, x, y in [('tu', 'uppercase', 1214, 543), ('tl', 'lowercase', 1436, 543), ('tr', 'rotate', 1214, 627), ('td', 'digits', 1214, 711)]:
    note(F, nm, f'<span style="font-family:JBM,monospace;font-weight:700">{txt}</span>', x, y, 'b', 28)
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out')
F.ft('sub', {'y': 60, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'subject') - .15, .45, 'expo.out')
tu = cf(F, 'uppercase'); mark(F, 'm1', tu); slide(F, 'tu', tu - .05, 30)
slide(F, 'tl', cf(F, 'lowercase') - .05, 30)
tr = cf(F, 'rotate'); mark(F, 'm2', tr); slide(F, 'tr', tr - .05, 30)
td = cf(F, 'digitos'); mark(F, 'm3', td); slide(F, 'td', td - .05, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 PRIMERO, EL RANGO · if (c >= 'a' && c <= 'z')
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'primero · el rango')
code1(F, 'c1', 96, 210, 1180, sp('if', 'kw') + sp(' (', 'sub') + sp(sp('c', 'text') + sp(' &gt;= ', 'sub') + chl_('a'), 'text', F.i('p1')) + sp(' &amp;&amp; ', 'sub')
      + sp(sp('c', 'text') + sp(' &lt;= ', 'sub') + chl_('z'), 'text', F.i('p2')) + sp(')', 'sub'), 60, 160)
note(F, 'nc', 'antes de cualquier cuenta', 1320, 262, 'b', 30)
strip(F, 'ab', 96, 500, list(ABC), 62, 4, nums={0: '97', 25: '122'})
F.add(f'<div id="{F.i("br")}" class="a" data-layout-allow-overlap style="left:96px;top:460px;width:1712px;height:26px;border:5px solid {GR};border-bottom:none;border-radius:14px 14px 0 0;opacity:0"></div>')
note(F, 'nl', "solo las letras de <span style=\"font-family:JBM,monospace;font-weight:800\">'a'</span> a <span style=\"font-family:JBM,monospace;font-weight:800\">'z'</span> entran en la cuenta", 96, 690, 'z', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
slide(F, 'nc', cf(F, 'rango') - .05, 30)
F.ft('ab', {'opacity': 0}, {'opacity': 1}, F.t0 + .15, .3)
for k in range(26): F.ft(f'ab-c{k}', {'y': 30}, {'y': 0}, F.t0 + .15 + k * .02, .3, 'back.out(2)')
pop(F, 'c1', cf(F, 'c') - .2, 40, .4, 'expo.out')
tm = cf(F, 'mayor'); lit(F, 'p1', tm)
ta = cf(F, 'a'); F.to('ab-c0', {'borderColor': GR, 'backgroundColor': GR50}, ta - .05, .2); pop(F, 'ab-n0', ta, 15, .25)
tn = cf(F, 'menor'); lit(F, 'p2', tn)
tz = cf(F, 'z'); F.to('ab-c25', {'borderColor': GR, 'backgroundColor': GR50}, tz - .05, .2); pop(F, 'ab-n25', tz, 15, .25)
F.ft('br', {'scaleX': 0, 'opacity': 0}, {'scaleX': 1, 'opacity': 1}, tz + .1, .45, 'power2.out')
for k in range(1, 25): F.to(f'ab-c{k}', {'backgroundColor': GR50}, tz + .15 + k * .012, .2)
pop(F, 'nl', tz + .3, 20)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 TRES FICHAS · c ± 32 · c - '0' · (pos + n) % 26
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'tres cuentas · elige según el subject')
FW, FH, FT = 560, 560, 220
ficha(F, 'f0', 96, FT, FW, FH, 'mayúscula ↔ minúscula', sp('c', 'text') + sp(' ± ', 'sub') + tok('32', 'num', F.i('k32')),
      chl_('a') + sp(' - ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + chl_('A'), '// 97 - 32 = 65', 'upper · lower')
ficha(F, 'f1', 680, FT, FW, FH, 'dígito → número', sp('c', 'text') + sp(' - ', 'sub') + tok(html.escape("'0'"), 'str', F.i('k0')),
      chl_('7') + sp(' - ', 'sub') + chl_('0') + sp(' == ', 'sub') + sp('7', 'num'), '// 55 - 48 = 7', 'digits')
ficha(F, 'f2', 1264, FT, FW, FH, 'rotar', sp('(', 'sub') + tok('pos', 'text', F.i('kp')) + sp(' + ', 'sub') + tok('n', 'text', F.i('kn')) + sp(')', 'sub') + tok(' % 26', 'num', F.i('km')),
      chl_('z') + sp(' + 1', 'num') + sp('  →  ', 'ov') + chl_('a'), '// (25 + 1) % 26 = 0', 'rotate')
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
t0 = cf(F, 'mayuscula') - .2; pop(F, 'f0', t0, 60, .4)
t3 = cf(F, '32'); lit(F, 'k32', t3); pop(F, 'f0-e', t3 + .15, 15, .3); pop(F, 'f0-f', t3 + .3, 15, .3); F.ft('f0-t', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t3 + .45, .3, 'back.out(2)')
t1 = cf(F, 'digito') - .2; pop(F, 'f1', t1, 60, .4)
tc = cf(F, 'caracter'); lit(F, 'k0', tc + .2); pop(F, 'f1-e', tc + .3, 15, .3); pop(F, 'f1-f', tc + .45, 15, .3); F.ft('f1-t', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tc + .6, .3, 'back.out(2)')
t2 = cf(F, 'rotar') - .2; pop(F, 'f2', t2, 60, .4)
lit(F, 'kp', cf(F, 'posicion')); lit(F, 'kn', cf(F, 'desplazamiento')); tmo = cf(F, 'modulo'); lit(F, 'km', tmo)
pop(F, 'f2-e', tmo + .1, 15, .3); pop(F, 'f2-f', tmo + .25, 15, .3); F.ft('f2-t', {'scale': .6, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tmo + .4, .3, 'back.out(2)')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · ¿'B' + 32?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'predice antes de seguir')
code1(F, 'c1', 96, 300, 860, chl_('B') + sp(' + ', 'sub') + sp('32', 'num') + sp('  →  ', 'ov') + sp('?', 'num'), 80, 190)
pausa(F, 'pz', 1080, 340, 'Pausa: ¿qué carácter?', 680)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
pop(F, 'c1', cf(F, 'b') - .25, 40, .4, 'expo.out')
pausa_run(F, 'pz', F.t0 + .25, max(1.0, F.dur - .9))
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · 'b': 66 + 32 = 98
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
code1(F, 'c1', 96, 180, 1300, chl_('B') + sp(' + ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + f'<span id="{F.i("ans")}" style="display:inline-block;color:{TT}">\'b\'</span>' + sp('   // 66 + 32 = 98', 'ov'), 56, 150)
ctile(F, 'tB', 'B', '66', 300, 420)
ctile(F, 'tb', 'b', '98', 860, 420, tone='g')
arrow(F, 'ar', 530, 520, 830, 520, GR, 7)
F.add(f'<div id="{F.i("p32")}" class="a mono" style="left:580px;top:452px;width:200px;text-align:center;font-size:44px;font-weight:800;color:{GR};opacity:0">+32</div>')
note(F, 'ok', "mayúscula + 32 → minúscula", 1140, 490, 'g', 34)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'c1', F.t0 + .05, 40, .4, 'expo.out')
F.ft('ans', {'scale': 2, 'opacity': 0}, {'scale': 1, 'opacity': 1}, cf(F, 'b') - .05, .4, 'back.out(2.4)')
pop(F, 'tB', F.t0 + .2, 40)
t66 = cf(F, '66'); F.ft('tB-n', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t66 - .1, .3, 'back.out(2.2)')
t32 = cf(F, '32'); F.ft('ar', {'opacity': 0, 'x': -30}, {'opacity': 1, 'x': 0}, t32 - .15, .3, 'power2.out'); pop(F, 'p32', t32 - .1, 15, .3)
t98 = cf(F, '98'); pop(F, 'tb', t98 - .35, 40); F.ft('tb-n', {'scale': .5, 'opacity': 0}, {'scale': 1, 'opacity': 1}, t98 - .1, .3, 'back.out(2.2)')
slide(F, 'ok', t98 + .3, 30)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 TRAMPA · la cuenta sin comprobar el rango
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampa', extra='opacity:0;color:#B91C1C')
note(F, 'n0', 'aplicar la cuenta sin comprobar el rango', 96, 200, 'r', 34)
ROWS = [(' ', '-', '\\0', '32 - 32 = 0', "'\\0': corta el string", 'cuenta'), ('!', '+', 'A', '33 + 32 = 65', "'!' se vuelve una letra", 'comprobar')]
for k, (a_, op, b_, cm, nt, _) in enumerate(ROWS):
    code1(F, f'r{k}', 96, 320 + k * 140, 1060, chl_(a_) + sp(f' {op} ', 'sub') + sp('32', 'num') + sp(' == ', 'sub') + sp(html.escape(f"'{b_}'"), 'text', F.i(f'x{k}')) + sp(f'   // {cm}', 'ov'), 44, 116)
    note(F, f'e{k}', html.escape(nt), 1196, 348 + k * 140, 'r', 30)
note(F, 'bb', 'el resto no debe cambiar', 96, 640, 'k', 36)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
slide(F, 'n0', cf(F, 'aplicar') - .1)
for k, row in enumerate(ROWS):
    t = cf(F, row[5]) - .15
    pop(F, f'r{k}', t, 30, .35, 'expo.out')
    F.ft(f'x{k}', {'color': CT['text']}, {'color': RDC}, t + .35, .2)
    slide(F, f'e{k}', t + .3, 30)
tb = cf(F, 'resto') - .1
F.ft('bb', {'scale': 1.15, 'opacity': 0}, {'scale': 1, 'opacity': 1}, tb, .35, 'back.out(2)'); F.shake('bb', tb + .9, 6, 3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 RESUMEN · dónde la usarás (sin «siguiente»)
F = Frame(7, 'app')
def chipx(name, code_):
    return (f'<span style="display:inline-block;min-width:300px;{MONO};color:{GRD};background:{GR50};border:2px solid {GR200};border-radius:16px;padding:6px 18px;margin-right:26px;line-height:1.2">{name}</span>'
            f'<span style="font-family:JBM,monospace;font-weight:700;color:{Z7}">{html.escape(code_)}</span>')
ITEMS = [('ulstr', 'c ± 32'), ('rot_13', '(pos + 13) % 26'), ('rotone', '(pos + 1) % 26'), ('repeat_alpha', "c - 'a' + 1 veces"), ('ft_atoi', "c - '0'")]
open_stage(F)
bgh(F, 'bg', 'regla', '70% 40%', 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.97) 50%,rgba(250,250,250,.5) 66%,rgba(250,250,250,0) 80%)')
close_stage(F)
kicker(F, 'k', 'la usarás en')
steps(F, 'sm', 96, 210, 1100, [chipx(n_, c_) for n_, c_ in ITEMS], 34, 116)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('bg-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'usaras') - .1, .3, 'expo.out')
for k, w_ in enumerate(['ulstr', 'rot13', 'rotone', 'repeatalpha', 'ftatoi']):
    F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
F.write()
