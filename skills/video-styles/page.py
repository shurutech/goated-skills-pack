#!/usr/bin/env python3
"""page.py <media folder> <out folder> : builds the style page from styles.json.
Media folder: clips/<id>.mp4 for every style, samples/<id>/narration_cues.json for captions, voices/ with voices.json,
assets/vo, and names.json: {"NARR": ["Name shown", "short note"]}.
Run with: uv run --no-project --with "fonttools[woff]" --with brotli python page.py ..."""
import base64, json, os, shutil, subprocess, sys, tempfile
if len(sys.argv) != 3: sys.exit(__doc__)
from concurrent.futures import ThreadPoolExecutor
here = os.path.dirname(os.path.abspath(__file__)); media, out = map(os.path.abspath, sys.argv[1:3])
d = json.load(open(f'{here}/styles.json')); ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
os.makedirs(f'{out}/clips', exist_ok=True); os.makedirs(f'{out}/voices', exist_ok=True)
def clip(s):
    src = f"{media}/clips/{s['id']}.mp4"; shutil.copy(src, f'{out}/clips/')
    ff('-ss', str(s.get('cover', 9)), '-i', src, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '4', f"{out}/clips/{s['id']}.jpg")
    cues = f"{media}/samples/{s['id']}/narration_cues.json"
    if os.path.exists(cues): s['caps'] = [[round(c['start'], 2), round(c['end'], 2), c['text']] for c in json.load(open(cues))['cues']]
with ThreadPoolExecutor(4) as e: list(e.map(clip, d['styles']))
d['best'] = {t: [l.split(':')[0] for l in subprocess.run([sys.executable, f'{here}/pick.py', t], capture_output=True, text=True, check=True).stdout.splitlines()] for t in d['topics']}
mix = json.load(open(f'{media}/voices/voices.json'))['voices']; d['voices'] = []
for i, (k, note) in enumerate(json.load(open(f'{media}/voices/names.json')).items()):
    n = list(mix).index(k); ff('-i', f'{media}/voices/assets/vo/v_{n}.wav', '-c:a', 'aac', '-b:a', '96k', f'{out}/voices/{k.lower()}.mp4')
    d['voices'].append(dict(id=k.lower(), name=note[0], note=note[1], mix=mix[k][0]))
from fontTools import subset
o = subset.Options(); o.flavor = 'woff2'; road = tempfile.mktemp('.woff2'); f = subset.load_font(f'{here}/fonts/Overpass.ttf', o); q = subset.Subsetter(o); q.populate(unicodes=range(32, 127)); q.subset(f); subset.save_font(f, road, o)
h = open(f'{here}/page/template.html').read().replace('__FONT__', base64.b64encode(open(road, 'rb').read()).decode()).replace('__DATA__', json.dumps(d, ensure_ascii=False).replace('</', '<\\/'))
open(f'{out}/index.html', 'w').write(h); print(out, len(h) // 1024, 'KB')
