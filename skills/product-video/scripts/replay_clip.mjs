// Turn a recording from record_terminal.py into a video, each part at its own speed.
//   npm i @xterm/xterm playwright     (once, in the folder you run this from; needs ffmpeg and Chrome)
//   node replay_clip.mjs cast.json out.mp4 "0,4,2; 4,40,3; 40,44,4"
// Each part is FROM,TO,SECONDS: show the recording from FROM to TO in SECONDS of video.
// Parts can skip time; what was printed in between appears at once.
// Env: BG and FG for the colours, SCALE for the font size in pixels (default: fills 1920x1080).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const [cast, outFile, plan] = process.argv.slice(2);
if (!plan) { console.error('usage: node replay_clip.mjs cast.json out.mp4 "from,to,seconds; ..."'); process.exit(1); }
const req = createRequire(process.cwd() + '/'), { chromium } = req('playwright'), pkg = path.dirname(req.resolve('@xterm/xterm/package.json'));
const { cols, rows, out } = JSON.parse(fs.readFileSync(cast, 'utf8')), BG = process.env.BG || '#14101c', FG = process.env.FG || '#f6f1ff';
const parts = plan.split(';').filter(p => p.trim()).map(p => p.split(',').map(Number)); if (!parts.length || parts.some(p => p.length !== 3 || p.some(Number.isNaN) || p[1] < p[0] || Math.round(p[2] * 30) < 1)) { console.error('each part is FROM,TO,SECONDS, with TO after FROM and SECONDS above 0'); process.exit(1); }
const size = Number(process.env.SCALE) || Math.floor(Math.min(1720 / cols / .602, 1040 / rows / 1.18)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
let b;
try {
b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.setContent(`<style>body{margin:0;background:${BG};overflow:hidden;height:100vh;display:grid;place-items:center}.xterm-viewport{overflow:hidden!important}</style><div id="t"></div>`);
await p.addStyleTag({ path: pkg + '/css/xterm.css' }); await p.addScriptTag({ path: pkg + '/lib/xterm.js' });
await p.evaluate(([cols, rows, fontSize, background, foreground]) => { const t = new Terminal({ cols, rows, fontSize, fontFamily: 'Menlo,Consolas,"DejaVu Sans Mono",monospace', theme: { background, foreground } }); t.open(document.querySelector('#t')); window.put = s => new Promise(r => t.write(s, r)); }, [cols, rows, size, BG, FG]);
let i = 0, n = 0, last = ''; const file = k => path.join(dir, String(k).padStart(5, '0') + '.jpg');
for (const [from, to, sec] of parts) for (let k = 0, m = Math.round(sec * 30); k < m; k++, n++) {
  const t = from + (to - from) * (k + 1) / m; let s = ''; while (i < out.length && out[i][0] <= t) s += out[i++][1];
  if (s) await p.evaluate(s => put(s), s);
  if (s || !last) { await p.waitForTimeout(12); await p.screenshot({ path: file(n), type: 'jpeg', quality: 95 }); } else fs.copyFileSync(last, file(n));
  last = file(n);
}
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%05d.jpg'), '-c:v', 'libx264', '-crf', '14', '-g', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile]);
console.log(`${outFile}: ${(n / 30).toFixed(1)} s, letters ${size}px`);
} finally { await b?.close(); fs.rmSync(dir, { recursive: true, force: true }); }
