TRED = '#F38BA8'            # rojo Catppuccin (sobre terminal)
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
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(124,58,237,.10);border:4px solid {GR};opacity:0"></div>'
                f'<div id="{F.i(name + "-x" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:18px;background:rgba(220,38,38,.10);border:4px solid {RD};opacity:0"></div>')
        if idx: out += f'<div class="a mono" style="left:{k * st}px;top:{cs + 6}px;width:{cs}px;text-align:center;font-size:28px;color:{Z5}">{k}</div>'
    return F.add(out + '</div>')

def ptr(F, name, left, top, cs, label, up=True, col=None, extra='opacity:0'):
    """flecha-índice bajo (up=True) o sobre (up=False) una celda; se mueve con F.to(name, {'x': k * st})"""
    col = col or GR
    tri = (f'<svg class="a" width="{cs}" height="24" style="left:0;top:{0 if up else 46}px"><path d="{f"M{cs / 2} 0 L{cs / 2 + 15} 22 L{cs / 2 - 15} 22 Z" if up else f"M{cs / 2} 22 L{cs / 2 + 15} 0 L{cs / 2 - 15} 0 Z"}" fill="{col}"/></svg>')
    lab = f'<div class="a mono" style="left:{cs / 2 - 110}px;top:{26 if up else 0}px;width:220px;text-align:center;font-size:30px;font-weight:700;color:{col}">{label}</div>'
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{cs}px;height:72px;{extra}">{tri}{lab}</div>')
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

def chip(F, name, txt, left, top, kind='z', size=40, w=None, extra='opacity:0'):
    bg, bd, fg = {'z': ('#FFFFFF', Z2, Z9), 'b': (GR50, GR, GRD), 'r': (RD50, RD, '#B91C1C'), 'g': (OKG50, OKG, OKGD)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="a" style="left:{left}px;top:{top}px;{f"width:{w}px;" if w else ""}height:{size * 2}px;padding:0 {size * .6:.0f}px;border-radius:{size * .5:.0f}px;background:{bg};border:3px solid {bd};'
                 f'font-family:JBM,monospace;font-weight:800;font-size:{size}px;line-height:{size * 2 - 6}px;color:{fg};text-align:center;white-space:nowrap;{extra}">{txt}</div>')



# ======================================================================== Exam Rank 02 · nivel 1 · rot_13 (16:9) · personaje: Habitación 13, el Rótulo Roto
import math as _m
ABCs = 'abcdefghijklmnopqrstuvwxyz'
SUBJ = ('Assignment name  : rot_13\nExpected files   : rot_13.c\nAllowed functions: write\n------------------------------------------------------------\n\n'
        'Write a program that takes a string and displays it,\nreplacing each of its letters by [[s1|the letter 13 spaces\nahead]] in alphabetical order.\n\n'
        "[[s2|'z' becomes 'm' and 'Z' becomes 'M']]. [[s3|Case remains\nunaffected.]]\n\n"
        'The output will be followed by a newline.\n\n'
        'If the number of arguments is not 1, the program displays\na newline.')

def fila(F, name, left, top, letters, idx0=0, cs=96, gap=14, idx=True, extra='opacity:0'):
    """fila de letras: celdas #name-c{k}, resalte #name-h{k}, índice (idx0 + k) #name-i{k}"""
    st = cs + gap
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{st * len(letters) - gap}px;height:{cs + 50}px;{extra}">'
    for k, c in enumerate(letters):
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:{cs * .22:.0f}px;background:#FFFFFF;border:3px solid {Z2};'
                f'box-shadow:0 2px 6px rgba(24,24,27,.06);text-align:center;line-height:{cs - 6}px;font-family:JBM,monospace;font-weight:800;font-size:{cs * .48:.0f}px;color:{Z9}">{html.escape(c)}</div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{k * st}px;top:0;width:{cs}px;height:{cs}px;border-radius:{cs * .22:.0f}px;background:rgba(124,58,237,.10);border:4px solid {GR};opacity:0"></div>')
        if idx: out += f'<div id="{F.i(name + "-i" + str(k))}" class="a mono" style="left:{k * st - 10}px;top:{cs + 8}px;width:{cs + 20}px;text-align:center;font-size:28px;font-weight:700;color:{Z5}">{idx0 + k}</div>'
    return F.add(out + '</div>')

def anillo(F, name, cx, cy, R=270, cs=60, extra='opacity:0'):
    """26 letras en círculo ('a' arriba, sentido horario): celdas #name-c{k}, resalte #name-h{k}, arco +13 de 'n' a 'a' #name-arc / #name-tip"""
    o = R + 60                       # origen del contenedor = (cx - o, cy - o)
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{cx - o}px;top:{cy - o}px;width:{2 * o}px;height:{2 * o}px;{extra}">'
    r2 = R - 92; L = _m.pi * r2
    out += (f'<svg class="a" width="{2 * o}" height="{2 * o}" style="left:0;top:0;overflow:visible">'
            f'<path id="{F.i(name + "-arc")}" d="M{o} {o + r2} A{r2} {r2} 0 0 1 {o} {o - r2}" stroke="{GR}" stroke-width="8" stroke-linecap="round" fill="none" stroke-dasharray="{L:.1f}" stroke-dashoffset="{L:.1f}"/>'
            f'<path id="{F.i(name + "-tip")}" d="M{o + 20} {o - r2} L{o - 6} {o - r2 - 15} L{o - 6} {o - r2 + 15} Z" fill="{GR}" opacity="0"/></svg>')
    out += f'<div id="{F.i(name + "-lab")}" class="a mono" style="left:{o - r2 + 26}px;top:{o - 30}px;font-size:48px;font-weight:800;color:{GR};opacity:0">+13</div>'
    for k, c in enumerate(ABCs):
        th = -_m.pi / 2 + k * 2 * _m.pi / 26
        x, y = o + R * _m.cos(th) - cs / 2, o + R * _m.sin(th) - cs / 2
        lx, ly = o + (R + 52) * _m.cos(th) - 30, o + (R + 52) * _m.sin(th) - 18
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{x:.0f}px;top:{y:.0f}px;width:{cs}px;height:{cs}px;border-radius:50%;background:#FFFFFF;border:3px solid {Z2};'
                f'text-align:center;line-height:{cs - 6}px;font-family:JBM,monospace;font-weight:800;font-size:30px;color:{Z9}">{c}</div>'
                f'<div id="{F.i(name + "-h" + str(k))}" class="a" style="left:{x - 4:.0f}px;top:{y - 4:.0f}px;width:{cs + 8}px;height:{cs + 8}px;border-radius:50%;background:rgba(124,58,237,.14);border:4px solid {GR};opacity:0"></div>'
                f'<div class="a mono" style="left:{lx:.0f}px;top:{ly:.0f}px;width:60px;text-align:center;font-size:28px;font-weight:700;color:{GR if k in (0, 13) else Z5}">{k}</div>')
    return F.add(out + '</div>'), L

def cblock(F, name, left, top, w, lines, size=32, title='rot_13.c', lh=1.5, extra='opacity:0', pad=34, hdr=68):
    """terminal de código; cada línea = lista de tramos (texto, id|None); barras #name-b{k}; tramos con id se resaltan con lit()"""
    Lh = size * lh
    hgt = hdr + len(lines) * Lh + 24
    body = ''
    for k, segs in enumerate(lines):
        y = hdr + k * Lh
        txt = ''.join(chl(t) if not i else f'<span id="{F.i(i)}" style="border-radius:8px;padding:0 2px">{chl(t)}</span>' for t, i in segs)
        body += (f'<div id="{F.i(name + "-b" + str(k))}" class="a" style="left:10px;top:{y - 2:.0f}px;width:{w - 20}px;height:{Lh:.0f}px;border-radius:8px;background:rgba(203,166,247,.14);border-left:6px solid {CT["kw"]};opacity:0"></div>'
                 f'<div class="a" style="left:{pad}px;top:{y + (Lh - size * 1.25) / 2:.0f}px;white-space:pre;font-family:JBM,monospace;font-weight:500;font-size:{size}px;line-height:1.25">{txt}</div>')
    F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{hgt:.0f}px;{extra}"><div class="a term" style="left:0;top:0;width:{w}px;height:{hgt:.0f}px;overflow:hidden">'
          f'<div class="a" style="left:{pad - 6}px;top:14px;height:38px;padding:0 14px;border-radius:9px;background:{CT["s0"]};font-family:JBM,monospace;font-size:28px;line-height:34px;color:{CT["text"]};white-space:nowrap">{title}</div>'
          f'<div class="a" style="left:0;top:{hdr - 12}px;width:{w}px;height:2px;background:{CT["s0"]}"></div>{body}</div></div>')
    return hgt

def lit(F, sid, t, col='rgba(203,166,247,.30)'):
    F.ft(sid, {'backgroundColor': 'rgba(203,166,247,0)'}, {'backgroundColor': col}, t - .05, .2)

def hcell(F, name, k, t, d=.2):
    F.ft(f'{name}-h{k}', {'opacity': 0, 'scale': 1.25}, {'opacity': 1, 'scale': 1}, t, d, 'back.out(2)')

def esc(t):
    return html.escape(t, quote=False)

# ---- F1 GANCHO · el Rótulo Roto de la Habitación 13
F = Frame(1, 'app')
open_stage(F)
bgh(F, 'bg', 'rotulo', '50% 50%')
close_stage(F)
kicker(F, 'k', 'Nivel 1 · rot_13', extra='opacity:1')
title(F, 'h1', f'<span style="font-family:JBM,monospace;letter-spacing:-.02em">rot_<span style="color:{GR}">13</span></span>', top=200, size=124, w=900, extra='opacity:1')
note(F, 'n0', 'Habitación 13 · el Rótulo Roto', 96, 370, 'z', 30, 'opacity:1')
fila(F, 'r1', 96, 500, list('rotulo'), 0, 96, 14, idx=False)
fila(F, 'r2', 96, 720, list('ebghyb'), 0, 96, 14, idx=False)
for k in range(6):
    F.add(f'<div id="{F.i("ar" + str(k))}" class="a mono" style="left:{96 + k * 110}px;top:612px;width:96px;text-align:center;font-size:30px;font-weight:800;color:{GR};opacity:0">↓+13</div>')
blur_filter(F)
F.ft('bg-in', {'scale': 1.12}, {'scale': 1.02}, 0, F.dur, 'power1.out')
F.ft('k', {'x': -40}, {'x': 0}, 0, .4, 'expo.out'); F.ft('h1', {'x': -60}, {'x': 0}, 0, .5, 'expo.out'); F.ft('n0', {'x': -40}, {'x': 0}, .1, .4, 'expo.out')
tr = cf(F, 'rotulo'); F.ft('r1', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr - .1, .4, 'expo.out')
tm = cf(F, 'movido')
F.set('r2', {'opacity': 1}, tm - .1)
for k in range(6):
    F.ft(f'ar{k}', {'y': -20, 'opacity': 0}, {'y': 0, 'opacity': 1}, tm + k * .12, .25, 'power2.out')
    F.ft(f'r2-c{k}', {'y': -40, 'opacity': 0, 'rotation': -8}, {'y': 0, 'opacity': 1, 'rotation': 0}, tm + .1 + k * .12, .35, 'back.out(1.8)')
for k in range(6): F.to(f'r2-h{k}', {'opacity': 1}, cf(F, 'abecedario') + k * .05, .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F2 SUBJECT · la letra 13 posiciones más adelante
F = Frame(2, 'app')
open_stage(F)
close_stage(F)
subcard(F, 'sub', 96, 130, 1150, 770, 'subject · rot_13', SUBJ, 28)
note(F, 'n1', 'cada letra → +13 posiciones', 1300, 250, 'b', 30)
chip(F, 'z1', "'z' → 'm'", 1300, 380, 'b', 40)
chip(F, 'z2', "'Z' → 'M'", 1300, 500, 'b', 40)
note(F, 'n3', 'mayúscula sigue mayúscula', 1300, 640, 'g', 30)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('sub', {'y': 50, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .45, 'expo.out')
ts = cf(F, 'posiciones'); mark(F, 's1', ts); slide(F, 'n1', ts + .3)
tz = cf(F, 'pasa'); mark(F, 's2', tz - .3); pop(F, 'z1', tz); pop(F, 'z2', cf(F, 'mayuscula') - .2)
tc = cf(F, 'mayusculas'); mark(F, 's3', tc); slide(F, 'n3', tc + .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F3 MITAD · a..m / n..z se emparejan
F = Frame(3, 'app')
open_stage(F)
close_stage(F)
note(F, 'nt', '26 letras → 13 es la mitad', 96, 160, 'b', 32)
fila(F, 'ra', 96, 280, list(ABCs[:13]), 0, 96, 14)
fila(F, 'rn', 96, 530, list(ABCs[13:]), 13, 96, 14)
for k in range(13):
    F.add(f'<div id="{F.i("ln" + str(k))}" class="a" style="left:{96 + k * 110 + 45}px;top:428px;width:6px;height:94px;border-radius:3px;background:{GR200};opacity:0"></div>')
arrow(F, 'ad', 1590, 300, 1590, 620, GR, 7)
arrow(F, 'au', 1740, 620, 1740, 300, GR, 7)
F.add(f'<div id="{F.i("ld")}" class="a mono" style="left:1606px;top:432px;font-size:40px;font-weight:800;color:{GR};opacity:0">+13</div>')
F.add(f'<div id="{F.i("lu")}" class="a mono" style="left:1756px;top:432px;font-size:40px;font-weight:800;color:{GR};opacity:0">−13</div>')
note(F, 'na', mono("'a'..'m'") + ' → ' + mono('c + 13'), 96, 740, 'b', 34)
note(F, 'nn', mono("'n'..'z'") + ' → ' + mono('c - 13'), 720, 740, 'b', 34)
blur_filter(F)
wipe_in(F, F.t0)
ta = cf(F, 'abecedario')
F.set('ra', {'opacity': 1}, ta - .1); F.set('rn', {'opacity': 1}, ta - .1)
for k in range(13):
    F.ft(f'ra-c{k}', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta - .1 + k * .03, .3, 'back.out(2)')
    F.ft(f'rn-c{k}', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, ta + .3 + k * .03, .3, 'back.out(2)')
slide(F, 'nt', cf(F, '26') - .1)
tmid = cf(F, 'mitad')
for k in range(13): F.ft(f'ln{k}', {'scaleY': 0, 'opacity': 0}, {'scaleY': 1, 'opacity': 1}, tmid + k * .04, .3, 'power2.out')
tsu = cf(F, 'sumas')
for k in range(13): hcell(F, 'ra', k, tsu - .5 + k * .03)
F.ft('ad', {'opacity': 0, 'y': -30}, {'opacity': 1, 'y': 0}, tsu, .35, 'back.out(1.8)'); F.ft('ld', {'opacity': 0}, {'opacity': 1}, tsu + .1, .3)
pop(F, 'na', tsu + .2)
tre = cf(F, 'restas')
for k in range(13): F.to(f'ra-h{k}', {'opacity': 0}, tre - .6, .2); hcell(F, 'rn', k, tre - .5 + k * .03)
F.ft('au', {'opacity': 0, 'y': 30}, {'opacity': 1, 'y': 0}, tre, .35, 'back.out(1.8)'); F.ft('lu', {'opacity': 0}, {'opacity': 1}, tre + .1, .3)
pop(F, 'nn', tre + .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F4 PAUSA · ¿en qué se convierte 'n'?
F = Frame(4, 'app')
open_stage(F)
close_stage(F)
pausa(F, 'pz', 96, 170, "Pausa: ¿en qué se convierte 'n'?", 860)
F.add(f'<div id="{F.i("cn")}" class="a card" style="left:96px;top:340px;width:400px;height:400px;opacity:0"><div class="a lab" style="left:36px;top:30px">char c</div>'
      f'<div class="a" style="left:0;top:90px;width:400px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:200px;line-height:1;color:{Z9}">\'n\'</div></div>')
F.add(f'<div id="{F.i("ar")}" class="a mono" style="left:540px;top:470px;font-size:80px;font-weight:800;color:{GR};opacity:0">→</div>')
F.add(f'<div id="{F.i("cq")}" class="a card" style="left:680px;top:340px;width:400px;height:400px;opacity:0;border:3px dashed {GR200}"><div class="a lab" style="left:36px;top:30px">+13</div>'
      f'<div class="a" style="left:0;top:90px;width:400px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:200px;line-height:1;color:{GR}">?</div></div>')
blur_filter(F)
wipe_in(F, F.t0)
pausa_run(F, 'pz', F.t0 + .15, F.t1 - .5 - (F.t0 + .15))
pop(F, 'cn', F.t0 + .3); F.ft('ar', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .5, .3, 'expo.out'); pop(F, 'cq', F.t0 + .65)
F.to('cq', {'scale': 1.04}, F.t0 + 1.1, .5, 'sine.inOut'); F.to('cq', {'scale': 1}, F.t0 + 1.6, .5, 'sine.inOut')
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F5 RESPUESTA · 'n' → 'a' · 13 + 13 = 26 · 26 % 26 = 0
F = Frame(5, 'app')
open_stage(F)
close_stage(F)
chip(F, 'ans', "'n' → 'a'", 96, 160, 'g', 52)
code1(F, 'e1', 96, 330, 860, sp("'n' - 'a'", 'str') + sp('  =  ', 'sub') + sp('13', 'num') + sp('   posición', 'ov'), 46, 120)
code1(F, 'e2', 96, 480, 860, sp('13 + 13', 'text') + sp('    =  ', 'sub') + sp('26', 'num'), 46, 120)
code1(F, 'e3', 96, 630, 860, sp('26 % 26', 'text') + sp('    =  ', 'sub') + sp('0', 'num') + sp('   → ', 'sub') + sp("'a'", 'str'), 46, 120)
_, AL = anillo(F, 'ring', 1440, 515, 270, 60)
blur_filter(F)
wipe_in(F, F.t0)
pop(F, 'ans', F.t0 + .05)
F.ft('ring', {'opacity': 0, 'scale': .92}, {'opacity': 1, 'scale': 1}, F.t0 + .1, .5, 'expo.out')
hcell(F, 'ring', 13, F.t0 + .4)
tp = cf(F, 'posicion'); pop(F, 'e1', tp - .2)
tmas = cf(F, 'mas'); pop(F, 'e2', tmas - .3)
F.to('ring-arc', {'attr': {'stroke-dashoffset': 0}}, tmas - .1, 1.0, 'power2.inOut')
F.ft('ring-tip', {'opacity': 0}, {'opacity': 1}, tmas + .8, .2); F.ft('ring-lab', {'opacity': 0, 'scale': .6}, {'opacity': 1, 'scale': 1}, tmas + .4, .35, 'back.out(2)')
tmo = cf(F, 'modulo'); pop(F, 'e3', tmo - .3)
t0_ = cf(F, '0'); hcell(F, 'ring', 0, t0_); F.to('ring-c0', {'scale': 1.15}, t0_, .25, 'back.out(2)'); F.to('ring-c0', {'scale': 1}, t0_ + .3, .3)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F6 DOS CAMINOS · rangos / módulo
F = Frame(6, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'dos caminos · la línea clave')
cblock(F, 'ca', 96, 210, 840, [[("if (c >= 'a' && c <= 'm')", None)], [('    c = c + 13;', None)], [("else if (c >= 'n' && c <= 'z')", None)], [('    c = c - 13;', None)]], 36, 'camino 1 · rangos', 1.6)
cblock(F, 'cm', 984, 210, 840, [[("if (c >= 'a' && c <= 'z')", None)], [('    c = (', None), ("c - 'a'", 'p1'), (' ', None), ('+ 13', 'p2'), (') ', None), ('% 26', 'p3'), (' ', None), ("+ 'a'", 'p4'), (';', None)], [('', None)], [('', None)]], 36, 'camino 2 · módulo', 1.6)
for k, (a_, b_) in enumerate([("c - 'a'", 'posición 0..25'), ('+ 13', '13 más adelante'), ('% 26', 'si pasa de 25, vuelve a 0'), ("+ 'a'", 'otra vez una letra')]):
    note(F, f'x{k}', mono(a_) + ' → ' + b_, 984, 570 + k * 80, 'z', 28)
note(F, 'nM', "y aparte, para mayúsculas: lo mismo con base " + mono("'A'"), 96, 570, 'b', 32)
note(F, 'nM2', '<span style="white-space:pre">' + mono("'A'..'M'") + ' → ' + mono('+ 13') + '    ·    ' + mono("'N'..'Z'") + ' → ' + mono('- 13') + '</span>', 96, 670, 'z', 28)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, 'caminos') - .2, .3, 'expo.out')
F.ft('ca', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'rangos') - .1, .4, 'expo.out')
tsu = cf(F, 'sumas'); hl(F, 'ca', [0, 1], tsu - .1)
tre = cf(F, 'restas'); unhl(F, 'ca', [0, 1], tre - .1); hl(F, 'ca', [2, 3], tre - .1)
tmo = cf(F, 'modulo')
unhl(F, 'ca', [2, 3], tmo - .1)
F.ft('cm', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, tmo - .1, .4, 'expo.out')
for k, t_ in enumerate([cf(F, 'posicion'), cf(F, 'mas', 1), cf(F, 'modulo', 2), cf(F, 'mas', 2)]):
    lit(F, f'p{k + 1}', t_); slide(F, f'x{k}', t_ + .05)
slide(F, 'nM', cf(F, 'aparte') - .2); slide(F, 'nM2', cf(F, 'mayusculas') - .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F7 TAL CUAL · ./rot_13 "My horse is Amazing." | cat -e
F = Frame(7, 'app')
open_stage(F)
close_stage(F)
IN7, OUT7 = 'My horse is Amazing.', 'Zl ubefr vf Nznmvat.'
termout(F, 't', 96, 150, 1240, 230, './rot_13 "My horse is Amazing." | cat -e', list(OUT7 + '$'), 60, 30)
cinta(F, 'ci', 96, 470, IN7, 72, 8, 'argv[1]', nul=False, idx=False)
cinta(F, 'co', 96, 630, OUT7, 72, 8, 'salida', nul=False, idx=False)
chip(F, 'k1', "' ' → ' '", 1420, 150, 'b', 36)
chip(F, 'k2', "'2' → '2'", 1420, 260, 'b', 36)
chip(F, 'k3', "'.' → '.'", 1420, 370, 'b', 36)
note(F, 'nt', 'lo que no es letra: tal cual', 96, 790, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('t', {'y': 40, 'opacity': 0}, {'y': 0, 'opacity': 1}, F.t0 + .05, .35, 'expo.out')
typeout(F, 't', range(21), F.t0 + .3, .04)
tr = cf(F, 'resto')
F.ft('ci', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr - .1, .35, 'expo.out')
F.ft('co', {'y': 30, 'opacity': 0}, {'y': 0, 'opacity': 1}, tr + .2, .35, 'expo.out')
SPS = [k for k, c in enumerate(IN7) if c == ' ']
te = cf(F, 'espacios')
for k in SPS: hcell(F, 'ci', k, te); hcell(F, 'co', k, te + .1)
pop(F, 'k1', te)
pop(F, 'k2', cf(F, 'cifras'))
tsg = cf(F, 'signos'); hcell(F, 'ci', 19, tsg); hcell(F, 'co', 19, tsg + .1); pop(F, 'k3', tsg)
slide(F, 'nt', cf(F, 'tal') - .2)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F8 TRAMPAS · sin volver / base 'a' para mayúsculas
F = Frame(8, 'app')
open_stage(F)
close_stage(F)
kicker(F, 'k', 'trampas', extra='opacity:0;color:#B91C1C')
def tcard(name, left, lab, code, out_, why, ok, csz=44):
    F.add(f'<div id="{F.i(name)}" class="a card" style="left:{left}px;top:220px;width:840px;height:500px;opacity:0;border:3px solid {RD}">'
          f'<div class="a lab" style="left:40px;top:32px;color:#B91C1C;text-transform:none;letter-spacing:0">{esc(lab)}</div>'
          f'<div class="a" style="left:40px;top:100px;font-family:JBM,monospace;font-weight:800;font-size:{csz}px;color:{Z9};white-space:pre">{esc(code)}</div>'
          f'<div id="{F.i(name + "-o")}" class="a" style="left:40px;top:190px;font-family:JBM,monospace;font-weight:800;font-size:56px;color:#B91C1C;white-space:pre">{esc(out_)}</div>'
          f'<div class="a" style="left:40px;top:290px;width:760px;font-size:30px;font-weight:600;color:{Z5};white-space:nowrap">{esc(why)}</div>'
          f'<div class="a" style="left:40px;top:380px;font-size:28px;font-weight:600;color:{Z5}">esperado</div>'
          f'<div class="a" style="left:200px;top:366px;font-family:JBM,monospace;font-weight:800;font-size:48px;color:{OKGD};white-space:pre">{esc(ok)}</div></div>')
tcard('t0', 96, 'sumar 13 sin volver al principio', "'z' + 13", '→ 135', '122 + 13 = 135: fuera del abecedario', "'m'")
tcard('t1', 984, "mayúsculas con base 'a'", "('Z' - 'a' + 13) % 26 + 'a'", "→ 'g'", "(90 - 97 + 13) % 26 = 6  →  6 + 97 = 103 = 'g'", "'M'", 36)
note(F, 'nb', esc("cada caja con su base: 'a' o 'A'"), 96, 770, 'k', 32)
blur_filter(F)
wipe_in(F, F.t0)
F.ft('k', {'x': -30, 'opacity': 0}, {'x': 0, 'opacity': 1}, F.t0 + .05, .3, 'expo.out')
pop(F, 't0', cf(F, 'sumar') - .1)
tsa = cf(F, 'sale'); F.ft('t0-o', {'scale': 1.25}, {'scale': 1}, tsa - .1, .35, 'back.out(2)')
pop(F, 't1', cf(F, 'usar') - .1)
tb = cf(F, 'base'); F.ft('t1-o', {'scale': 1.25}, {'scale': 1}, tb - .1, .35, 'back.out(2)')
slide(F, 'nb', cf(F, 'mayusculas') + .1)
whip(F, F.t1 - .26, 1, out=True)
F.write()

# ---- F9 TU TURNO
F = Frame(9, 'app')
resumen(F, 'rotulo', '50% 50%', ['tu turno: elige un camino (rangos o módulo)', 'escríbelo, con la parte de mayúsculas', 'compáralo con la animación del ejercicio'], ['elige', 'escribelo', 'animacion'], None, 130, 40)
