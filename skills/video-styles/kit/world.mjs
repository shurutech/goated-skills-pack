// Builder for the material styles: one continuous 3D world for the whole film, driven by the spoken words.
// A world file exports: look {ground, fonts}, fx(at) -> [[seconds, sound, gain, rate]], and make(canvas, at, len) -> draw(t).
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {parse} from './film.mjs';
const n2 = x => Math.round(x * 1000) / 1000, stamp = t => new Date(t * 1000).toISOString().slice(11, 23);
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
export const finder = lines => (phrase, end = false) => { for (const l of lines) { const i = l.text.indexOf(phrase); if (i >= 0) return n2(l.t + l.d * (i + (end ? phrase.length : 0)) / l.text.length); } throw Error(`nobody says "${phrase}"`); };
export async function buildWorld(dir, name, {lead = .7, gap = .6, tail = 2.1, between = 1, music} = {}) {
  const kit = import.meta.dirname, sfx = process.env.SFX || `${process.env.HOME}/.agents/skills/media-use/audio/assets/sfx`, file = `${kit}/../styles/${name}.world.js`;
  const src = fs.readFileSync(file, 'utf8'), head = await import(`data:text/javascript,${encodeURIComponent(src.replace(/^import .*$/gm, ''))}`);
  // A frame must depend on the film's time only, or the parallel renderers disagree with each other.
  for (const [n, code] of [[name, src], ['lens.js', fs.readFileSync(`${kit}/lens.js`, 'utf8')]]) { const m = code.match(/requestAnimationFrame|setAnimationLoop|setTimeout|setInterval|Date\.now|performance\.now|Math\.random/); if (m) throw Error(`${n} uses ${m[0]}: draw from t and use rng() instead`); }
  for (const d of ['assets/fonts', 'assets/sfx', 'assets/js']) fs.mkdirSync(`${dir}/${d}`, {recursive: true});
  for (const f of ['three.module.js', 'three.core.js', 'RoomEnvironment.js']) { const s = fs.readFileSync(`${kit}/vendor/${f}`, 'utf8'); fs.writeFileSync(`${dir}/assets/js/${f}`, f[0] === 'R' ? s.replace("from 'three'", "from './three.module.js'") : s); }
  fs.copyFileSync(`${kit}/lens.js`, `${dir}/assets/js/lens.js`); fs.writeFileSync(`${dir}/assets/js/world.js`, src);
  let t = lead; const lines = [];
  for (const [n, {key, items}] of parse(`${dir}/script.md`).entries()) { if (n) t += between; items.forEach((it, i) => { if (it.who === 'PAUSE') { t += +it.text; return; } const f = `${key}_${i}.wav`, d = dur(`${dir}/assets/vo/${f}`); lines.push({...it, t: n2(t), d, file: f}); t += d + gap; }); }
  const film = Math.ceil((t - gap + tail) * 30) / 30, at = finder(lines), fx = head.fx(at).map(([a, s, g = .3, r = 1]) => [n2(a), s, g, r]);
  for (const [, s] of fx) fs.copyFileSync(`${sfx}/${s}.mp3`, `${dir}/assets/sfx/${s}.mp3`);
  for (const [, f] of head.look.fonts) fs.copyFileSync(`${kit}/../fonts/${f}`, `${dir}/assets/fonts/${f}`);
  fs.writeFileSync(`${dir}/index.html`, `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>${head.look.fonts.map(([n, f]) => `@font-face{font-family:"${n}";src:url("assets/fonts/${f}")}`).join('')}*{margin:0}html,body{width:1920px;height:1080px;overflow:hidden;background:${head.look.ground}}#main{position:absolute;inset:0;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%}</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${n2(film)}" data-width="1920" data-height="1080"><canvas id="world" width="1920" height="1080"></canvas>
<audio id="mix" src="assets/narration/film.wav" data-start="0" data-duration="${n2(film)}" data-volume="1" data-track-index="10"></audio></div>
<script>
window.__timelines=window.__timelines||{};window.__timelines["main"]=gsap.timeline({paused:true});
const LINES=${JSON.stringify(lines.map(({text, t, d}) => ({text, t, d})))};
const at=(p,end)=>{for(const l of LINES){const i=l.text.indexOf(p);if(i>=0)return l.t+l.d*(i+(end?p.length:0))/l.text.length}throw Error('nobody says '+p)};
let draw,now=0;addEventListener('hf-seek',e=>{now=e.detail.time;if(draw)draw(now)});
window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};
window.__hf.buildReady.world=(async()=>{await Promise.all(${JSON.stringify(head.look.fonts.map(([n]) => `80px "${n}"`))}.map(f=>document.fonts.load(f)));const m=await import('./assets/js/world.js');const d=await m.make(document.getElementById('world'),at,${n2(film)});d(now);d(now);draw=d})();
</script></body></html>`);
  let vtt = 'WEBVTT\n\n'; const cues = lines.map(l => (vtt += `${stamp(l.t)} --> ${stamp(l.t + l.d)}\n${l.text}\n\n`, {file: l.file, start: l.t, end: n2(l.t + l.d), text: l.text}));
  fs.writeFileSync(`${dir}/narration_cues.json`, JSON.stringify({film: n2(film), cues, fx, ...(music ? {music} : {})}, null, 1)); fs.writeFileSync(`${dir}/captions.vtt`, vtt);
  fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({id: path.basename(dir), name: path.basename(dir)}));
  fs.writeFileSync(`${dir}/hyperframes.json`, JSON.stringify({$schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: {blocks: 'compositions', components: 'compositions/components', assets: 'assets'}}));
  console.log(`${path.basename(dir)}: one world, ${n2(film)}s, ${fx.length} effects`);
}
if (process.argv[1] === import.meta.filename) await buildWorld(process.argv[3], process.argv[2]);
