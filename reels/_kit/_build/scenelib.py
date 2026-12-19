# ======================================================================== scenelib · kit 42 Prep Studio (16:9) · acento = GR* (color de la categoría)
# Lienzo 1920×1080. Cabecera de la app y 28–100; contenido y 130–900; subtítulos y 930–1040.
VW, VH = 1920, 1080
LEFT_FADE = 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.96) 34%,rgba(250,250,250,.55) 50%,rgba(250,250,250,0) 66%)'
BOT_FADE = 'linear-gradient(180deg,rgba(250,250,250,.85) 0%,rgba(250,250,250,0) 14%,rgba(250,250,250,0) 74%,rgba(250,250,250,.92) 88%,#FAFAFA 100%)'

def wipe_in(F, t):
    whip(F, t, 1, out=False)

def bgh(F, name, src, pos='50% 50%', grad=LEFT_FADE, op=1):
    F.add(f'<div id="{F.i(name)}" class="a" style="left:0;top:0;width:{VW}px;height:{VH}px;overflow:hidden;opacity:{op}"><div id="{F.i(name + "-in")}" class="a" style="left:0;top:0;width:{VW}px;height:{VH}px">'
          f'<img class="photo" src="assets/escenas/{src}.png" alt="" style="left:0;top:0;width:{VW}px;height:{VH}px;object-position:{pos}"></div>'
          f'<div class="a" style="left:0;top:0;width:{VW}px;height:{VH}px;background:{BOT_FADE}"></div>'
          f'<div class="a" style="left:0;top:0;width:{VW}px;height:{VH}px;background:{grad}"></div></div>')

def title(F, name, html_, left=96, top=170, w=900, size=92, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a disp" style="left:{left}px;top:{top}px;width:{w}px;font-size:{size}px;color:{Z9};white-space:normal;line-height:1.02;{extra}">{html_}</div>')

def kicker(F, name, txt, left=96, top=150, extra='opacity:0'):
    return F.add(f'<div id="{F.i(name)}" class="a lab" style="left:{left}px;top:{top}px;color:{GR};{extra}">{txt}</div>')

def piece_tile(F, name, num, word, left, top, w=340, h=150, on=False, extra='opacity:0'):
    bg, fg, sub = (GR, '#FFFFFF', GR200) if on else ('#FFFFFF', Z9, Z5)
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:30px;background:{bg};border:2px solid {GR if on else Z2};'
                 f'box-shadow:0 2px 6px rgba(24,24,27,.06),0 28px 50px -26px rgba(24,24,27,.35);{extra}">'
                 f'<div class="a" style="left:28px;top:24px;font-size:28px;font-weight:600;letter-spacing:.08em;color:{sub}">PIEZA {num}</div>'
                 f'<div class="a" style="left:28px;top:58px;font-family:JBM,monospace;font-size:{min(64, int(w / (len(word) * .62 + 1)))}px;font-weight:800;color:{fg};white-space:nowrap">{word}</div></div>')

def jar(F, name, left, top, size='int', label='masas', vals=('12',), w=300, h=360, extra='opacity:0'):
    """frasco = variable: tapa = tamaño (tipo), etiqueta = nombre, contenido = valor (vals apilados #name-v{k})."""
    out = (f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h + 70}px;{extra}">'
           f'<div id="{F.i(name + "-lid")}" class="a" style="left:{w * .14}px;top:0;width:{w * .72}px;height:64px;border-radius:18px;background:{GR};color:#fff;text-align:center;line-height:64px;font-family:JBM,monospace;font-weight:800;font-size:36px">{size}</div>'
           f'<div class="a" style="left:0;top:58px;width:{w}px;height:{h}px;border-radius:44px;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(239,246,255,.9));border:4px solid {GR200};box-shadow:0 30px 60px -30px rgba(37,99,235,.45)"></div>'
           f'<div id="{F.i(name + "-lab")}" class="a" style="left:{w * .1}px;top:110px;width:{w * .8}px;height:70px;border-radius:14px;background:#FFFFFF;border:2px solid {Z2};text-align:center;line-height:66px;font-family:JBM,monospace;font-weight:700;font-size:36px;color:{Z9}">{label}</div>')
    for k, v in enumerate(vals):
        out += f'<div id="{F.i(name + "-v" + str(k))}" class="a" style="left:0;top:{h * .5 + 50}px;width:{w}px;text-align:center;font-family:JBM,monospace;font-weight:800;font-size:{h * .3:.0f}px;line-height:1;color:{Z9};opacity:{1 if k == 0 else 0}">{v}</div>'
    return F.add(out + '</div>')

def note(F, name, txt, left, top, kind='b', size=26, extra='opacity:0'):
    col = {'b': (GR50, GRD, GR200), 'k': (Z9, '#FFFFFF', Z9), 'r': (RD50, RD7, RD200), 'g': (OKG50, OKGD, OKG200), 'a': (AM50, AM7, AM200), 'z': (Z1, Z7, Z2)}[kind]
    return F.add(f'<div id="{F.i(name)}" class="pill" data-layout-allow-overlap style="left:{left}px;top:{top}px;height:{size * 2:.0f}px;padding:0 {size * .8:.0f}px;font-size:{size}px;background:{col[0]};color:{col[1]};border:2px solid {col[2]};{extra}">{txt}</div>')

def arrow(F, name, x1, y1, x2, y2, col=None, w=6, extra='opacity:0'):
    col = col or GR
    import math as _m
    ang = _m.atan2(y2 - y1, x2 - x1); hx, hy = x2 - 22 * _m.cos(ang), y2 - 22 * _m.sin(ang)
    p1 = (hx + 12 * _m.sin(ang), hy - 12 * _m.cos(ang)); p2 = (hx - 12 * _m.sin(ang), hy + 12 * _m.cos(ang))
    return F.add(f'<svg id="{F.i(name)}" class="a" width="{VW}" height="{VH}" style="left:0;top:0;overflow:visible;{extra}"><path d="M{x1} {y1} L{hx:.1f} {hy:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
                 f'<path d="M{p1[0]:.1f} {p1[1]:.1f} L{x2} {y2} L{p2[0]:.1f} {p2[1]:.1f} Z" fill="{col}"/></svg>')

# ======================================================================== escenas reutilizables del kit (todas las categorías)
def subcard(F, name, left, top, w, h, label, body, size=26, extra='opacity:0'):
    """tarjeta de subject: body es texto pre-wrap; marca tramos con [[id|texto]] → <span id=F-id> (resaltables con mark())."""
    import re as _re
    def rep(m): return f'<span id="{F.i(m.group(1))}" style="border-radius:8px;padding:0 4px">{m.group(2)}</span>'
    body = _re.sub(r'\[\[(\w+)\|(.*?)\]\]', rep, body, flags=_re.S)
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a lab" style="left:34px;top:28px">{label}</div>'
                 f'<div class="a" style="left:34px;top:80px;width:{w - 68}px;white-space:pre-wrap;font-family:JBM,monospace;font-size:{size}px;line-height:1.5;color:{Z7}">{body}</div></div>')

def mark(F, sid, t, col='rgba(191,219,254,1)'):
    F.ft(sid, {'backgroundColor': 'rgba(255,255,255,0)'}, {'backgroundColor': col}, t - .05, .2)

def qcard(F, name, left, top, w, q, a_, chip='', h=150, extra='opacity:0'):
    """tarjeta pregunta → respuesta (+chip con el término de C). ids: name, name-a, name-c"""
    return F.add(f'<div id="{F.i(name)}" class="a card" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}">'
                 f'<div class="a" style="left:30px;top:24px;font-size:38px;font-weight:800;letter-spacing:-.03em;color:{Z9};white-space:nowrap">{q}</div>'
                 f'<div id="{F.i(name + "-a")}" class="a" style="left:30px;top:84px;width:{w - 60}px;font-size:30px;font-weight:500;color:{Z5};white-space:nowrap;opacity:0">{a_}</div>'
                 + (f'<div id="{F.i(name + "-c")}" class="a" style="right:28px;top:22px;height:62px;padding:0 22px;border-radius:18px;background:{GR};color:#fff;font-family:JBM,monospace;font-weight:800;font-size:30px;line-height:62px;white-space:nowrap;opacity:0">{chip}</div>' if chip else '')
                 + '</div>')

def pausa(F, name, left, top, txt='Pausa: ¿qué sale?', w=560, extra='opacity:0'):
    """tarjeta «pausa y predice» con aro de cuenta atrás (#name-ring)"""
    return F.add(f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:110px;border-radius:30px;background:{Z9};{extra}">'
                 f'<svg class="a" width="70" height="70" style="left:22px;top:20px"><circle cx="35" cy="35" r="28" stroke="#3F3F46" stroke-width="7" fill="none"/>'
                 f'<circle id="{F.i(name + "-ring")}" cx="35" cy="35" r="28" stroke="{GR}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="0" transform="rotate(-90 35 35)"/>'
                 f'<path d="M29 23 L29 47 M41 23 L41 47" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>'
                 f'<div class="a" style="left:110px;top:30px;font-size:40px;font-weight:800;color:#fff;white-space:nowrap;letter-spacing:-.02em">{txt}</div></div>')

def pausa_run(F, name, t, d=1.6):
    F.ft(name, {'y': 30, 'scale': .9, 'opacity': 0}, {'y': 0, 'scale': 1, 'opacity': 1}, t, .3, 'back.out(1.8)')
    F.ft(name + '-ring', {'attr': {'stroke-dashoffset': 0}}, {'attr': {'stroke-dashoffset': 176}}, t + .2, d, 'none')

def steps(F, name, left, top, w, items, size=34, gap=96, extra=''):
    """lista numerada del plan; filas #name-r{k}"""
    out = ''
    for k, txt in enumerate(items):
        out += (f'<div id="{F.i(name + "-r" + str(k))}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top + k * gap}px;width:{w}px;height:{gap - 16}px;opacity:0">'
                f'<div class="a" style="left:0;top:{(gap - 16 - 60) / 2:.0f}px;width:60px;height:60px;border-radius:18px;background:{GR};color:#fff;text-align:center;line-height:60px;font-weight:800;font-size:32px">{k + 1}</div>'
                f'<div class="a" style="left:84px;top:0;height:{gap - 16}px;display:flex;align-items:center;width:{w - 84}px;font-size:{size}px;font-weight:600;color:{Z9};line-height:1.15">{txt}</div></div>')
    return F.add(out)

def endcard(F, name, left, top, w, titulo, lines, extra='opacity:0'):
    out = (f'<div id="{F.i(name)}" class="a card" style="left:{left}px;top:{top}px;width:{w}px;height:{110 + 70 * len(lines)}px;{extra}">'
           f'<div class="a lab" style="left:34px;top:30px;color:{GR}">{titulo}</div>')
    for k, l in enumerate(lines):
        out += f'<div id="{F.i(name + "-l" + str(k))}" class="a" style="left:34px;top:{82 + k * 70}px;font-size:34px;font-weight:600;color:{Z9};white-space:nowrap">{l}</div>'
    return F.add(out + '</div>')

def mem(F, name, left, top, cells, cs=96, gap=10, label='', addr0=None, extra=''):
    """fila de bytes de memoria: cells = [(texto, tono)] tono: 'v' vacío, 'a' acento, 'z' gris; ids #name-c{k}; dirección opcional debajo"""
    out = f'<div id="{F.i(name)}" class="a" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{len(cells) * (cs + gap)}px;height:{cs + 60}px;{extra}">'
    if label: out += f'<div class="a lab" style="left:0;top:-44px;text-transform:none;letter-spacing:0;font-family:JBM,monospace">{label}</div>'
    for k, (txt, tone) in enumerate(cells):
        bg, bd, fg = {'v': ('#FFFFFF', Z2, Z9), 'a': (GR50, GR, GRD), 'z': (Z1, Z3, Z5), 'k': (Z9, Z9, '#FFFFFF')}[tone]
        out += (f'<div id="{F.i(name + "-c" + str(k))}" class="a" style="left:{k * (cs + gap)}px;top:0;width:{cs}px;height:{cs}px;border-radius:16px;background:{bg};border:3px solid {bd};'
                f'text-align:center;line-height:{cs - 6}px;font-family:JBM,monospace;font-weight:700;font-size:{cs * .36:.0f}px;color:{fg}">{txt}</div>')
        if addr0 is not None:
            out += f'<div class="a mono" style="left:{k * (cs + gap)}px;top:{cs + 8}px;width:{cs}px;text-align:center;font-size:20px;color:{Z4}" data-layout-ignore>{addr0 + k}</div>'
    return F.add(out + '</div>')

def sp(t, c, i=None):
    """token de código coloreado (Catppuccin) para code1(); i = id para resaltarlo"""
    return f'<span{f" id={chr(34)}{i}{chr(34)}" if i else ""} style="color:{CT[c]};border-radius:10px">{t}</span>'

def code1(F, name, left, top, w, html_, size=64, h=150, extra='opacity:0'):
    """una línea de código grande en terminal (usa sp() para los tokens)"""
    return F.add(f'<div id="{F.i(name)}" class="a term" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;{extra}"><div class="a" style="left:40px;top:0;height:{h}px;display:flex;align-items:center;font-family:JBM,monospace;font-weight:700;font-size:{size}px;color:{CT["text"]}"><span style="white-space:pre">{html_}</span></div></div>')

def resumen(F, bg, pos, items, words, siguiente, gap=120, size=40):
    """escena de cierre estándar: foto a la derecha + pasos + «siguiente»"""
    open_stage(F)
    bgh(F, 'bg', bg, pos, 'linear-gradient(90deg,#FAFAFA 0%,rgba(250,250,250,.97) 50%,rgba(250,250,250,.5) 66%,rgba(250,250,250,0) 80%)')
    close_stage(F)
    steps(F, 'sm', 96, 180, 1000, items, size, gap)
    if siguiente:
        F.add(f'<div id="{F.i("nx")}" class="a" style="left:96px;top:{min(800, 200 + len(items) * gap + 20)}px;height:80px;padding:0 30px;border-radius:22px;background:{Z9};color:#fff;font-size:32px;font-weight:700;line-height:80px;white-space:nowrap;opacity:0">{siguiente} →</div>')
    blur_filter(F)
    wipe_in(F, F.t0)
    F.ft('bg-in', {'scale': 1.08}, {'scale': 1.0}, F.t0, F.dur, 'power1.out')
    for k, w_ in enumerate(words):
        F.ft(f'sm-r{k}', {'x': -40, 'opacity': 0}, {'x': 0, 'opacity': 1}, cf(F, w_) - .1, .3, 'back.out(1.6)')
    if siguiente: F.ft('nx', {'y': 20, 'opacity': 0}, {'y': 0, 'opacity': 1}, cf(F, 'siguiente') - .1, .35, 'expo.out')
    F.write()
