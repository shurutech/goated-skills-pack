#!/bin/bash
# make.sh <style> <film folder> [still] : build, mix the sound, check, render. Voices must be recorded first (tts.py).
set -e; S=$1; D="$(cd "$2" && pwd)"; cd "$(dirname "$0")"; HF="node $HOME/.agents/skills/hyperframes/scripts/plugin-cli.mjs"
if [ -f styles/$S.world.js ]; then node kit/world.mjs $S "$D"
elif [ -f styles/$S.mjs ]; then node styles/$S.mjs "$D"
elif [ -f "$D/scenes.mjs" ]; then KITS="$PWD/kits" node "$D/scenes.mjs" "$D"                      # comic
elif [ -f "$D/scenes.py" ]; then PYTHONDONTWRITEBYTECODE=1 PYTHONPATH="$PWD/kits/chalk" python3 "$D/scenes.py" "$D"  # chalk
else echo "no style '$S', and no scenes.mjs or scenes.py in $D" >&2; exit 1; fi; cp "${MIX:-../clear-explainer/scripts/mix.py}" "$D/mix.py"
(cd "$D" && uv run -q --no-project --with soundfile python -I mix.py)
cd "$D"; [ "$3" = still ] && exit; $HF check --json > check.json || true; python3 - <<'PY'
import json,os
d=json.load(open('check.json')); bad=[]
def walk(o):
    if isinstance(o,dict):
        # three.js ships an animation loop that these films never start (world.mjs refuses a style that uses one); nothing else is excused
        if o.get('severity')=='error' and not (os.path.exists('assets/js/world.js') and o.get('code')=='requestanimationframe_in_composition'): bad.append(o)
        [walk(v) for v in o.values()]
    elif isinstance(o,list): [walk(v) for v in o]
walk(d); print('check: clean' if not bad else 'check: %d errors'%len(bad)); [print(' ',b.get('code'),str(b.get('message'))[:160],b.get('sourceFile')) for b in bad[:6]]
PY
$HF render --quality ${Q:-high} --crf ${CRF:-19} -o film.mp4 > render.log 2>&1 && ls -la film.mp4
