# One wav per spoken line of script.md, one voice per character. Re-records only lines
# whose text, voice or speed changed. Needs voices.json beside it (see references/film.md).
# Run: uv run --no-project --with kokoro-onnx --with soundfile python -I tts.py [--list]
import json, os, re, sys

P = os.path.dirname(os.path.abspath(__file__))


def parse(text):
    """'### key' starts a scene, 'NAME: text' is a spoken line, 'PAUSE: 1.5' a silence,
    '> text' a note that is not spoken. Anything else inside a scene is an error."""
    scenes, cur = {}, None
    for n, ln in enumerate(text.splitlines(), 1):
        if m := re.match(r'### (\w+)', ln):
            cur = m.group(1)
            assert cur not in scenes, f'scene "{cur}" appears twice'
            scenes[cur] = []
        elif cur and (m := re.match(r'([A-Z][A-Z0-9]*): (.+)', ln)):
            scenes[cur].append((m.group(1), m.group(2).strip()))
        elif ln.strip() and not ln.startswith('>') and (cur or re.match(r'[A-Z][A-Z0-9 ]*: ', ln)):
            sys.exit(f'script.md line {n} would not be spoken: {ln!r}')
    return scenes


def main():
    cfg = json.load(open(f'{P}/voices.json'))
    voices, say = cfg['voices'], cfg.get('say', [])
    scenes = parse(open(f'{P}/script.md', encoding='utf-8').read())
    lines = [(f'{k}_{i}', w, t) for k, ls in scenes.items() for i, (w, t) in enumerate(ls) if w != 'PAUSE']
    missing = sorted({w for _, w, _ in lines} - set(voices))
    assert not missing, f'no voice in voices.json for: {missing}'
    if '--list' in sys.argv:
        print(len(scenes), 'scenes', len(lines), 'lines', sum(len(t.split()) for *_, t in lines), 'words')
        return
    import numpy as np, soundfile as sf
    os.makedirs(f'{P}/assets/vo', exist_ok=True)
    mp = f'{P}/assets/vo/manifest.json'
    man = json.load(open(mp)) if os.path.exists(mp) else {}
    todo = []
    for n, w, t in lines:
        for a, b in say:
            t = re.sub(rf'(?<!\w){re.escape(a)}(?!\w)', lambda _: b, t)
        if man.get(n) != [*voices[w], t] or not os.path.exists(f'{P}/assets/vo/{n}.wav'):
            todo.append((n, w, t))
    print('to record', len(todo), flush=True)
    if not todo:
        return
    from kokoro_onnx import Kokoro
    home = os.path.expanduser('~/.cache/hyperframes/tts')
    k = Kokoro(f'{home}/models/kokoro-v1.0.onnx', f'{home}/voices/voices-v1.0.bin')
    def style(v):
        """'af_heart' is one voice; 'af_heart:60+af_bella:40' mixes two or more by weight."""
        if '+' not in v:
            return v
        mix = [(n, float(g)) for n, g in (p.split(':') for p in v.split('+'))]
        return sum(k.get_voice_style(n) * (g / sum(g for _, g in mix)) for n, g in mix)
    for n, w, t in todo:
        v, speed = voices[w]
        a, sr = k.create(t, voice=style(v), speed=speed, lang='en-gb' if v[0] == 'b' else 'en-us')
        ix = np.where(np.abs(a) > .01)[0]
        a = a[max(0, ix[0] - 700):ix[-1] + 1900]  # trim silence at both ends
        a = a * (.085 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)))  # same loudness for every voice
        peak = np.abs(a).max()
        a = a / peak * .89 if peak > .89 else a
        sf.write(f'{P}/assets/vo/{n}.wav', a, sr)
        man[n] = [v, speed, t]
        json.dump(man, open(mp, 'w'), indent=0)
        print(n, v, f'{len(a) / sr:.1f}s', flush=True)


if __name__ == '__main__':
    main()
