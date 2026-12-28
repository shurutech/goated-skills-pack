// Shared builder for the drawn styles. A film is script.md + one scene function per "### key".
// Each scene draws SVG and places moves by the spoken words. Run: node <film>.mjs <film folder>
// In SVG, ids start with "@": <g id="@cup">. Moves name them without it: s.pop('cup', t).
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const n2 = x => Math.round(x * 1000) / 1000;
export const rng = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647; // same picture every render

export class Scene {
  constructor(key, len, lines) { Object.assign(this, {key, len, lines, svg: '', js: '', fxs: [], ids: new Set()}); }
  add(svg) { for (const [, id] of svg.matchAll(/id="@([\w-]+)"/g)) { if (this.ids.has(id)) throw Error(`${this.key}: id ${id} used twice`); this.ids.add(id); } this.svg += svg; return this; }
  // Start (or end) of a phrase, estimated from its place in the spoken line.
  at(phrase, end = false) {
    for (const l of this.lines) { const i = l.text.indexOf(phrase); if (i >= 0) return n2(l.t + l.d * (i + (end ? phrase.length : 0)) / l.text.length); }
    throw Error(`${this.key}: nobody says "${phrase}"`);
  }
  fx(name, t, gain = .3, rate = 1) { this.fxs.push([n2(t), name, gain, rate]); return this; }
  q(id) { for (const i of [id].flat()) if (!this.ids.has(i)) throw Error(`${this.key}: no element ${i}`); return JSON.stringify([id].flat().map(i => `#${this.key}-${i}`).join(',')); }
  from(id, t, from, d = .5, ease = 'power3.out', to = {}) { this.js += `tl.fromTo(${this.q(id)},${JSON.stringify(from)},${JSON.stringify({...Object.fromEntries(Object.keys(from).filter(k => !/rigin/.test(k)).map(k => [k, /scale|opacity/.test(k) ? 1 : 0])), ...to, duration: d, ease})},${n2(t)});\n`; return this; }
  to(id, t, vars, d = .5, ease = 'power2.inOut') { this.js += `tl.to(${this.q(id)},${JSON.stringify({duration: d, ease, ...vars})},${n2(t)});\n`; return this; }
  fade(id, t, d = .35) { return this.from(id, t, {opacity: 0}, d, 'none'); }
  pop(id, t, d = .4) { return this.from(id, t, {opacity: 0, scale: .4, transformOrigin: '50% 50%'}, d, 'back.out(1.8)'); }
  out(id, t, d = .3) { return this.to(id, t, {opacity: 0}, d, 'none'); }
  // The path needs pathLength="1" and class "dr" (hidden until drawn).
  draw(id, t, d = .6) { this.js += `tl.fromTo(${this.q(id)},{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,duration:${d},ease:"power1.inOut"},${n2(t)});tl.set(${this.q(id)},{opacity:1},${n2(t)});\n`; return this; }
  // It moves the transform attribute, because x/y/scale tweens drift on a group this size.
  // Everything inside <g id="@cam"> moves with the camera: centre x,y and zoom.
  cam(t, x, y, z = 1, d = 1.1, ease = 'power2.inOut') { const v = {attr: {transform: `translate(${n2(960 - x * z)},${n2(540 - y * z)}) scale(${z})`}}; this.js += t <= 0 ? `gsap.set(${this.q('cam')},${JSON.stringify(v)});\n` : `tl.to(${this.q('cam')},${JSON.stringify({...v, duration: d, ease})},${n2(t)});\n`; return this; }
  html(css) {
    const r = s => s.replaceAll('url(#@', `url(#${this.key}-`).replaceAll('href="#@', `href="#${this.key}-`).replaceAll('id="@', `id="${this.key}-`);
    return `<template>
<style>${css}
#root{position:absolute;inset:0;overflow:hidden}#root svg{position:absolute;inset:0}.dr{stroke-dasharray:1;fill:none}</style>
<div id="root" data-composition-id="${this.key}" data-width="1920" data-height="1080" data-layout-allow-overlap data-layout-allow-overflow data-layout-allow-occlusion>
<svg viewBox="0 0 1920 1080" width="1920" height="1080">
${r(this.svg)}</svg></div>
<script>{const tl=gsap.timeline({paused:true});
${this.js}window.__timelines=window.__timelines||{};window.__timelines["${this.key}"]=tl;}</script>
</template>
`;
  }
}

export function parse(file) {
  const out = []; let cur;
  for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
    let m; if ((m = l.match(/^### (\w+)/))) out.push(cur = {key: m[1], items: []});
    else if (cur && (m = l.match(/^([A-Z][A-Z0-9]*): (.+)/))) cur.items.push({who: m[1], text: m[2].trim()});
  }
  return out;
}
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
const stamp = t => new Date(t * 1000).toISOString().slice(11, 23);

// style = {css, ground, fonts: [files]}; scenes = {key: fn(scene)}
export function build(dir, style, scenes, {lead = .7, gap = .6, tail = 2.1, music} = {}) {
  const kit = import.meta.dirname, sfx = process.env.SFX || `${process.env.HOME}/.agents/skills/media-use/audio/assets/sfx`;
  for (const d of ['compositions', 'assets/fonts', 'assets/sfx']) fs.mkdirSync(`${dir}/${d}`, {recursive: true});
  for (const f of style.fonts) fs.copyFileSync(`${kit}/../fonts/${f}`, `${dir}/assets/fonts/${f}`);
  let t0 = 0; const cues = [], fx = [], hosts = []; let vtt = 'WEBVTT\n\n';
  for (const {key, items} of parse(`${dir}/script.md`)) {
    if (!scenes[key]) throw Error(`script.md has "${key}" but no scene draws it`);
    let t = lead; const lines = [];
    items.forEach((it, i) => {
      if (it.who === 'PAUSE') { t += +it.text; return; }
      const file = `${key}_${i}.wav`, d = dur(`${dir}/assets/vo/${file}`); lines.push({...it, t, d, file}); t += d + gap;
    });
    const len = Math.ceil((t - gap + tail) * 30) / 30, s = new Scene(key, len, lines); scenes[key](s);
    fs.writeFileSync(`${dir}/compositions/${key}.html`, s.html(style.css));
    for (const l of lines) { const a = t0 + l.t, b = a + l.d; cues.push({file: l.file, start: n2(a), end: n2(b), text: l.text}); vtt += `${stamp(a)} --> ${stamp(b)}\n${l.text}\n\n`; }
    for (const [ft, name, g, rate] of s.fxs) { fx.push([n2(t0 + ft), name, g, rate]); fs.copyFileSync(`${sfx}/${name}.mp3`, `${dir}/assets/sfx/${name}.mp3`); }
    hosts.push({key, t: n2(t0), len: n2(len)}); t0 += len;
  }
  const film = n2(t0);
  fs.writeFileSync(`${dir}/index.html`, `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>*{margin:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:${style.ground}}#main{position:absolute;inset:0;overflow:hidden}</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${film}" data-width="1920" data-height="1080">
${hosts.map(h => `<div id="h-${h.key}" class="clip" data-composition-id="${h.key}" data-composition-src="compositions/${h.key}.html" data-start="${h.t}" data-duration="${h.len}" data-track-index="1" data-track-kind="graphics"></div>`).join('\n')}
<audio id="mix" src="assets/narration/film.wav" data-start="0" data-duration="${film}" data-volume="1" data-track-index="10"></audio></div>
<script>window.__timelines=window.__timelines||{};window.__timelines["main"]=gsap.timeline({paused:true});</script></body></html>`);
  fs.writeFileSync(`${dir}/narration_cues.json`, JSON.stringify({film, cues, fx, ...(music ? {music} : {})}, null, 1));
  fs.writeFileSync(`${dir}/captions.vtt`, vtt);
  fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({id: path.basename(dir), name: path.basename(dir)}));
  fs.writeFileSync(`${dir}/hyperframes.json`, JSON.stringify({$schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: {blocks: 'compositions', components: 'compositions/components', assets: 'assets'}}));
  console.log(`${path.basename(dir)}: ${hosts.length} scene(s), ${film}s, ${fx.length} effects`);
}
export const face = (family, file) => `@font-face{font-family:"${family}";src:url("assets/fonts/${file}")}`;
