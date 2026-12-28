"""Turns chalk scenes into a film. scenes.py in the film folder calls build({key: draw}); start it with make.sh.
draw(s, at, L): s is a lib.Scene, at('phrase') is the second a phrase is said, L the spoken lines {t, d, who, text, file}."""
import array, json, math, os, re, shutil, sys, wave
import lib
here = os.path.dirname(os.path.abspath(__file__))
VARS = '--base:#1b201e;--ink:#efece3;--dim:#a3aca7;--acc:#f4c542;--red:#ef7b6b;--grn:#8fd19e;--blu:#7fb2f0;--bg:url("assets/board.png") center/cover'
def script(path):
    S, cur = {}, None
    for ln in open(path, encoding='utf-8'):
        if m := re.match(r'### (\w+)', ln): cur = S.setdefault(m[1], [])
        elif cur is not None and (m := re.match(r'([A-Z][A-Z0-9]*): (.+)', ln)): cur.append((m[1], m[2].strip()))
    return S
def pcm(f):
    with wave.open(f) as w: return array.array('h', w.readframes(w.getnframes())), w.getframerate()
def mouth(L, who):
    """'say' actions for one person: how far the mouth opens, 15 times a second, from the recorded voice."""
    acts = []
    for l in (l for l in L if l['who'] == who):
        a, sr = pcm(l['path']); n = sr // 15; v = [math.sqrt(sum(x * x for x in a[i:i + n:8]) / max(1, len(a[i:i + n:8]))) for i in range(0, len(a), n)]
        acts.append([round(l['t'], 2), 'say', [round(11 * x / max(max(v), 1), 1) for x in v]])
    return acts
def build(scenes, lead=.5, gap=.35, tail=.9):
    D = os.path.abspath(sys.argv[1]); S = script(f'{D}/script.md'); t0, hosts, cues, fx = 0, [], [], []
    for d in ('compositions', 'assets/fonts', 'assets/sfx'): os.makedirs(f'{D}/{d}', exist_ok=True)
    shutil.copy(f'{here}/board.png', f'{D}/assets/'); shutil.copy(f'{here}/../../fonts/Caveat-700-latin.woff2', f'{D}/assets/fonts/'); lib.ORDER[:] = list(S)
    for key, items in S.items():
        t, L = lead, []
        for i, (who, text) in enumerate(items):
            if who == 'PAUSE': t += float(text); continue
            path = f'{D}/assets/vo/{key}_{i}.wav'; a, sr = pcm(path); L.append(dict(t=t, d=len(a) / sr, who=who, text=text, file=f'{key}_{i}.wav', path=path)); t += len(a) / sr + gap
        def at(phrase):
            for l in L:
                if (i := l['text'].find(phrase)) >= 0: return l['t'] + l['d'] * i / len(l['text'])
            sys.exit(f'Error: nobody says "{phrase}" in scene {key}')
        s = lib.Scene(key); s.fx = []; scenes[key](s, at, L); d = math.ceil((t - gap + tail) * 30) / 30
        open(f'{D}/compositions/{key}.html', 'w').write(lib.scene_file(s, d))
        hosts.append(f'<div id="{key}" data-composition-id="{key}" data-composition-src="compositions/{key}.html" data-start="{t0:.3f}" data-duration="{d:.3f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
        cues += [dict(file=l['file'], start=round(t0 + l['t'], 3), end=round(t0 + l['t'] + l['d'], 3), who=l['who'], text=l['text']) for l in L]; fx += [[round(t0 + f[0], 3), *f[1:]] for f in s.fx]; t0 += d
    sounds = os.environ.get('SFX', os.path.expanduser('~/.agents/skills/media-use/audio/assets/sfx'))
    for n in {f[1] for f in fx}: shutil.copy(f'{sounds}/{n}.mp3', f'{D}/assets/sfx/')
    json.dump(dict(film=round(t0, 3), cues=cues, fx=fx), open(f'{D}/narration_cues.json', 'w'), indent=1); open(f'{D}/hyperframes.json', 'w').write('{}'); json.dump(dict(id='film', name='film'), open(f'{D}/meta.json', 'w'))
    open(f'{D}/index.html', 'w').write(f'''<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1920px;height:1080px;overflow:hidden;background:var(--base)}}html{{{VARS}}}#root{{position:relative;width:100%;height:100%}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{t0:.3f}" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
<audio id="sound" src="assets/narration/film.wav" data-start="0" data-duration="{t0:.3f}" data-track-index="3" data-volume="1"></audio>
</div><script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}});</script></body></html>''')
    print(f'{len(S)} scenes, {t0:.1f} s, {len(fx)} sounds')
