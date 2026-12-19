"""Kit 42 Prep Studio · imágenes IA para un vídeo. Lee _build/imagenes.py (IMGS = {nombre: (prompt, ref|None)}) y genera assets/escenas/<nombre>.png
en horizontal 3:2. Usa la ruta configurada en Hermes (image_generate_tool → gateway/proveedor); si falla, el plugin openai-codex.
Uso (desde la carpeta del vídeo): ~/.hermes/hermes-agent/venv/bin/python ../../_kit/gen_img.py [nombre ...]"""
from pathlib import Path
import sys, json, shutil, runpy, urllib.request, concurrent.futures, importlib
sys.path.insert(0, '/Users/nicolas/.hermes/hermes-agent')
P = Path.cwd(); A = P / 'assets/escenas'; A.mkdir(parents=True, exist_ok=True)
NO_TXT = ' No text, no letters, no numbers, no signs, no logos, no brand names, no watermark.'
LOOK = ('Cinematic photorealistic still, 35 mm film look, shallow depth of field, soft natural light, clean airy colour grade: off-white walls, pale wood, '
        'calm premium tutorial film, generous empty space on the LEFT half for graphics. Horizontal 3:2 composition.' + NO_TXT + ' ')
IMGS = runpy.run_path(str(P / '_build/imagenes.py'))['IMGS']

def save(res, target):
    img = res.get('image') or (res.get('images') or [None])[0]
    if isinstance(img, dict): img = img.get('url') or img.get('path')
    if not img: raise RuntimeError(str(res)[:300])
    if str(img).startswith('http'): urllib.request.urlretrieve(img, target)
    else: shutil.copyfile(img, target)

def nano_banana(prompt, refs, target):
    """Google Gemini «Nano Banana» (gemini-3-pro-image-preview → gemini-2.5-flash-image) con GOOGLE_API_KEY de ~/.hermes/.env"""
    import os, base64, urllib.request as ur
    key = os.environ.get('GOOGLE_API_KEY') or next((l.split('=', 1)[1].strip().strip('"') for l in open(os.path.expanduser('~/.hermes/.env')) if l.startswith('GOOGLE_API_KEY=')), '')
    parts = [{'text': prompt}] + [{'inline_data': {'mime_type': 'image/png', 'data': base64.b64encode(open(r_, 'rb').read()).decode()}} for r_ in (refs or [])]
    last = None
    for model in ('gemini-3-pro-image-preview', 'gemini-2.5-flash-image'):
        body = json.dumps({'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '3:2'}}}).encode()
        req = ur.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=body, headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
        try:
            out = json.loads(ur.urlopen(req, timeout=180).read())
            for c in out.get('candidates', []):
                for p_ in c.get('content', {}).get('parts', []):
                    d = p_.get('inlineData') or p_.get('inline_data')
                    if d: open(target, 'wb').write(base64.b64decode(d['data'])); return model
            last = str(out)[:200]
        except Exception as e:
            last = f'{model}: {e}'
    raise RuntimeError(last)

def run(name):
    prompt, ref = IMGS[name]; prompt = LOOK + prompt
    target = A / f'{name}.png'
    if target.exists(): return name, 'reused'
    refs = [str(A / ref)] if ref else None
    errs = []
    try:
        from tools.image_generation_tool import image_generate_tool
        r = json.loads(image_generate_tool(prompt=prompt, aspect_ratio='landscape', reference_image_urls=refs))
        if r.get('success'): save(r, target); route = 'hermes'
        else: raise RuntimeError(r.get('error'))
    except Exception as e:
        errs.append(f'hermes: {e}'[:300])
        try:
            mod = importlib.import_module('plugins.image_gen.openai-codex')
            r = mod.OpenAICodexImageGenProvider().generate(prompt=prompt, aspect_ratio='landscape', **({'reference_image_urls': refs} if refs else {}))
            if not r.get('success'): raise RuntimeError(str(r)[:200])
            save(r, target); route = 'openai-codex'
        except Exception as e2:
            errs.append(f'codex: {e2}'[:300])
            nano_banana(prompt, refs, target); route = 'gemini nano banana'
    (A / f'{name}-procedencia.json').write_text(json.dumps(dict(prompt=prompt, reference=refs, route=route, errores_previos=errs, synthetic_photo=True,
        note='Imagen generada con IA para 42 Prep Studio; personajes ficticios; no retrata a personas reales.'), ensure_ascii=False, indent=1))
    return name, f'generated via {route}'

names = sys.argv[1:] or list(IMGS)
first = [n for n in names if not IMGS[n][1]]; later = [n for n in names if IMGS[n][1]]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    for grp in (first, later):
        for nm, st in pool.map(run, grp): print(nm, st, flush=True)
