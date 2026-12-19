"""Kit 42 Prep Studio · cierre de un vídeo (ejecutar desde su carpeta, tras el render):
  1. mezcla voz/resto sobre el render; 2. intro del logo (_kit/intro/intro.mp4) + cuerpo → loudnorm −14 LUFS (2 pasadas) → renders/<cat>-<id>.mp4
  3. ffprobe, ebur128, decodificación, hoja 1 fps, fotogramas por escena; 4. transcripción del final contra el guion;
  5. publica en la app: public/videos/<cat>/<id>.mp4 (720p) + .jpg (póster) + .vtt (desplazado por la intro), src/data/videos/<cat>/<id>.json (capítulos)
     y registra la ruta en VIDEOS_REGISTRY (src/data/videos.js).
Uso: $PY ../../_kit/finalize.py [--no-transcript]"""
from pathlib import Path
import subprocess, json, re, unicodedata, hashlib, runpy, sys, ast
import numpy as np
P = Path.cwd(); KIT = Path(__file__).resolve().parent; APP = KIT.parent.parent
CFG = runpy.run_path(str(P / '_build/config.py'))['CFG']; ID, CAT = CFG['id'], CFG['cat']
src = P / 'renders/video.mp4'; out = P / f'renders/{CAT}-{ID}.mp4'; Q = P / 'qc'; Q.mkdir(exist_ok=True)
INTRO = KIT / 'intro/intro.mp4'
IN_D = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(INTRO)]).decode())
def pcm(path):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-vn', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-']), dtype=np.float32)
mix = pcm(src); voice = pcm(P / 'assets/voice/vo-final.wav'); n = min(len(mix), len(voice)); mix = mix[:n]; voice = voice[:n]
coef = float(np.dot(mix, voice) / np.dot(voice, voice)); res = mix - coef * voice
N = 2400; cnt = n // N; v = voice[:cnt * N].reshape(cnt, N); rr = res[:cnt * N].reshape(cnt, N); p = np.mean(v * v, axis=1); act = p > np.max(p) * .012
ratio = float(20 * np.log10(np.sqrt(np.mean((v[act] * coef) ** 2)) / np.sqrt(np.mean(rr[act] ** 2))))
print('MIX voz/resto dB', round(ratio, 1))
tmp = P / 'renders/_concat.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(INTRO), '-i', str(src), '-filter_complex',
                '[0:v]fps=30,format=yuv420p,setsar=1[v0];[1:v]fps=30,format=yuv420p,setsar=1[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]',
                '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '10', '-preset', 'fast', '-c:a', 'pcm_s16le', '-f', 'mov', str(tmp)], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(tmp), '-vn', '-af', 'loudnorm=I=-14:TP=-1.3:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
m = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
flt = ('loudnorm=I=-14:TP=-1.3:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true').format(**m)
r = subprocess.run(['ffmpeg', '-y', '-hide_banner', '-i', str(tmp), '-c:v', 'libx264', '-preset', 'slow', '-b:v', '10M', '-maxrate', '16M', '-bufsize', '24M', '-tune', 'animation', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                    '-af', flt, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(out)], capture_output=True, text=True)
assert r.returncode == 0, r.stderr[-1500:]
tmp.unlink()
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(out), '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
z = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1]); print('FINAL LUFS', z['input_i'], 'TP', z['input_tp'])
dec = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(out), '-f', 'null', '-'], capture_output=True, text=True).returncode
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out)]).decode())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out), '-vf', f'fps=1,scale=320:180,tile=10x{int(dur // 10) + 1}:padding=6:margin=8:color=0xE4E4E7', '-frames:v', '1', '-q:v', '2', str(Q / 'hoja-1fps.jpg')], check=True)
SC = json.loads((Q / 'scene-times.json').read_text())
(Q / 'DELIVERY-REPORT.json').write_text(json.dumps(dict(mp4=str(out), sha256=hashlib.sha256(out.read_bytes()).hexdigest(), dur=dur, intro=IN_D, lufs=z['input_i'], tp=z['input_tp'],
                                                         voice_vs_rest_db=ratio, decode_exit=dec), indent=1))
print('OUT', out, f'{dur:.1f}s', f'{out.stat().st_size / 1e6:.0f} MB', 'decode', dec)

# ---- publicar en la app
W = json.loads((P / 'assets/voice/vo-final.words.json').read_text())
CAP = ast.literal_eval(re.search(r'CAP_TXT = (\[.*?\])\n', (P / 'build_reel.py').read_text(), re.S).group(1))
D_OUT = APP / f'public/videos/{CAT}'; D_OUT.mkdir(parents=True, exist_ok=True)
D_DATA = APP / f'src/data/videos/{CAT}'; D_DATA.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out), '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-profile:v', 'high',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(D_OUT / f'{ID}.mp4')], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(IN_D + CFG.get('poster_t', 2.0)), '-i', str(out), '-frames:v', '1', '-vf', 'scale=1280:720', '-q:v', '3', str(D_OUT / f'{ID}.jpg')], check=True)
ts = lambda t: f'{int(t // 3600):02}:{int(t % 3600 // 60):02}:{t % 60:06.3f}'
vtt, idx, groups = ['WEBVTT', ''], 0, []
for txt in CAP:
    k = len(txt.split()); groups.append((txt, W[idx:idx + k])); idx += k
for k, (txt, ws) in enumerate(groups):
    s = ws[0]['s']; nxt = groups[k + 1][1][0]['s'] if k + 1 < len(groups) else ws[-1]['e'] + 1.2
    vtt += [f'{ts(s + IN_D)} --> {ts(min(nxt - .05, ws[-1]["e"] + 1.2) + IN_D)}', txt, '']
(D_OUT / f'{ID}.vtt').write_text('\n'.join(vtt))
CAPS = CFG.get('CAPS', {})
meta = {'id': ID, 'cat': CAT, 'titulo': CFG['titulo'], 'duracion': round(dur, 2), 'src': f'/videos/{CAT}/{ID}.mp4', 'poster': f'/videos/{CAT}/{ID}.jpg', 'vtt': f'/videos/{CAT}/{ID}.vtt',
        'capitulos': [{'t': round(x['start'] + IN_D, 2), 'titulo': CAPS.get(x['beat'], (x['beat'], ''))[0], 'tipo': CAPS.get(x['beat'], ('', 'historia'))[1]} for x in SC],
        **CFG.get('meta', {}), 'creditos': 'Voz IA (Gemini «Orus»). Imágenes y música generadas con IA.'}
(D_DATA / f'{ID}.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2))
reg = APP / 'src/data/videos.js'; s = reg.read_text()
key = ID if re.fullmatch(r'[A-Za-z_]\w*', ID) else repr(ID)
line = f"    {key}: '/videos/{CAT}/{ID}.mp4',\n"
blk = re.search(rf'\n  {CAT}: \{{\n(.*?)\n  \}},', s, re.S)
if line.strip() not in blk.group(1):
    s = s[:blk.end(1)] + '\n' + line.rstrip('\n') + s[blk.end(1):]
    reg.write_text(s)
print('APP', D_OUT / f'{ID}.mp4', f'{(D_OUT / f"{ID}.mp4").stat().st_size / 1e6:.1f} MB', len(groups), 'cues', len(meta['capitulos']), 'capítulos · registrado en videos.js')

if '--no-transcript' not in sys.argv:
    import mlx_whisper
    from difflib import SequenceMatcher
    tr = mlx_whisper.transcribe(str(out), path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='es', condition_on_previous_text=False)
    norm = lambda t: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode())
    a = [norm(w['t']) for w in W]; b = [norm(x) for x in tr['text'].split() if norm(x)]
    sm = SequenceMatcher(None, a, b, autojunk=False)
    diffs = [(tg, a[i:j], b[k:l]) for tg, i, j, k, l in sm.get_opcodes() if tg != 'equal']
    (Q / 'final-transcript-check.json').write_text(json.dumps(dict(ratio=sm.ratio(), differences=diffs, transcript=tr['text']), ensure_ascii=False, indent=1))
    print('TRANSCRIPT ratio', round(sm.ratio(), 3), 'diffs', diffs[:25])
