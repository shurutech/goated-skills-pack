# Build recipes

`K` is this skill's folder. Work in a new folder, never inside the skill.

**Needs**, all free: `node`, `ffmpeg`, `uv`, `python3`; the `clear-explainer` skill beside this one (voice and sound scripts);
the `hyperframes` and `media-use` skills in `~/.agents/skills` (renderer and sound effects, or set `SFX=<folder of mp3 files>`).
Run `npx hyperframes tts "test"` once: it downloads the voice. Rendering loads GSAP from the web, everything else is local.

## Every film

```
mkdir -p my-film && cd my-film        # script.md: "### key" starts a scene, "NARR: text" is one spoken line
cp K/demo/voices.json ~/.claude/skills/clear-explainer/scripts/tts.py .
uv run --no-project --with kokoro-onnx --with soundfile python -I tts.py
```
Each worked style speaks its own story: `demo/script.md` fits all of them except `cutaway`, `nightlight` and `morph`, which have `demo/<style>.md`.

The recorded voice is the clock. Moves are placed by the words being said, so a changed line moves its own pictures.
`at('phrase')` stops with an error when the phrase is no longer in the script, so change it there too.

## 3D worlds: cutaway, marble, stitched, tabletop, nightlight, projector

`K/make.sh <style> <film folder>` builds, mixes, checks and renders. `K/shots.sh <style> <film folder> 1,4,9` gives stills in seconds: use it
until the picture is right, render once at the end.

- A style is one file, `styles/<name>.world.js`, with `look` (background, fonts), `fx(at)` (sounds) and `make(canvas, at)` which returns
  `draw(t)`. Copy the nearest one to `styles/<new name>.world.js` and change the world and the story.
- `lens.js` gives the studio: soft shadows, blur away from the focus point, grain, `glow` for lamps. Low `fill` is moodier, higher `lens` blurs more.
- `draw(t)` must give the same picture for the same second: no clocks, no `Math.random`, use `rng`. The builder refuses the rest.
- Keep it simple: under about ten kinds of object, all doing something. 3D is worth it when depth, weight, light or the inside explains the idea.
  When it only decorates, draw it flat.
- Work the mechanism out instead of posing it: pins ride on the key, marbles roll and bump. Mistakes then look like physics, and good moments come free.
- Metal needs something to reflect, so raise `envMapIntensity`. Give surfaces fine bumps. Paint cut faces, so inside and outside never mix.
- Colours over 1.0 on lamps turn amber into lemon. Keep lamps near 1.2 and use `glow`.
- A camera path is a list of `[second, [eye x y z, look x y z], seconds]`.

## Drawn: detective, pixel, metro, blueprint

Same two commands: `make.sh` and `shots.sh`. A style is `styles/<name>.mjs`, made of SVG and moves from `kit/film.mjs`: `add, at, from, to, pop, draw, cam, fx`.

## Morph (Manim)

`MANIM=<path to manim> K/kits/morph.sh <film folder> <scenes.py> <Scene>`; `kits/morph_demo.py` is the worked example. Install once with `uv venv` and `uv pip install manim`.
Write in plain words first and name the term after. A shape turning into letters looks like a smear: write letters on, morph shapes only.

## Chalkboard and chalk cast

`kits/chalk/demo.py` is the worked example. Copy it to `my-film/scenes.py`, write the scenes, then `K/make.sh chalk my-film`.
`lib.py` draws (paths, icons, writing, counting numbers), `cast.py` has people who walk, talk and react, `chalk.py` times it all by the voice. Lines wobble ten
times a second. One board per question.

## Comic

`kits/comic_demo.mjs` is the worked example. Copy it to `my-film/scenes.mjs`, then `K/make.sh comic my-film`. `comic.mjs` has panels, bubbles, people and objects;
names and looks are in `CAST`. Bubbles hold the plain meaning, not a joke that needs explaining. Font: Archivo Black, loaded by the renderer.

## Product and diagrams, app walkthrough

Use the `product-video` skill, or `hyperframes`. Show the real product, never a redrawn one. Say what a feature is and does before saying what goes wrong.

## Puppets and little town

Samples only, no recipe yet. Build one from a 3D world when it is first picked.
